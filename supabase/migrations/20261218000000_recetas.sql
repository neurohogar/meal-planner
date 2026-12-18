-- Recetas: recetas del grupo, sus ingredientes y las funciones que las cambian.
-- Las tablas solo se leen (con Row Level Security); todo cambio pasa por una función.

-- La misma clave que `claveDeComparacion` del core: sin espacios de los bordes, sin mayúsculas y sin
-- acentos. La eñe es una letra y se conserva (`unaccent` la convertiría en n).
create function public.clave_de_comparacion(p_texto text) returns text
language sql immutable parallel safe
set search_path = ''
as $$
  select regexp_replace(
    normalize(replace(normalize(lower(public.recortar(p_texto)), nfc), 'ñ', chr(57344)), nfd),
    '[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]', '', 'g')
$$;
revoke all on function public.clave_de_comparacion(text) from public, anon;
grant execute on function public.clave_de_comparacion(text) to authenticated;

create table public.recetas (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  nombre text not null
    constraint nombre_recortado check (nombre = public.recortar(nombre))
    constraint nombre_largo check (char_length(nombre) between 1 and 80),
  porciones smallint
    constraint porciones_de_1_a_50 check (porciones between 1 and 50),
  -- bigint: más que el mayor entero que la app acepta, así que un valor válido nunca desborda.
  carbohidratos_por_porcion bigint
    constraint carbohidratos_cero_o_mas check (carbohidratos_por_porcion >= 0),
  nota text
    constraint nota_recortada check (nota = public.recortar(nota))
    constraint nota_larga check (char_length(nota) between 1 and 1000),
  -- Cada guardado la toca: así Realtime avisa también cuando solo cambiaron los ingredientes.
  actualizada_en timestamptz not null default clock_timestamp()
);
-- Nombre único por grupo con la clave de comparación: dos guardados a la vez no pasan los dos.
create unique index recetas_nombre_unico on public.recetas (grupo_id, public.clave_de_comparacion(nombre));

-- Cada ingrediente conserva su `id` entre guardados; `posicion` es el orden de carga.
create table public.ingredientes (
  id uuid primary key default gen_random_uuid(),
  receta_id uuid not null references public.recetas (id) on delete cascade,
  posicion integer not null,
  nombre text not null
    constraint nombre_recortado check (nombre = public.recortar(nombre))
    constraint nombre_largo check (char_length(nombre) between 1 and 60),
  cantidad numeric
    constraint cantidad_mayor_que_cero check (cantidad > 0),
  unidad text
    constraint unidad_recortada check (unidad = public.recortar(unidad))
    constraint unidad_larga check (char_length(unidad) between 1 and 20)
);
create index ingredientes_receta_idx on public.ingredientes (receta_id, posicion);

alter table public.recetas enable row level security;
alter table public.ingredientes enable row level security;

revoke all on public.recetas, public.ingredientes from public, anon, authenticated;
grant select on public.recetas, public.ingredientes to authenticated;

create policy recetas_las_de_mi_grupo on public.recetas
  for select to authenticated using (grupo_id = public.mi_grupo_id());
create policy ingredientes_los_de_mis_recetas on public.ingredientes
  for select to authenticated using (receta_id in (select id from public.recetas));

-- Agregar (p_id nulo) o editar una receta con todos sus ingredientes, en una sola operación: si algo
-- falla no queda nada a medias. `p_receta`: nombre, porciones, carbohidratos_por_porcion, nota e
-- ingredientes (origen, nombre, cantidad, unidad), en el orden en que se muestran.
-- Una fila con `origen` de esta receta conserva su identidad; una sin origen es nueva; las que no
-- vienen se borran. Resultados: {id}, {repetido: nombre guardado de la receta que ya existe} o
-- {borrada: true} (la receta que se edita ya no existe en el grupo: no cambia nada).
create function public.guardar_receta(p_id uuid, p_receta jsonb) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_persona uuid := public.persona_que_llama();
  v_grupo uuid;
  v_id uuid := p_id;
  v_existente text;
  v_fila jsonb;
  v_posicion int := 0;
  v_ids uuid[] := '{}';
  v_origen uuid;
  v_ingrediente uuid;
