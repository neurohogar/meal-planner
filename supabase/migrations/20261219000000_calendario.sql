-- Calendario: las comidas de cada día del grupo, sus recetas y para cuántas personas es cada una.
-- Las tablas solo se leen (con Row Level Security); todo cambio pasa por una función.

-- Una fila por día y comida (almuerzo o cena) donde hay recetas o Personas. Cuelga del grupo: si el grupo
-- se borra, sus días se borran con él.
create table public.comidas (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  fecha date not null,
  comida text not null
    constraint comida_almuerzo_o_cena check (comida in ('almuerzo', 'cena')),
  personas smallint
    constraint personas_de_1_a_50 check (personas between 1 and 50),
  constraint una_fila_por_comida unique (grupo_id, fecha, comida)
);

-- Las recetas de una comida: la misma receta una sola vez por comida; `orden` es el orden de llegada.
-- Borrar la receta o la comida la quita (borrar una receta la quita de todos sus días).
create table public.comida_recetas (
  comida_id uuid not null references public.comidas (id) on delete cascade,
  receta_id uuid not null references public.recetas (id) on delete cascade,
  orden bigint generated always as identity,
  primary key (comida_id, receta_id)
);
create index comida_recetas_receta_idx on public.comida_recetas (receta_id);

alter table public.comidas enable row level security;
alter table public.comida_recetas enable row level security;

revoke all on public.comidas, public.comida_recetas from public, anon, authenticated;
grant select on public.comidas, public.comida_recetas to authenticated;

create policy comidas_las_de_mi_grupo on public.comidas
  for select to authenticated using (grupo_id = public.mi_grupo_id());
create policy comida_recetas_las_de_mis_comidas on public.comida_recetas
  for select to authenticated using (comida_id in (select id from public.comidas));

-- El grupo de quien llama; sin grupo falla.
create function public.grupo_de_quien_llama() returns uuid
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_grupo uuid;
begin
  select grupo_id into v_grupo from public.miembros where persona_id = public.persona_que_llama();
  if v_grupo is null then
    raise exception 'sin grupo' using errcode = '42501';
  end if;
  return v_grupo;
end
$$;
revoke all on function public.grupo_de_quien_llama() from public, anon, authenticated;

-- La fila de esa comida del grupo; si no existía, la crea. Dos a la vez no duplican la fila.
create function public.comida_del_dia(p_grupo uuid, p_fecha date, p_comida text) returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.comidas (grupo_id, fecha, comida) values (p_grupo, p_fecha, p_comida)
  on conflict (grupo_id, fecha, comida) do nothing;
  select id into v_id from public.comidas where grupo_id = p_grupo and fecha = p_fecha and comida = p_comida;
  return v_id;
end
$$;
revoke all on function public.comida_del_dia(uuid, date, text) from public, anon, authenticated;

-- Agrega la receta al final de esa comida. Si ya estaba, queda una sola vez, sin error. Si la receta ya no
-- existe en el grupo, falla y no cambia nada.
create function public.agregar_a_la_comida(p_fecha date, p_comida text, p_receta uuid) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_de_quien_llama();
  v_comida uuid;
begin
  -- Bloquea la receta para que un borrado a la vez no deje la fila colgada.
  perform 1 from public.recetas where id = p_receta and grupo_id = v_grupo for share;
  if not found then
    raise exception 'la receta ya no existe' using errcode = '23503';
  end if;
  v_comida := public.comida_del_dia(v_grupo, p_fecha, p_comida);
  insert into public.comida_recetas (comida_id, receta_id) values (v_comida, p_receta)
  on conflict (comida_id, receta_id) do nothing;
end
$$;

-- Quita la receta solo de esa comida.
create function public.quitar_de_la_comida(p_fecha date, p_comida text, p_receta uuid) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_de_quien_llama();
begin
  delete from public.comida_recetas cr using public.comidas c
  where cr.comida_id = c.id and c.grupo_id = v_grupo and c.fecha = p_fecha and c.comida = p_comida
    and cr.receta_id = p_receta;
end
$$;

-- Cambia las personas de esa comida (null la deja vacía). Si dos lo cambian a la vez queda el último.
create function public.cambiar_personas(p_fecha date, p_comida text, p_personas integer) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_de_quien_llama();
begin
  if p_personas is not null and p_personas not between 1 and 50 then
    raise exception 'personas fuera de rango' using errcode = '23514';
  end if;
  insert into public.comidas (grupo_id, fecha, comida, personas) values (v_grupo, p_fecha, p_comida, p_personas)
  on conflict (grupo_id, fecha, comida) do update set personas = excluded.personas;
end
$$;

-- Crea la receta y la agrega al final de esa comida, en una sola operación: si algo falla no queda nada.
-- Devuelve lo mismo que `guardar_receta`; si el nombre se repite no crea ni agrega nada.
create function public.crear_y_agregar_a_la_comida(p_fecha date, p_comida text, p_receta jsonb) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_resultado jsonb := public.guardar_receta(null, p_receta);
begin
  if v_resultado ? 'id' then
    perform public.agregar_a_la_comida(p_fecha, p_comida, (v_resultado ->> 'id')::uuid);
  end if;
  return v_resultado;
end
$$;

revoke all on function
  public.agregar_a_la_comida(date, text, uuid),
  public.quitar_de_la_comida(date, text, uuid),
  public.cambiar_personas(date, text, integer),
  public.crear_y_agregar_a_la_comida(date, text, jsonb)
from public, anon;
grant execute on function
  public.agregar_a_la_comida(date, text, uuid),
  public.quitar_de_la_comida(date, text, uuid),
  public.cambiar_personas(date, text, integer),
  public.crear_y_agregar_a_la_comida(date, text, jsonb)
to authenticated;

-- Sincronización: Realtime respeta las políticas de lectura.
alter publication supabase_realtime add table public.comidas;
alter publication supabase_realtime add table public.comida_recetas;
