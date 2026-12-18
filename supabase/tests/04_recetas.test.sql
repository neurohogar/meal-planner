begin;
select plan(56);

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

-- Ana guarda una receta con ingredientes
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
insert into ids select 'tarta', (guardar_receta(null, '{
  "nombre": "Tarta de zapallo", "porciones": 4, "carbohidratos_por_porcion": 45, "nota": "Al horno",
  "ingredientes": [
    {"origen": null, "nombre": "Zapallo", "cantidad": 1.5, "unidad": "kg"},
    {"origen": null, "nombre": "Cebolla", "cantidad": 2, "unidad": null},
    {"origen": null, "nombre": "Sal", "cantidad": null, "unidad": "a gusto"}
  ]}'::jsonb) ->> 'id')::uuid;
select isnt((select id from ids where clave = 'tarta'), null, 'Ana guarda una receta y recibe su id');
select is((select count(*)::int from public.ingredientes), 3, 'con sus tres ingredientes');
select is((select array_agg(nombre order by posicion) from public.ingredientes), array['Zapallo', 'Cebolla', 'Sal'], 'en el orden en que se cargaron');
select is((select cantidad from public.ingredientes where nombre = 'Zapallo'), 1.5, 'la cantidad lleva decimales');

-- Beto, del mismo grupo, lee, agrega, edita y borra por igual
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.recetas), 1, 'Beto lee las recetas del grupo');
select is((select count(*)::int from public.ingredientes), 3, 'y sus ingredientes');
insert into ids select 'limonada', (guardar_receta(null, '{"nombre": "Limonada", "ingredientes": []}'::jsonb) ->> 'id')::uuid;
select is((select count(*)::int from public.recetas where porciones is null and carbohidratos_por_porcion is null and nota is null), 1, 'una receta sin ingredientes, porciones, carbohidratos ni nota se acepta');
select is((guardar_receta((select id from ids where clave = 'limonada'), '{"nombre": "Limonada de menta", "ingredientes": []}'::jsonb) ->> 'id')::uuid, (select id from ids where clave = 'limonada'), 'Beto edita una receta que cargó otro o él mismo');

-- Quien es de otro grupo, quien no tiene grupo y quien no tiene sesión no leen ni cambian nada
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.recetas), 0, 'Caro, de otro grupo, no lee recetas');
select is((select count(*)::int from public.ingredientes), 0, 'ni ingredientes');
select is(guardar_receta((select id from ids where clave = 'tarta'), '{"nombre": "Mía", "ingredientes": []}'::jsonb), '{"borrada": true}'::jsonb, 'Caro no edita una receta ajena');
select is(borrar_receta((select id from ids where clave = 'tarta')), false, 'ni la borra');
select throws_ok($$insert into public.recetas (grupo_id, nombre) select id, 'Directa' from public.grupos$$, '42501', null, 'las tablas no se escriben directo');
select throws_ok($$update public.recetas set nombre = 'Otro'$$, '42501', null, 'ni se cambian directo');
select throws_ok($$delete from public.ingredientes$$, '42501', null, 'ni se borran directo');
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select is((select count(*)::int from public.recetas), 0, 'quien no tiene grupo no lee recetas');
select throws_ok($$select guardar_receta(null, '{"nombre": "Hola", "ingredientes": []}'::jsonb)$$, '42501', null, 'ni guarda');
select throws_ok($$select borrar_receta(gen_random_uuid())$$, '42501', null, 'ni borra');
select pg_temp.como(null);
select throws_ok($$select * from public.recetas$$, '42501', null, 'sin sesión no lee recetas');
select throws_ok($$select * from public.ingredientes$$, '42501', null, 'ni ingredientes');
select throws_ok($$select guardar_receta(null, '{"nombre": "Hola", "ingredientes": []}'::jsonb)$$, '42501', null, 'sin sesión no guarda');
select throws_ok($$select borrar_receta(gen_random_uuid())$$, '42501', null, 'sin sesión no borra');
select set_config('request.jwt.claims', '', true);
select set_config('role', 'authenticated', true);
select throws_ok($$select guardar_receta(null, '{"nombre": "Hola", "ingredientes": []}'::jsonb)$$, '28000', null, 'sin identidad no guarda');

