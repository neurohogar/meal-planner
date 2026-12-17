-- Entrar y grupos: grupos, miembros, avisos de sacado y las funciones que los cambian.
-- Las tablas solo se leen (con Row Level Security); todo cambio pasa por una función.

-- Recorta como `trim()` de JavaScript: espacios, tabs, saltos de línea y espacios Unicode.
create function public.recortar(p_texto text) returns text
language sql immutable parallel safe
set search_path = ''
as $$
  select regexp_replace(
    p_texto,
    '^[\t\n\v\f\r    -     　﻿]+|[\t\n\v\f\r    -     　﻿]+$',
    '', 'g')
$$;

create table public.grupos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null
    constraint nombre_recortado check (nombre = public.recortar(nombre))
    constraint nombre_largo check (char_length(nombre) between 1 and 40),
  codigo text not null unique,
  creado_en timestamptz not null default now()
);

-- Una fila por persona: una persona está en un solo grupo (clave primaria).
-- `llegada` es un contador sin empates: ordena por llegada y decide quién puede sacar.
create table public.miembros (
  persona_id uuid primary key references auth.users (id) on delete cascade,
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  nombre text not null,
  foto text,
  llegada bigint generated always as identity unique
);
create index miembros_grupo_idx on public.miembros (grupo_id, llegada);

-- Para quien fue sacado: le llega aunque ya no pueda leer el grupo, y solo a él.
create table public.avisos_de_sacado (
  id bigint generated always as identity primary key,
  persona_id uuid not null references auth.users (id) on delete cascade,
  grupo_nombre text not null,
  creado_en timestamptz not null default now()
);
create index avisos_persona_idx on public.avisos_de_sacado (persona_id);

alter table public.grupos enable row level security;
alter table public.miembros enable row level security;
alter table public.avisos_de_sacado enable row level security;

revoke all on public.grupos, public.miembros, public.avisos_de_sacado from public, anon, authenticated;
revoke all on function public.recortar(text) from public, anon;
grant execute on function public.recortar(text) to authenticated;
grant select on public.grupos, public.miembros, public.avisos_de_sacado to authenticated;

-- Evita la recursión de las políticas: se ejecuta con los permisos del dueño.
create function public.mi_grupo_id() returns uuid
language sql stable security definer
set search_path = ''
as $$
  select grupo_id from public.miembros where persona_id = auth.uid()
$$;
revoke all on function public.mi_grupo_id() from public, anon;
grant execute on function public.mi_grupo_id() to authenticated;

create policy grupos_los_de_mi_grupo on public.grupos
  for select to authenticated using (id = public.mi_grupo_id());
create policy miembros_los_de_mi_grupo on public.miembros
  for select to authenticated using (grupo_id = public.mi_grupo_id());
create policy avisos_los_mios on public.avisos_de_sacado
  for select to authenticated using (persona_id = auth.uid());

-- Código de invitación: 24 bytes de una fuente criptográfica, en base64 apto para URL.
create function public.codigo_nuevo() returns text
language sql volatile
set search_path = ''
as $$
  select translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/=', '-_')
$$;
revoke all on function public.codigo_nuevo() from public, anon, authenticated;

-- Quién llama; sin sesión no se hace nada.
create function public.persona_que_llama() returns uuid
language plpgsql stable
set search_path = ''
as $$
declare v uuid := auth.uid();
begin
  if v is null then
    raise exception 'sin sesión' using errcode = '28000';
  end if;
  return v;
end
$$;
revoke all on function public.persona_que_llama() from public, anon, authenticated;

