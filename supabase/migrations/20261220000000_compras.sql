-- Compras: los tildes de la lista del grupo. La lista misma no se guarda: sale de los días y las recetas.
-- Un tilde es grupo + fechas del rango + ítem (la clave de nombre y unidad que arma el core) + lo que se
-- veía después del nombre. La tabla solo se lee (con Row Level Security); todo cambio pasa por una función.

-- Cuelga del grupo: si el grupo se borra, sus tildes se borran con él. Salir del grupo no los toca.
-- La clave primaria hace que el mismo ítem en el mismo rango tenga un solo tilde.
create table public.tildes (
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  inicio date not null,
  fin date not null,
  item text not null,
  cantidad text not null,
  primary key (grupo_id, inicio, fin, item),
  constraint rango_sin_dar_vuelta check (inicio <= fin)
);

alter table public.tildes enable row level security;
revoke all on public.tildes from public, anon, authenticated;
grant select on public.tildes to authenticated;

create policy tildes_los_de_mi_grupo on public.tildes
  for select to authenticated using (grupo_id = public.mi_grupo_id());

-- Tilda el ítem para ese rango con lo que se veía. Si ya estaba tildado, queda el último que se guardó.
create function public.tildar_item(p_inicio date, p_fin date, p_item text, p_cantidad text) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_de_quien_llama();
begin
  insert into public.tildes (grupo_id, inicio, fin, item, cantidad)
  values (v_grupo, p_inicio, p_fin, p_item, coalesce(p_cantidad, ''))
  on conflict (grupo_id, inicio, fin, item) do update set cantidad = excluded.cantidad;
end
$$;

-- Destilda el ítem en ese rango. Si no estaba tildado, no pasa nada.
create function public.destildar_item(p_inicio date, p_fin date, p_item text) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_de_quien_llama();
begin
  delete from public.tildes where grupo_id = v_grupo and inicio = p_inicio and fin = p_fin and item = p_item;
end
$$;

-- Saca los tildes que un cambio del calendario o de las recetas dejó con otra cantidad visible (S27). Recibe
-- una lista de {inicio, fin, item, cantidad} con lo que se veía al tildar. Borra un tilde solo si lo guardado
-- sigue siendo eso: si alguien lo volvió a tildar con otra cantidad mientras tanto, queda.
create function public.quitar_tildes_viejos(p_tildes jsonb) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_de_quien_llama();
begin
  delete from public.tildes t using jsonb_to_recordset(p_tildes) as v (inicio date, fin date, item text, cantidad text)
  where t.grupo_id = v_grupo and t.inicio = v.inicio and t.fin = v.fin and t.item = v.item
    and t.cantidad = coalesce(v.cantidad, '');
end
$$;

revoke all on function
  public.tildar_item(date, date, text, text),
  public.destildar_item(date, date, text),
  public.quitar_tildes_viejos(jsonb)
from public, anon;
grant execute on function
  public.tildar_item(date, date, text, text),
  public.destildar_item(date, date, text),
  public.quitar_tildes_viejos(jsonb)
to authenticated;

-- Sincronización: Realtime respeta las políticas de lectura.
alter publication supabase_realtime add table public.tildes;
