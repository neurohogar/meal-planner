begin;
select plan(22);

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
create temp table codigos (grupo text, codigo text) on commit drop;
grant all on codigos to public;

select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select crear_grupo('Casa');
insert into codigos select nombre, codigo from public.grupos;

select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select usar_link((select codigo from codigos where grupo = 'Casa'), false);

select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select crear_grupo('Oficina');

-- Cada persona lee solo su grupo y sus miembros
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is((select count(*)::int from public.grupos), 1, 'Ana lee solo su grupo');
select is((select count(*)::int from public.miembros), 2, 'Ana lee los miembros de su grupo');
select is((select nombre from public.miembros order by llegada limit 1), 'Ana', 'los miembros salen con el nombre del perfil');
select is((select foto from public.miembros order by llegada limit 1), '/avatars/ana.svg', 'y con la foto del perfil');

select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select is((select nombre from public.grupos), 'Oficina', 'Caro lee solo Oficina');
select is((select count(*)::int from public.miembros), 1, 'Caro no ve a los miembros de Casa');

-- Sin grupo no se lee nada
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select is((select count(*)::int from public.grupos), 0, 'quien no tiene grupo no ve grupos');
select is((select count(*)::int from public.miembros), 0, 'ni miembros');

-- El nombre de un grupo ajeno solo con su código vigente y con sesión
select is((select nombre from grupo_de_link((select codigo from codigos where grupo = 'Casa'))), 'Casa', 'con el código vigente y sesión se ve el nombre');
select is((select count(*)::int from grupo_de_link('un-codigo-que-no-existe')), 0, 'con un código que no existe no se ve nada');

-- Las tablas no se escriben directo
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select throws_ok($$insert into public.grupos (nombre, codigo) values ('Mío', 'x')$$, '42501', null, 'no se inserta un grupo directo');
select throws_ok($$update public.grupos set nombre = 'Otro'$$, '42501', null, 'no se cambia el nombre del grupo');
select throws_ok($$delete from public.miembros$$, '42501', null, 'no se borran miembros directo');
select throws_ok($$insert into public.avisos_de_sacado (persona_id, grupo_nombre) values ('a0000000-0000-4000-8000-000000000001', 'x')$$, '42501', null, 'no se inventan avisos');

-- Sin sesión no se lee ni se cambia nada
select pg_temp.como(null);
select throws_ok($$select * from public.grupos$$, '42501', null, 'sin sesión no lee grupos');
select throws_ok($$select * from public.miembros$$, '42501', null, 'sin sesión no lee miembros');
select throws_ok($$select * from public.avisos_de_sacado$$, '42501', null, 'sin sesión no lee avisos');
select throws_ok($$select crear_grupo('Hola')$$, '42501', null, 'sin sesión no crea grupos');
select throws_ok($$select usar_link('x', false)$$, '42501', null, 'sin sesión no usa links');
select throws_ok($$select * from grupo_de_link('x')$$, '42501', null, 'sin sesión no consulta el nombre de un grupo');
select throws_ok($$select sacar_miembro('a0000000-0000-4000-8000-000000000002')$$, '42501', null, 'sin sesión no saca');

-- Con el rol authenticated pero sin identidad
select set_config('request.jwt.claims', '', true);
select set_config('role', 'authenticated', true);
select throws_ok($$select crear_grupo('Hola')$$, '28000', null, 'sin identidad no crea grupos');

select * from finish();
rollback;
