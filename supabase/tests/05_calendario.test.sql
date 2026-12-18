begin;
select plan(42);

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

-- Ana carga tres recetas
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
insert into ids select 'tarta', (guardar_receta(null, '{"nombre": "Tarta de zapallo", "ingredientes": []}'::jsonb) ->> 'id')::uuid;
insert into ids select 'ensalada', (guardar_receta(null, '{"nombre": "Ensalada", "ingredientes": []}'::jsonb) ->> 'id')::uuid;
insert into ids select 'limonada', (guardar_receta(null, '{"nombre": "Limonada", "ingredientes": []}'::jsonb) ->> 'id')::uuid;

-- Agregar: al final, en el orden de llegada
select agregar_a_la_comida('2026-12-17', 'almuerzo', (select id from ids where clave = 'tarta'));
select agregar_a_la_comida('2026-12-17', 'almuerzo', (select id from ids where clave = 'ensalada'));
select agregar_a_la_comida('2026-12-17', 'cena', (select id from ids where clave = 'tarta'));
select agregar_a_la_comida('2026-12-20', 'almuerzo', (select id from ids where clave = 'tarta'));
select is((select array_agg(r.nombre order by cr.orden) from public.comida_recetas cr join public.comidas c on c.id = cr.comida_id join public.recetas r on r.id = cr.receta_id where c.fecha = '2026-12-17' and c.comida = 'almuerzo'),
  array['Tarta de zapallo', 'Ensalada'], 'las recetas de una comida quedan en el orden en que se agregaron');
select is((select count(*)::int from public.comida_recetas), 4, 'la misma receta puede estar en varios días y comidas');

-- La misma receta dos veces en la misma comida queda una
select lives_ok($$select agregar_a_la_comida('2026-12-17', 'almuerzo', (select id from ids where clave = 'tarta'))$$, 'agregar de nuevo la misma receta no da error');
select is((select count(*)::int from public.comida_recetas cr join public.comidas c on c.id = cr.comida_id where c.fecha = '2026-12-17' and c.comida = 'almuerzo'), 2, 'y queda una sola vez');
select is((select count(*)::int from public.comidas where fecha = '2026-12-17' and comida = 'almuerzo'), 1, 'sin duplicar la comida');
select throws_ok($$insert into public.comida_recetas (comida_id, receta_id) select comida_id, receta_id from public.comida_recetas limit 1$$, '42501', null, 'las tablas no se escriben directo');

-- Agregar una receta que no existe falla y no cambia nada
select throws_ok($$select agregar_a_la_comida('2026-12-18', 'almuerzo', gen_random_uuid())$$, '23503', null, 'agregar una receta que ya no existe falla');
select is((select count(*)::int from public.comidas where fecha = '2026-12-18'), 0, 'y no deja ni la comida');
select throws_ok($$select agregar_a_la_comida('2026-12-18', 'desayuno', (select id from ids where clave = 'tarta'))$$, '23514', null, 'solo hay almuerzo y cena');

-- Beto, del mismo grupo, ve y cambia el calendario por igual
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.comida_recetas), 4, 'Beto lee las recetas de los días');
select is((select count(*)::int from public.comidas), 3, 'y las comidas');
select agregar_a_la_comida('2026-12-17', 'cena', (select id from ids where clave = 'limonada'));
select quitar_de_la_comida('2026-12-17', 'almuerzo', (select id from ids where clave = 'ensalada'));
select is((select array_agg(r.nombre order by cr.orden) from public.comida_recetas cr join public.comidas c on c.id = cr.comida_id join public.recetas r on r.id = cr.receta_id where c.fecha = '2026-12-17'),
  array['Tarta de zapallo', 'Tarta de zapallo', 'Limonada'], 'Beto agrega y quita; quitar saca solo de esa comida');
select is((select count(*)::int from public.comida_recetas where receta_id = (select id from ids where clave = 'tarta')), 3, 'la receta sigue en los demás días y comidas');
select is((select count(*)::int from public.recetas), 3, 'y en el grupo');