begin
  select grupo_id into v_grupo from public.miembros where persona_id = v_persona;
  if v_grupo is null then
    raise exception 'sin grupo' using errcode = '42501';
  end if;
  if p_receta is null or jsonb_typeof(p_receta) <> 'object' or jsonb_typeof(p_receta -> 'ingredientes') <> 'array' then
    raise exception 'receta inválida' using errcode = '22023';
  end if;
  if p_id is not null then
    perform 1 from public.recetas where id = p_id and grupo_id = v_grupo for update;
    if not found then
      return jsonb_build_object('borrada', true);
    end if;
  end if;

  begin
    if p_id is null then
      insert into public.recetas (grupo_id, nombre, porciones, carbohidratos_por_porcion, nota)
      values (
        v_grupo, p_receta ->> 'nombre', (p_receta ->> 'porciones')::smallint,
        (p_receta ->> 'carbohidratos_por_porcion')::bigint, p_receta ->> 'nota')
      returning id into v_id;
    else
      update public.recetas set
        nombre = p_receta ->> 'nombre',
        porciones = (p_receta ->> 'porciones')::smallint,
        carbohidratos_por_porcion = (p_receta ->> 'carbohidratos_por_porcion')::bigint,
        nota = p_receta ->> 'nota',
        actualizada_en = clock_timestamp()
      where id = p_id;
    end if;

    for v_fila in select value from jsonb_array_elements(p_receta -> 'ingredientes') loop
      v_posicion := v_posicion + 1;
      v_origen := (v_fila ->> 'origen')::uuid;
      v_ingrediente := null;
      if v_origen is not null then
        update public.ingredientes set
          posicion = v_posicion,
          nombre = v_fila ->> 'nombre',
          cantidad = (v_fila ->> 'cantidad')::numeric,
          unidad = v_fila ->> 'unidad'
        where id = v_origen and receta_id = v_id
        returning id into v_ingrediente;
      end if;
      if v_ingrediente is null then
        insert into public.ingredientes (receta_id, posicion, nombre, cantidad, unidad)
        values (v_id, v_posicion, v_fila ->> 'nombre', (v_fila ->> 'cantidad')::numeric, v_fila ->> 'unidad')
        returning id into v_ingrediente;
      end if;
      v_ids := v_ids || v_ingrediente;
    end loop;
    delete from public.ingredientes where receta_id = v_id and id <> all (v_ids);
  exception when unique_violation then
    -- Se deshace todo lo del bloque. El nombre guardado de la que ya existe sale de lo que ya está
    -- confirmado, también si la otra se guardó justo ahora.
    select r.nombre into v_existente from public.recetas r
    where r.grupo_id = v_grupo and r.id is distinct from p_id
      and public.clave_de_comparacion(r.nombre) = public.clave_de_comparacion(p_receta ->> 'nombre')
    limit 1;
    if v_existente is null then
      raise;
    end if;
    return jsonb_build_object('repetido', v_existente);
  end;
  return jsonb_build_object('id', v_id);
end
$$;

-- Borrar una receta del grupo (con sus ingredientes). Devuelve false si ya no estaba.
create function public.borrar_receta(p_id uuid) returns boolean
language plpgsql security definer
set search_path = ''
as $$
declare
  v_persona uuid := public.persona_que_llama();
  v_grupo uuid;
begin
  select grupo_id into v_grupo from public.miembros where persona_id = v_persona;
  if v_grupo is null then
    raise exception 'sin grupo' using errcode = '42501';
  end if;
  delete from public.recetas where id = p_id and grupo_id = v_grupo;
  return found;
end
$$;

revoke all on function public.guardar_receta(uuid, jsonb), public.borrar_receta(uuid) from public, anon;
grant execute on function public.guardar_receta(uuid, jsonb), public.borrar_receta(uuid) to authenticated;

-- Sincronización: Realtime respeta las políticas de lectura.
alter publication supabase_realtime add table public.recetas;
