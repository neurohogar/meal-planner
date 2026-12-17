begin;
select plan(45);

create function pg_temp.como(p text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pg_temp.yo() returns void language plpgsql as $$
begin
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '', true);
end $$;
create temp table codigos (grupo text, codigo text) on commit drop;
grant all on codigos to public;

-- Nombre del grupo (S8): la base rechaza lo que core considera vacío o sin recortar
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select throws_ok($$select crear_grupo('')$$, '22023', null, 'nombre vacío');
select throws_ok($$select crear_grupo('   ')$$, '22023', null, 'nombre de espacios');
select throws_ok($$select crear_grupo(E'\t\n')$$, '22023', null, 'nombre de tabs y saltos de línea');
select throws_ok($$select crear_grupo(U&'\00a0\3000')$$, '22023', null, 'nombre de espacios Unicode');
select throws_ok($$select crear_grupo(' Casa')$$, '22023', null, 'nombre sin recortar al principio');
select throws_ok($$select crear_grupo(U&'Casa\00a0')$$, '22023', null, 'nombre sin recortar con espacio Unicode al final');
select throws_ok($$select crear_grupo(E'Casa\n')$$, '22023', null, 'nombre sin recortar con salto de línea');
select throws_ok($$select crear_grupo(repeat('a', 41))$$, '22023', null, '41 caracteres');
select throws_ok($$select crear_grupo(repeat(U&'\+01F600', 41))$$, '22023', null, '41 emojis: se cuentan puntos de código');
select throws_ok($$select crear_grupo(null)$$, '22023', null, 'nombre nulo');
select is((select count(*)::int from public.miembros), 0, 'ninguno de esos intentos dejó nada');
select lives_ok($$select crear_grupo(repeat(U&'\+01F600', 40))$$, '40 emojis entran');
select throws_ok($$select crear_grupo('Otra')$$, 'P0001', null, 'quien ya tiene grupo no crea otro');

select pg_temp.yo();
select throws_ok($$insert into public.grupos (nombre, codigo) values (' Casa', 'a')$$, '23514', null, 'la tabla rechaza un nombre sin recortar');
select throws_ok($$insert into public.grupos (nombre, codigo) values ('', 'b')$$, '23514', null, 'la tabla rechaza un nombre vacío');
select throws_ok($$insert into public.miembros (persona_id, grupo_id, nombre) select 'a0000000-0000-4000-8000-000000000001', id, 'Ana' from public.grupos$$, '23505', null, 'una persona no puede estar en dos filas de miembros');
delete from public.grupos;

-- El nombre puede repetirse entre grupos (S8): no es una clave, al grupo lo identifica su link
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select lives_ok($$select crear_grupo('Casa')$$, 'Ana crea «Casa»');
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select lives_ok($$select crear_grupo('Casa')$$, 'Beto crea otro «Casa»');
select pg_temp.yo();
select is((select count(distinct id)::int from public.grupos where nombre = 'Casa'), 2, 'son dos grupos distintos');
select is((select count(distinct codigo)::int from public.grupos where nombre = 'Casa'), 2, 'cada uno con su link');
delete from public.grupos;

-- Casa: Ana crea, Beto y Caro se suman
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select crear_grupo('Casa');
select pg_temp.yo();
insert into codigos select nombre, codigo from public.grupos where nombre = 'Casa';
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is(usar_link((select codigo from codigos where grupo = 'Casa'), false), 'unido', 'Beto se une sin confirmar');
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select is(usar_link((select codigo from codigos where grupo = 'Casa'), false), 'unido', 'Caro se une');
select is(usar_link((select codigo from codigos where grupo = 'Casa'), false), 'ya-es-miembro', 'el link de su propio grupo no cambia nada');
select is(usar_link('un-codigo-que-no-existe', false), 'link-no-sirve', 'un link inexistente no sirve');
select is((select array_agg(nombre order by llegada) from public.miembros), array['Ana','Beto','Caro'], 'orden de llegada');

-- Sacar: solo quien lleva más tiempo
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select throws_ok($$select sacar_miembro('a0000000-0000-4000-8000-000000000003')$$, '42501', null, 'Beto no puede sacar');
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select throws_ok($$select sacar_miembro('a0000000-0000-4000-8000-000000000001')$$, '22023', null, 'quien puede sacar no se saca a sí misma');
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select throws_ok($$select sacar_miembro('a0000000-0000-4000-8000-000000000003')$$, '42501', null, 'quien no tiene grupo no saca');

-- Nuevo link: cualquier miembro, y el anterior deja de servir
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select isnt(nuevo_link(), (select codigo from codigos where grupo = 'Casa'), 'Beto genera un link nuevo');
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select is(usar_link((select codigo from codigos where grupo = 'Casa'), false), 'link-no-sirve', 'el link reemplazado no sirve');
select throws_ok($$select nuevo_link()$$, '42501', null, 'quien no tiene grupo no genera links');
select is((select count(*)::int from public.miembros), 0, 'y no quedó en ningún grupo');

-- Sacar a Caro
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
create temp table antes as select codigo from public.grupos;
grant all on antes to public;
select is(sacar_miembro('a0000000-0000-4000-8000-000000000003'), 'sacado', 'Ana saca a Caro');
select isnt((select codigo from public.grupos), (select codigo from antes), 'sacar cambia el link');
select is((select array_agg(nombre order by llegada) from public.miembros), array['Ana','Beto'], 'los demás siguen');
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select is((select count(*)::int from public.avisos_de_sacado), 1, 'Caro recibe el aviso');
select is((select grupo_nombre from public.avisos_de_sacado), 'Casa', 'con el nombre del grupo');
select is((select count(*)::int from public.grupos), 0, 'y ya no lee el grupo');
select lives_ok($$select descartar_avisos()$$, 'descarta el aviso');
select is((select count(*)::int from public.avisos_de_sacado), 0, 'y no vuelve');
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.avisos_de_sacado), 0, 'Beto no recibió ningún aviso');

-- Permiso: pasa a quien lleva más tiempo y volver no lo devuelve
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is(salir_del_grupo(false), 'salio', 'Ana sale y el grupo sigue');
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is(sacar_miembro('a0000000-0000-4000-8000-000000000001'), 'sin-cambios', 'Beto tiene el permiso: sacar a quien ya no está no cambia nada');
select pg_temp.yo();
update codigos set codigo = (select codigo from public.grupos where nombre = 'Casa') where grupo = 'Casa';
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is(usar_link((select codigo from codigos where grupo = 'Casa'), false), 'unido', 'Ana vuelve con el link vigente');
select throws_ok($$select sacar_miembro('a0000000-0000-4000-8000-000000000002')$$, '42501', null, 'y vuelve como un miembro más, sin permiso');

select * from finish();
rollback;
