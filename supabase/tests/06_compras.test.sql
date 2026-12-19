begin;
select plan(19);

-- Personas de prueba del seed: Ana (...01), Beto (...02), Caro (...03) y Dani (...04).
create function pg_temp.como(p text) returns void language plpgsql as $$
begin
  if p is null then
    perform set_config('request.jwt.claims', '', true);
    perform set_config('role', 'anon', true);
  else
    perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
    perform set_config('role', 'authenticated', true);
  end if;
end $$;
create function pg_temp.yo() returns void language plpgsql as $$
begin
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '', true);
end $$;
create temp table codigos (grupo text, codigo text) on commit drop;
grant all on codigos to public;
create temp table ids (clave text primary key, id uuid) on commit drop;
grant all on ids to public;

-- Casa: Ana y Beto. Oficina: Caro. Dani, sin grupo.
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select crear_grupo('Casa');
select pg_temp.yo();
insert into codigos select nombre, codigo from public.grupos where nombre = 'Casa';
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select usar_link((select codigo from codigos where grupo = 'Casa'), false);
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select crear_grupo('Oficina');

-- Ana tilda
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select tildar_item('2026-12-13', '2026-12-19', '["cebolla","g"]', '300');
select tildar_item('2026-12-13', '2026-12-19', '["ajo",""]', '');
select is((select count(*)::int from public.tildes), 2, 'Ana tilda dos ítems');
select throws_ok($$insert into public.tildes (grupo_id, inicio, fin, item, cantidad) select grupo_id, inicio, fin, 'x', '' from public.tildes limit 1$$, '42501', null, 'la tabla no se escribe directo');
select throws_ok($$select tildar_item('2026-12-19', '2026-12-13', 'x', '')$$, '23514', null, 'un rango al revés no se guarda');

-- El mismo ítem en el mismo rango tiene un solo tilde; queda el último que se guardó
select tildar_item('2026-12-13', '2026-12-19', '["cebolla","g"]', '600');
select is((select count(*)::int from public.tildes where item = '["cebolla","g"]'), 1, 'el mismo ítem en el mismo rango tiene un solo tilde');
select is((select cantidad from public.tildes where item = '["cebolla","g"]'), '600', 'y queda el último que se guardó');
select tildar_item('2026-12-20', '2026-12-26', '["cebolla","g"]', '300');
select is((select count(*)::int from public.tildes where item = '["cebolla","g"]'), 2, 'otro rango es otro tilde');

-- Beto, del mismo grupo, ve y cambia por igual
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.tildes), 3, 'Beto lee los tildes del grupo');
select destildar_item('2026-12-13', '2026-12-19', '["ajo",""]');
select is((select count(*)::int from public.tildes where item = '["ajo",""]'), 0, 'Beto destilda');
select lives_ok($$select destildar_item('2026-12-13', '2026-12-19', '["ajo",""]')$$, 'destildar lo que no está tildado no da error');

-- Un cambio que deja otra cantidad visible borra el tilde, solo si lo guardado es lo que se vio
select quitar_tildes_viejos('[{"inicio": "2026-12-13", "fin": "2026-12-19", "item": "[\"cebolla\",\"g\"]", "cantidad": "300"}]'::jsonb);
select is((select cantidad from public.tildes where inicio = '2026-12-13' and item = '["cebolla","g"]'), '600', 'si lo guardado ya es otra cosa, el tilde queda');
select quitar_tildes_viejos('[{"inicio": "2026-12-13", "fin": "2026-12-19", "item": "[\"cebolla\",\"g\"]", "cantidad": "600"}]'::jsonb);
select is((select count(*)::int from public.tildes where inicio = '2026-12-13'), 0, 'si coincide, el tilde se borra');

-- Quien es de otro grupo, quien no tiene grupo y quien no tiene sesión no leen ni cambian
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.tildes), 0, 'quien es de otro grupo no lee los tildes');
select destildar_item('2026-12-20', '2026-12-26', '["cebolla","g"]');
select quitar_tildes_viejos('[{"inicio": "2026-12-20", "fin": "2026-12-26", "item": "[\"cebolla\",\"g\"]", "cantidad": "300"}]'::jsonb);
select pg_temp.yo();
select is((select count(*)::int from public.tildes), 1, 'ni destilda ni borra los de otro grupo');
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select is((select count(*)::int from public.tildes), 0, 'quien no tiene grupo no lee tildes');
select throws_ok($$select tildar_item('2026-12-13', '2026-12-19', 'x', '')$$, '42501', null, 'ni tilda');
select pg_temp.como(null);
select throws_ok($$select * from public.tildes$$, '42501', null, 'sin sesión no lee');
select throws_ok($$select destildar_item('2026-12-20', '2026-12-26', 'x')$$, '42501', null, 'ni destilda');

-- Salir deja los tildes; borrar el grupo los borra
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select salir_del_grupo(false);
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is((select count(*)::int from public.tildes), 1, 'si una persona sale, los tildes quedan para los demás');
select salir_del_grupo(true);
select pg_temp.yo();
select is((select count(*)::int from public.tildes), 0, 'si el grupo se borra, sus tildes se borran con él');

select * from finish();
rollback;
