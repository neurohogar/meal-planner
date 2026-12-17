begin;
select plan(22);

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

-- Casa: Ana y Beto. Oficina: Caro.
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select crear_grupo('Casa');
select pg_temp.yo();
insert into codigos select nombre, codigo from public.grupos where nombre = 'Casa';
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select usar_link((select codigo from codigos where grupo = 'Casa'), false);
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select crear_grupo('Oficina');
select pg_temp.yo();
insert into codigos select nombre, codigo from public.grupos where nombre = 'Oficina';

-- Cambiar de grupo con otros miembros: el grupo anterior sigue
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is(usar_link((select codigo from codigos where grupo = 'Oficina'), false), 'cambiado', 'Beto pasa a Oficina');
select is((select nombre from public.grupos), 'Oficina', 'Beto lee Oficina');
select is((select array_agg(nombre order by llegada) from public.miembros), array['Caro','Beto'], 'queda al final');
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is((select count(*)::int from public.miembros), 1, 'Casa sigue con Ana sola');

-- Última persona al cambiar: sin aviso no cambia nada
select is(usar_link((select codigo from codigos where grupo = 'Oficina'), false), 'preguntar', 'la última persona sin aviso: pregunta');
select is((select nombre from public.grupos), 'Casa', 'no cambió nada');
select is((select count(*)::int from public.miembros), 1, 'Ana sigue en Casa');
-- Con aviso: el pase se concreta y Casa se borra
select is(usar_link((select codigo from codigos where grupo = 'Oficina'), true), 'cambiado', 'con el aviso visto, pasa');
select is((select array_agg(nombre order by llegada) from public.miembros), array['Caro','Beto','Ana'], 'Ana queda al final de Oficina');
select pg_temp.yo();
select is((select count(*)::int from public.grupos where nombre = 'Casa'), 0, 'Casa se borró');
select pg_temp.como('a0000000-0000-4000-8000-000000000004');
select is(usar_link((select codigo from codigos where grupo = 'Casa'), false), 'link-no-sirve', 'el link de un grupo borrado no sirve');

-- Salir con otros miembros: no pregunta y el grupo sigue
select pg_temp.como('a0000000-0000-4000-8000-000000000001');
select is(salir_del_grupo(false), 'salio', 'sale sin preguntar si quedan otros');
select is((select count(*)::int from public.miembros), 0, 'y queda sin grupo');
select is(salir_del_grupo(false), 'sin-grupo', 'sin grupo no hay nada que salir');
select pg_temp.como('a0000000-0000-4000-8000-000000000003');
select is(salir_del_grupo(true), 'salio', 'con el aviso visto pero con otros miembros, el grupo sigue');
select pg_temp.como('a0000000-0000-4000-8000-000000000002');
select is((select count(*)::int from public.miembros), 1, 'queda Beto');

-- Salir siendo la última
select is(salir_del_grupo(false), 'preguntar', 'la última sin aviso: pregunta');
select is((select count(*)::int from public.grupos), 1, 'el grupo sigue');
select is(salir_del_grupo(true), 'borro', 'con el aviso, sale y el grupo se borra');
select pg_temp.yo();
select is((select count(*)::int from public.grupos), 0, 'no queda ningún grupo');
select is((select count(*)::int from public.miembros), 0, 'ni miembros: se borró todo lo suyo');
select is((select count(*)::int from public.avisos_de_sacado), 0, 'salir no deja avisos de sacado');

select * from finish();
rollback;
