begin;
select plan(12);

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

-- Casa: Ana. Oficina: Caro. Dani, sin grupo.
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select crear_grupo('Casa');
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select crear_grupo('Oficina');
select pg_temp.yo();
create temp table grupos_de_prueba on commit drop as select nombre, id from public.grupos;
grant all on grupos_de_prueba to public;

-- La app ya publicada llama sin el grupo esperado y sigue funcionando
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select lives_ok($$select tildar_item('2026-12-13', '2026-12-19', '["ajo",""]', '')$$, 'sin el grupo esperado, tilda');
select is((select count(*)::int from public.tildes), 1, 'y el tilde queda');
select lives_ok($$select destildar_item('2026-12-13', '2026-12-19', '["ajo",""]')$$, 'sin el grupo esperado, destilda');
select is((select count(*)::int from public.tildes), 0, 'y el tilde se borra');

-- Con el grupo esperado que es el actual, también
select lives_ok($$select tildar_item('2026-12-13', '2026-12-19', '["ajo",""]', '', (select id from grupos_de_prueba where nombre = 'Casa'))$$, 'con su grupo, tilda');
select is((select count(*)::int from public.tildes), 1, 'y el tilde queda');
select lives_ok($$select tildar_item('2026-12-13', '2026-12-19', '["ajo",""]', '3', (select id from grupos_de_prueba where nombre = 'Casa'))$$, 'con su grupo, vuelve a tildar');
select is((select cantidad from public.tildes), '3', 'y queda el último que se guardó');

-- Con el grupo esperado de otro, no hace nada: ni tilda ni destilda en el grupo actual ni en el otro
select tildar_item('2026-12-20', '2026-12-26', '["cebolla","g"]', '300', (select id from grupos_de_prueba where nombre = 'Oficina'));
select destildar_item('2026-12-13', '2026-12-19', '["ajo",""]', (select id from grupos_de_prueba where nombre = 'Oficina'));
select pg_temp.yo();
select is((select count(*)::int from public.tildes), 1, 'con el grupo de otro no tilda en ninguno y no destilda');
select is((select cantidad from public.tildes where item = '["ajo",""]'), '3', 'el tilde de su grupo sigue como estaba');

-- Una sola función por nombre: PostgREST no tiene a cuál llamar de más
select is((select count(*)::int from pg_proc where pronamespace = 'public'::regnamespace and proname in ('tildar_item', 'destildar_item')), 2, 'no quedan dos versiones de cada función');

-- Quien no tiene grupo sigue sin poder: no tiene grupo ni siquiera con el esperado
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select throws_ok($$select tildar_item('2026-12-13', '2026-12-19', 'x', '', (select id from grupos_de_prueba where nombre = 'Casa'))$$, '42501', null, 'sin grupo no tilda');

select * from finish();
rollback;
