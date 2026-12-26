-- Solo para el Supabase local (se aplica al resetearlo): las personas de prueba del modo qa.
-- Nunca se carga en un proyecto remoto. Todas entran con la contraseña de prueba `qa-clave-de-prueba`.
-- El nombre y la foto van en los mismos datos de perfil que completa Google.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current,
  phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', p.id, 'authenticated', 'authenticated', p.email,
  extensions.crypt('qa-clave-de-prueba', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  case when p.foto is null then jsonb_build_object('full_name', p.nombre)
       else jsonb_build_object('full_name', p.nombre, 'avatar_url', p.foto) end,
  now(), now(), '', '', '', '', '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-000000000001'::uuid, 'ana@qa.test',  'Ana',  '/avatars/ana.svg'),
  ('a0000000-0000-4000-8000-000000000002'::uuid, 'beto@qa.test', 'Beto', null),
  ('a0000000-0000-4000-8000-000000000003'::uuid, 'caro@qa.test', 'Caro', null),
  ('a0000000-0000-4000-8000-000000000004'::uuid, 'dani@qa.test', 'Dani', null),
  ('a0000000-0000-4000-8000-000000000005'::uuid, 'eli@qa.test',  'Eli',  null)
) as p (id, email, nombre, foto);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u where u.email like '%@qa.test';