-- Personas: vacío o de 1 a 50, el último que se guardó queda
select cambiar_personas('2026-12-17', 'almuerzo', 4);
select is((select personas from public.comidas where fecha = '2026-12-17' and comida = 'almuerzo'), 4::smallint, 'Personas se guarda');
select is((select count(*)::int from public.comida_recetas cr join public.comidas c on c.id = cr.comida_id where c.fecha = '2026-12-17' and c.comida = 'almuerzo'), 1, 'sin tocar las recetas');
select cambiar_personas('2026-12-17', 'cena', 50);
select is((select personas from public.comidas where fecha = '2026-12-17' and comida = 'cena'), 50::smallint, '50 se acepta');
select throws_ok($$select cambiar_personas('2026-12-17', 'cena', 0)$$, '23514', null, '0 no');
select throws_ok($$select cambiar_personas('2026-12-17', 'cena', 51)$$, '23514', null, '51 no');
select throws_ok($$select cambiar_personas('2026-12-17', 'cena', -4)$$, '23514', null, '-4 no');
select is((select personas from public.comidas where fecha = '2026-12-17' and comida = 'cena'), 50::smallint, 'y no cambian nada');
select throws_ok($$insert into public.comidas (grupo_id, fecha, comida, personas) select id, '2026-12-19', 'cena', 3 from public.grupos$$, '42501', null, 'tampoco se escribe directo');
select pg_temp.yo();
select throws_ok($$insert into public.comidas (grupo_id, fecha, comida, personas) select id, '2026-12-19', 'cena', 0 from public.grupos where nombre = 'Casa'$$, '23514', null, 'la base también pone el límite de Personas (0)');
select throws_ok($$insert into public.comidas (grupo_id, fecha, comida, personas) select id, '2026-12-19', 'cena', 51 from public.grupos where nombre = 'Casa'$$, '23514', null, 'y el de 51');
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select cambiar_personas('2026-12-17', 'cena', 6);
select cambiar_personas('2026-12-17', 'cena', null);
select is((select personas from public.comidas where fecha = '2026-12-17' and comida = 'cena'), null, 'borrar Personas lo deja vacío');
select cambiar_personas('2026-12-25', 'almuerzo', 3);
select is((select count(*)::int from public.comida_recetas cr join public.comidas c on c.id = cr.comida_id where c.fecha = '2026-12-25'), 0, 'una comida puede tener Personas sin recetas');

-- Crear y agregar es una sola operación
select is((crear_y_agregar_a_la_comida('2026-12-17', 'almuerzo', '{"nombre": "Milanesas", "ingredientes": []}'::jsonb) ->> 'id') is not null, true, 'crea la receta y la agrega');
select is((select array_agg(r.nombre order by cr.orden) from public.comida_recetas cr join public.comidas c on c.id = cr.comida_id join public.recetas r on r.id = cr.receta_id where c.fecha = '2026-12-17' and c.comida = 'almuerzo'),
  array['Tarta de zapallo', 'Milanesas'], 'al final de esa comida');
select is(crear_y_agregar_a_la_comida('2026-12-17', 'cena', '{"nombre": "ensalada", "ingredientes": []}'::jsonb), '{"repetido": "Ensalada"}'::jsonb, 'con un nombre repetido no crea ni agrega nada');
select is((select count(*)::int from public.comida_recetas), 5, 'las recetas de los días siguen igual');
select throws_ok($$select crear_y_agregar_a_la_comida('2026-12-17', 'desayuno', '{"nombre": "Mitad", "ingredientes": []}'::jsonb)$$, '23514', null, 'si falla al agregar, falla todo');
select is((select count(*)::int from public.recetas where nombre = 'Mitad'), 0, 'y no queda la receta creada sin agregar');

-- Quien es de otro grupo, quien no tiene grupo y quien no tiene sesión no leen ni cambian días
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.comidas) + (select count(*)::int from public.comida_recetas), 0, 'Caro, de otro grupo, no lee los días de Casa');
select throws_ok(format($f$select agregar_a_la_comida('2026-12-17', 'cena', %L)$f$, (select id from ids where clave = 'tarta')), '23503', null, 'ni agrega una receta ajena');
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select is((select count(*)::int from public.comidas) + (select count(*)::int from public.comida_recetas), 0, 'quien no tiene grupo no lee días');
select throws_ok($$select cambiar_personas('2026-12-17', 'cena', 4)$$, '42501', null, 'ni cambia Personas');
select pg_temp.como(null);
select throws_ok($$select * from public.comidas$$, '42501', null, 'sin sesión no lee');
select throws_ok($$select quitar_de_la_comida('2026-12-17', 'cena', gen_random_uuid())$$, '42501', null, 'ni quita');

-- Borrar una receta la quita de todos sus días
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select borrar_receta((select id from ids where clave = 'tarta'));
select is((select count(*)::int from public.comida_recetas where receta_id = (select id from ids where clave = 'tarta')), 0, 'borrar una receta la quita de todos sus días, pasados y futuros');
select is((select count(*)::int from public.comida_recetas), 2, 'y deja las demás');

-- Borrar el grupo borra sus días; que una persona salga los deja para los demás
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select salir_del_grupo(false);
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is((select count(*)::int from public.comidas), 4, 'si una persona sale, los días quedan para los demás');
select salir_del_grupo(true);
select pg_temp.yo();
select is((select count(*)::int from public.comidas c join public.grupos g on g.id = c.grupo_id where g.nombre = 'Casa'), 0, 'si el grupo se borra, sus días se borran con él');

select * from finish();
rollback;