-- Nombre y foto como los completa Google (o el usuario de prueba) en los datos de perfil.
create function public.perfil_de(p_persona uuid, out nombre text, out foto text)
language sql stable
set search_path = ''
as $$
  select
    coalesce(
      nullif(public.recortar(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(public.recortar(u.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
      'Sin nombre'),
    coalesce(nullif(u.raw_user_meta_data ->> 'avatar_url', ''), nullif(u.raw_user_meta_data ->> 'picture', ''))
  from auth.users u where u.id = p_persona
$$;
revoke all on function public.perfil_de(uuid) from public, anon, authenticated;

-- Crear un grupo: la persona queda como primer miembro.
create function public.crear_grupo(p_nombre text) returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_persona uuid := public.persona_que_llama();
  v_grupo uuid;
  v_perfil record;
begin
  -- Se bloquea la fila de la persona en `auth.users` para que dos pedidos suyos no se crucen.
  perform 1 from auth.users where id = v_persona for update;
  if exists (select 1 from public.miembros where persona_id = v_persona) then
    raise exception 'ya tiene grupo' using errcode = 'P0001';
  end if;
  if p_nombre is null or p_nombre <> public.recortar(p_nombre) or char_length(p_nombre) not between 1 and 40 then
    raise exception 'nombre inválido' using errcode = '22023';
  end if;
  insert into public.grupos (nombre, codigo) values (p_nombre, public.codigo_nuevo()) returning id into v_grupo;
  select * into v_perfil from public.perfil_de(v_persona);
  insert into public.miembros (persona_id, grupo_id, nombre, foto) values (v_persona, v_grupo, v_perfil.nombre, v_perfil.foto);
  return v_grupo;
end
$$;

-- Para la pregunta de cambio de grupo: el nombre del grupo de un link vigente. Solo con sesión.
create function public.grupo_de_link(p_codigo text) returns table (id uuid, nombre text)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  perform public.persona_que_llama();
  return query select g.id, g.nombre from public.grupos g where g.codigo = p_codigo;
end
$$;

-- Abrir un link: unirse, cambiar de grupo o no hacer nada. Decide con los datos de este momento.
-- Resultados: 'unido', 'ya-es-miembro', 'link-no-sirve', 'preguntar' (es la última persona de su
-- grupo y no vio el aviso de borrado: no cambia nada) y 'cambiado'.
create function public.usar_link(p_codigo text, p_vio_aviso boolean) returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_persona uuid := public.persona_que_llama();
  v_actual uuid;
  v_destino uuid;
  v_ultima boolean;
  v_perfil record;
  v_intento int := 0;
begin
  perform 1 from auth.users where id = v_persona for update;
  loop
    v_intento := v_intento + 1;
    select grupo_id into v_actual from public.miembros where persona_id = v_persona;
    select id into v_destino from public.grupos where codigo = p_codigo;
    if v_destino is null then
      return 'link-no-sirve';
    end if;
    if v_actual = v_destino then
      return 'ya-es-miembro';
    end if;

    -- Se bloquean los grupos en un orden fijo; después se vuelve a mirar lo que se leyó antes.
    perform 1 from public.grupos
      where id in (v_destino, coalesce(v_actual, v_destino)) order by id for update;
    if not exists (select 1 from public.grupos where id = v_destino and codigo = p_codigo) then
      return 'link-no-sirve';
    end if;
    if (select grupo_id from public.miembros where persona_id = v_persona) is not distinct from v_actual then
      exit;
    end if;
    if v_intento >= 3 then
      raise exception 'cambió mientras tanto' using errcode = '40001';
    end if;
  end loop;

  if v_actual is not null then
    v_ultima := (select count(*) from public.miembros where grupo_id = v_actual) = 1;
    if v_ultima and not coalesce(p_vio_aviso, false) then
      return 'preguntar';
    end if;
    delete from public.miembros where persona_id = v_persona;
    if v_ultima then
      delete from public.grupos where id = v_actual;
    end if;
  end if;

  select * into v_perfil from public.perfil_de(v_persona);
  insert into public.miembros (persona_id, grupo_id, nombre, foto) values (v_persona, v_destino, v_perfil.nombre, v_perfil.foto);
  return case when v_actual is null then 'unido' else 'cambiado' end;
end
$$;

-- Salir del grupo. Resultados: 'salio', 'borro' (era la última y vio el aviso),
-- 'preguntar' (es la última y no vio el aviso: no cambia nada) y 'sin-grupo'.
create function public.salir_del_grupo(p_vio_aviso boolean) returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_persona uuid := public.persona_que_llama();
  v_grupo uuid;
  v_ultima boolean;
  v_intento int := 0;
begin
  perform 1 from auth.users where id = v_persona for update;
  loop
    v_intento := v_intento + 1;
    select grupo_id into v_grupo from public.miembros where persona_id = v_persona;
    if v_grupo is null then
      return 'sin-grupo';
    end if;
    perform 1 from public.grupos where id = v_grupo for update;
    if (select grupo_id from public.miembros where persona_id = v_persona) is not distinct from v_grupo then
      exit;
    end if;
    if v_intento >= 3 then
      raise exception 'cambió mientras tanto' using errcode = '40001';
    end if;
  end loop;

  v_ultima := (select count(*) from public.miembros where grupo_id = v_grupo) = 1;
  if v_ultima and not coalesce(p_vio_aviso, false) then
    return 'preguntar';
  end if;
  delete from public.miembros where persona_id = v_persona;
  if v_ultima then
    delete from public.grupos where id = v_grupo;
    return 'borro';
  end if;
  return 'salio';
end
$$;

-- Link nuevo: lo puede pedir cualquier miembro. Devuelve el código vigente.
create function public.nuevo_link() returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_persona uuid := public.persona_que_llama();
  v_grupo uuid;
  v_codigo text;
begin
  select grupo_id into v_grupo from public.miembros where persona_id = v_persona;
  if v_grupo is null then
    raise exception 'sin grupo' using errcode = '42501';
  end if;
  perform 1 from public.grupos where id = v_grupo for update;
  if not exists (select 1 from public.miembros where persona_id = v_persona and grupo_id = v_grupo) then
    raise exception 'sin grupo' using errcode = '42501';
  end if;
  update public.grupos set codigo = public.codigo_nuevo() where id = v_grupo returning codigo into v_codigo;
  return v_codigo;
end
$$;

-- Sacar a otro miembro: solo quien lleva más tiempo en el grupo. Cambia el link en la misma operación
-- y deja el aviso para quien sacan. Resultados: 'sacado' o 'sin-cambios' (ya no estaba).
create function public.sacar_miembro(p_persona uuid) returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_persona uuid := public.persona_que_llama();
  v_grupo uuid;
  v_nombre text;
begin
  select grupo_id into v_grupo from public.miembros where persona_id = v_persona;
  if v_grupo is null then
    raise exception 'sin grupo' using errcode = '42501';
  end if;
  select nombre into v_nombre from public.grupos where id = v_grupo for update;
  if (select persona_id from public.miembros where grupo_id = v_grupo order by llegada limit 1) is distinct from v_persona then
    raise exception 'no tiene el permiso de sacar' using errcode = '42501';
  end if;
  if p_persona is null or p_persona = v_persona then
    raise exception 'no se puede sacar a sí misma' using errcode = '22023';
  end if;
  delete from public.miembros where persona_id = p_persona and grupo_id = v_grupo;
  if not found then
    return 'sin-cambios';
  end if;
  update public.grupos set codigo = public.codigo_nuevo() where id = v_grupo;
  insert into public.avisos_de_sacado (persona_id, grupo_nombre) values (p_persona, v_nombre);
  return 'sacado';
end
$$;

-- Quien tiene la app abierta ve el aviso al instante; después se descarta, así no vuelve a aparecer.
create function public.descartar_avisos() returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  delete from public.avisos_de_sacado where persona_id = public.persona_que_llama();
end
$$;

revoke all on function
  public.crear_grupo(text), public.grupo_de_link(text), public.usar_link(text, boolean),
  public.salir_del_grupo(boolean), public.nuevo_link(), public.sacar_miembro(uuid), public.descartar_avisos()
  from public, anon;
grant execute on function
  public.crear_grupo(text), public.grupo_de_link(text), public.usar_link(text, boolean),
  public.salir_del_grupo(boolean), public.nuevo_link(), public.sacar_miembro(uuid), public.descartar_avisos()
  to authenticated;

-- Sincronización: Realtime respeta las políticas de lectura.
alter publication supabase_realtime add table public.grupos, public.miembros, public.avisos_de_sacado;
