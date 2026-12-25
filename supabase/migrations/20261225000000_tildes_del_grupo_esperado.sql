-- Sin conexión: un tilde pendiente se manda cuando vuelve la conexión, y para entonces la persona pudo haber pasado a otro
-- grupo. Las dos funciones reciben el grupo en el que se hizo el tilde (p_grupo): si no es el grupo actual de quien llama,
-- no hacen nada.
--
-- La app ya publicada las llama sin p_grupo y tiene que seguir funcionando (la base se actualiza antes que la app). Por
-- eso p_grupo tiene valor por defecto y la versión de antes se reemplaza, en lugar de dejar dos sobrecargas que PostgREST
-- no sabría distinguir con los mismos nombres de parámetros.
drop function public.tildar_item(date, date, text, text);
drop function public.destildar_item(date, date, text);

-- El grupo para el que se hace el cambio, o null si p_grupo no es el grupo actual de quien llama (no se hace nada).
create function public.grupo_del_tilde(p_grupo uuid) returns uuid
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_actual uuid := public.grupo_de_quien_llama();
begin
  if p_grupo is not null and p_grupo is distinct from v_actual then
    return null;
  end if;
  return v_actual;
end
$$;
revoke all on function public.grupo_del_tilde(uuid) from public, anon, authenticated;

create function public.tildar_item(p_inicio date, p_fin date, p_item text, p_cantidad text, p_grupo uuid default null) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_del_tilde(p_grupo);
begin
  if v_grupo is null then
    return;
  end if;
  insert into public.tildes (grupo_id, inicio, fin, item, cantidad)
  values (v_grupo, p_inicio, p_fin, p_item, coalesce(p_cantidad, ''))
  on conflict (grupo_id, inicio, fin, item) do update set cantidad = excluded.cantidad;
end
$$;

create function public.destildar_item(p_inicio date, p_fin date, p_item text, p_grupo uuid default null) returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_grupo uuid := public.grupo_del_tilde(p_grupo);
begin
  if v_grupo is null then
    return;
  end if;
  delete from public.tildes where grupo_id = v_grupo and inicio = p_inicio and fin = p_fin and item = p_item;
end
$$;

revoke all on function
  public.tildar_item(date, date, text, text, uuid),
  public.destildar_item(date, date, text, uuid)
from public, anon;
grant execute on function
  public.tildar_item(date, date, text, text, uuid),
  public.destildar_item(date, date, text, uuid)
to authenticated;