-- Nombre único por grupo: sin mayúsculas, acentos ni espacios de los bordes
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is(guardar_receta(null, '{"nombre": "tarta de zapállo", "ingredientes": []}'::jsonb), '{"repetido": "Tarta de zapallo"}'::jsonb, 'con mayúsculas y acentos distintos choca y devuelve el nombre guardado');
select is(guardar_receta(null, '{"nombre": "TARTA DE ZAPALLO", "ingredientes": []}'::jsonb), '{"repetido": "Tarta de zapallo"}'::jsonb, 'con todo en mayúsculas también');
select is((select count(*)::int from public.recetas), 2, 'y no se guardó nada');
select isnt(guardar_receta(null, '{"nombre": "Ñoquis", "ingredientes": []}'::jsonb) ->> 'id', null, 'Ñoquis se guarda');
select isnt(guardar_receta(null, '{"nombre": "Noquis", "ingredientes": []}'::jsonb) ->> 'id', null, 'Noquis no choca con Ñoquis: la eñe es otra letra');
select is(guardar_receta(null, '{"nombre": "ñoquis", "ingredientes": []}'::jsonb), '{"repetido": "Ñoquis"}'::jsonb, 'pero ñoquis sí choca con Ñoquis');
select is(public.clave_de_comparacion('  ÁRBOL Ñandú  '), public.clave_de_comparacion('arbol ñandu'), 'la clave de la base ignora bordes, mayúsculas y acentos');
select isnt(public.clave_de_comparacion('Ñandú'), public.clave_de_comparacion('Nandu'), 'y conserva la eñe');

-- La propia receta no choca consigo misma al editar
select is((guardar_receta((select id from ids where clave = 'tarta'), '{"nombre": "Tarta de Zapállo", "ingredientes": []}'::jsonb) ->> 'id')::uuid, (select id from ids where clave = 'tarta'), 'cambiar solo mayúsculas y acentos del propio nombre se acepta');
select is(guardar_receta((select id from ids where clave = 'tarta'), '{"nombre": "limonada DE menta", "ingredientes": []}'::jsonb), '{"repetido": "Limonada de menta"}'::jsonb, 'editar y tomar el nombre de otra choca');
select is((select nombre from public.recetas where id = (select id from ids where clave = 'tarta')), 'Tarta de Zapállo', 'y la receta queda como estaba');

-- Otro grupo puede usar el mismo nombre
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select isnt(guardar_receta(null, '{"nombre": "Tarta de zapallo", "ingredientes": []}'::jsonb) ->> 'id', null, 'otro grupo puede tener el mismo nombre');

-- Límites: también los pone la base
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select isnt(guardar_receta(null, jsonb_build_object('nombre', repeat('a', 80), 'porciones', 50, 'carbohidratos_por_porcion', 9007199254740991, 'nota', repeat('n', 1000),
  'ingredientes', jsonb_build_array(jsonb_build_object('nombre', repeat('i', 60), 'cantidad', 1e21, 'unidad', repeat('u', 20))))) ->> 'id', null, 'los máximos se guardan');
select throws_ok($$select guardar_receta(null, jsonb_build_object('nombre', repeat('a', 81), 'ingredientes', '[]'::jsonb))$$, '23514', null, 'nombre de 81 no');
select throws_ok($$select guardar_receta(null, '{"nombre": "", "ingredientes": []}'::jsonb)$$, '23514', null, 'nombre vacío no');
select throws_ok($$select guardar_receta(null, '{"nombre": " Con espacios", "ingredientes": []}'::jsonb)$$, '23514', null, 'nombre sin recortar no');
select throws_ok($$select guardar_receta(null, '{"nombre": "X1", "porciones": 0, "ingredientes": []}'::jsonb)$$, '23514', null, 'porciones 0 no');
select throws_ok($$select guardar_receta(null, '{"nombre": "X2", "porciones": 51, "ingredientes": []}'::jsonb)$$, '23514', null, 'porciones 51 no');
select throws_ok($$select guardar_receta(null, '{"nombre": "X3", "carbohidratos_por_porcion": -1, "ingredientes": []}'::jsonb)$$, '23514', null, 'carbohidratos por porción negativos no');
select throws_ok($$select guardar_receta(null, jsonb_build_object('nombre', 'X4', 'nota', repeat('n', 1001), 'ingredientes', '[]'::jsonb))$$, '23514', null, 'nota de 1001 no');
select throws_ok($$select guardar_receta(null, '{"nombre": "X5", "ingredientes": [{"nombre": "Sal", "cantidad": 0}]}'::jsonb)$$, '23514', null, 'cantidad 0 no');
select throws_ok($$select guardar_receta(null, jsonb_build_object('nombre', 'X6', 'ingredientes', jsonb_build_array(jsonb_build_object('nombre', repeat('i', 61)))))$$, '23514', null, 'ingrediente de 61 no');
select throws_ok($$select guardar_receta(null, jsonb_build_object('nombre', 'X7', 'ingredientes', jsonb_build_array(jsonb_build_object('nombre', 'Sal', 'unidad', repeat('u', 21)))))$$, '23514', null, 'unidad de 21 no');

-- Guardar a medias no deja nada
select throws_ok($$select guardar_receta(null, '{"nombre": "Mitad", "ingredientes": [{"nombre": "Sal"}, {"nombre": "", "cantidad": 1}]}'::jsonb)$$, '23514', null, 'una fila mala hace fallar el guardado');
select is((select count(*)::int from public.recetas where nombre = 'Mitad'), 0, 'y no queda la receta');
select throws_ok(format($f$select guardar_receta(%L, '{"nombre": "Cambiada", "ingredientes": [{"nombre": "Pan"}, {"nombre": "Sal", "cantidad": -1}]}'::jsonb)$f$, (select id from ids where clave = 'tarta')), '23514', null, 'editar con una fila mala falla');
select is((select nombre from public.recetas where id = (select id from ids where clave = 'tarta')), 'Tarta de Zapállo', 'y la receta no cambió');

-- Cada ingrediente conserva su identidad entre guardados
select guardar_receta((select id from ids where clave = 'tarta'), '{"nombre": "Tarta de Zapállo", "ingredientes": [
  {"origen": null, "nombre": "Zapallo", "cantidad": 1, "unidad": "kg"},
  {"origen": null, "nombre": "Cebolla", "cantidad": 2, "unidad": null},
  {"origen": null, "nombre": "Sal", "cantidad": null, "unidad": "a gusto"}]}'::jsonb);
select pg_temp.yo();
insert into ids select 'zapallo', id from public.ingredientes where nombre = 'Zapallo' and receta_id = (select id from ids where clave = 'tarta');
insert into ids select 'sal', id from public.ingredientes where nombre = 'Sal' and receta_id = (select id from ids where clave = 'tarta');
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select guardar_receta((select id from ids where clave = 'tarta'), format('{"nombre": "Tarta de Zapállo", "ingredientes": [
  {"origen": null, "nombre": "Queso", "cantidad": 200, "unidad": "gramos"},
  {"origen": "%s", "nombre": "Zapallo", "cantidad": 2, "unidad": "kg"},
  {"origen": "%s", "nombre": "Sal", "cantidad": null, "unidad": "a gusto"}]}', (select id from ids where clave = 'zapallo'), (select id from ids where clave = 'sal'))::jsonb);
select is((select array_agg(nombre order by posicion) from public.ingredientes where receta_id = (select id from ids where clave = 'tarta')), array['Queso', 'Zapallo', 'Sal'], 'las filas quedan en el orden pedido, la nueva incluida, y la que no vino (Cebolla) se borró');
select is((select cantidad from public.ingredientes where id = (select id from ids where clave = 'zapallo')), 2::numeric, 'la fila con origen sigue siendo la misma, con su id y sus datos nuevos');

-- Borrar quita la receta y sus ingredientes
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is(borrar_receta((select id from ids where clave = 'tarta')), true, 'Beto borra una receta de Ana');
select is(borrar_receta((select id from ids where clave = 'tarta')), false, 'borrarla otra vez no hace nada');
select is(guardar_receta((select id from ids where clave = 'tarta'), '{"nombre": "Tarta", "ingredientes": []}'::jsonb), '{"borrada": true}'::jsonb, 'editar una receta borrada no guarda nada');
select pg_temp.yo();
select is((select count(*)::int from public.ingredientes where receta_id = (select id from ids where clave = 'tarta')), 0, 'sus ingredientes también se borraron');

select * from finish();
rollback;
