-- Grillo — esquema Postgres para Supabase
-- Ejecutar en el SQL editor de Supabase cuando el proyecto esté creado.
-- Mientras no exista, la app funciona igual con un store local en /data/db.json
-- (salvo el login real, que necesita Supabase Auth — ver README).

create extension if not exists "uuid-ossp";

create table if not exists abuelos (
  id uuid primary key default uuid_generate_v4(),
  nombre text not null,
  fecha_nacimiento date,
  notas_generales text,
  created_at timestamptz not null default now()
);

-- rol='familiar' → auth_user_id apunta a una cuenta real de Supabase Auth
-- (login con email+contraseña). rol='abuelo' → auth_user_id queda null:
-- el abuelo no inicia sesión, su dispositivo usa un token propio (ver
-- abuelo_dispositivos) y esta fila solo existe para poder registrar quién
-- creó qué (ej. un recordatorio pedido por voz).
create table if not exists usuarios (
  id uuid primary key default uuid_generate_v4(),
  nombre text not null,
  rol text not null check (rol in ('abuelo', 'familiar')),
  relacion_con_abuelo text,
  abuelo_id uuid references abuelos(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table usuarios add column if not exists auth_user_id uuid unique references auth.users(id) on delete cascade;

create table if not exists recordatorios (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  tipo text not null check (tipo in ('medicamento', 'agua', 'cita', 'evento', 'otro')),
  descripcion text not null,
  hora text not null, -- "HH:MM"
  fecha date, -- día calendario para un recordatorio puntual (p. ej. "una_vez"); null = sin día fijo
  frecuencia text not null check (frecuencia in ('una_vez', 'diario', 'semanal')),
  creado_por uuid,
  activo boolean not null default true,
  ultima_notificacion timestamptz,
  created_at timestamptz not null default now()
);

-- Si la tabla ya existía de antes de sumar `fecha` (proyectos ya desplegados):
alter table recordatorios add column if not exists fecha date;

create table if not exists memorias (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  resumen text not null,
  transcripcion_original text,
  tema text,
  personas_mencionadas text[] default '{}',
  emocion_detectada text,
  fecha timestamptz not null default now(),
  embedding_id_pinecone text
);

create table if not exists conversaciones (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  fecha timestamptz not null default now(),
  transcripcion_completa jsonb not null default '[]'
);

create table if not exists alertas_emergencia (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  estado text not null check (estado in ('activa', 'resuelta')) default 'activa',
  fecha timestamptz not null default now(),
  fecha_resuelta timestamptz
);

-- Cuando Grillo nota un patrón de ánimo bajo sostenido (varios días seguidos
-- de tristeza/soledad/preocupación, no un evento aislado), le manda un aviso
-- a la familia y deja constancia acá — sirve para no repetir el mismo aviso
-- todos los días (se chequea la última fila antes de generar una nueva).
create table if not exists alertas_animo (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  fecha timestamptz not null default now(),
  resumen text not null
);

-- Auto-registro directo del ánimo ("¿cómo te sientes hoy?", ver
-- RegistroAnimoAbuelo.tsx) — a diferencia de memorias.emocion_detectada
-- (lo que Grillo infiere de una charla), esto es lo que la persona eligió
-- ella misma, una vez por día. Se combina con las memorias para el
-- gráfico y la detección de ánimo bajo (ver src/lib/animoDatos.ts).
create table if not exists registros_animo (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  valencia int not null check (valencia between 1 and 5),
  fecha timestamptz not null default now()
);

-- Token persistente por dispositivo (tablet/notebook del abuelo). Se genera
-- una vez desde la cuenta del familiar ("vincular este dispositivo") y
-- queda guardado en el navegador del abuelo — nunca vence, nunca pide login
-- de nuevo. El servidor SIEMPRE resuelve el abuelo_id a partir de este
-- token, nunca confía en un abuelo_id que mande el cliente.
create table if not exists abuelo_dispositivos (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  token text not null unique,
  nombre_dispositivo text,
  creado_por uuid references usuarios(id) on delete set null,
  created_at timestamptz not null default now(),
  ultimo_acceso timestamptz
);

-- Una fila por dispositivo suscrito a notificaciones push (normalmente la
-- tablet/notebook del abuelo, ver /abuelo). "endpoint" identifica de forma
-- única la suscripción del navegador — si el mismo dispositivo se suscribe
-- de nuevo (reinstaló, limpió datos), se reemplaza por endpoint, no se
-- duplica.
create table if not exists push_subscriptions (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_recordatorios_abuelo on recordatorios(abuelo_id);
create index if not exists idx_push_subscriptions_abuelo on push_subscriptions(abuelo_id);
create index if not exists idx_memorias_abuelo on memorias(abuelo_id);
create index if not exists idx_conversaciones_abuelo on conversaciones(abuelo_id);
create index if not exists idx_alertas_abuelo on alertas_emergencia(abuelo_id);
create index if not exists idx_alertas_animo_abuelo on alertas_animo(abuelo_id);
create index if not exists idx_registros_animo_abuelo on registros_animo(abuelo_id);
create index if not exists idx_dispositivos_abuelo on abuelo_dispositivos(abuelo_id);
create index if not exists idx_dispositivos_token on abuelo_dispositivos(token);
create index if not exists idx_usuarios_auth on usuarios(auth_user_id);

-- ----------------------------------------------------------------------
-- RLS: la app SIEMPRE accede desde el servidor (rutas /api/*) con la
-- service_role key, que bypassea RLS — la autorización real (quién puede
-- ver el abuelo de quién) se hace en código, en src/lib/auth/server.ts,
-- resolviendo el usuario/dispositivo antes de tocar la base.
-- Estas políticas son una segunda capa por si alguna vez se llama a
-- Supabase directo desde el cliente con la key pública (anon): un familiar
-- autenticado solo puede tocar filas de SU propio abuelo, nunca las de
-- otra familia. abuelo_dispositivos no tiene policy para authenticated:
-- los tokens de dispositivo son un secreto que solo maneja el servidor.
-- ----------------------------------------------------------------------
alter table abuelos enable row level security;
alter table usuarios enable row level security;
alter table recordatorios enable row level security;
alter table memorias enable row level security;
alter table conversaciones enable row level security;
alter table alertas_emergencia enable row level security;
alter table alertas_animo enable row level security;
alter table registros_animo enable row level security;
alter table abuelo_dispositivos enable row level security;
alter table push_subscriptions enable row level security;

drop policy if exists usuarios_propio_o_familia on usuarios;
create policy usuarios_propio_o_familia on usuarios for select to authenticated
  using (
    auth_user_id = auth.uid()
    or abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid())
  );
drop policy if exists usuarios_editar_propio on usuarios;
create policy usuarios_editar_propio on usuarios for update to authenticated
  using (auth_user_id = auth.uid());

drop policy if exists abuelos_de_mi_familia on abuelos;
create policy abuelos_de_mi_familia on abuelos for select to authenticated
  using (id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));
drop policy if exists abuelos_editar_mi_familia on abuelos;
create policy abuelos_editar_mi_familia on abuelos for update to authenticated
  using (id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));
drop policy if exists abuelos_crear on abuelos;
create policy abuelos_crear on abuelos for insert to authenticated
  with check (true);

drop policy if exists recordatorios_mi_familia on recordatorios;
create policy recordatorios_mi_familia on recordatorios for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

drop policy if exists memorias_mi_familia on memorias;
create policy memorias_mi_familia on memorias for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

drop policy if exists conversaciones_mi_familia on conversaciones;
create policy conversaciones_mi_familia on conversaciones for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

drop policy if exists alertas_mi_familia on alertas_emergencia;
create policy alertas_mi_familia on alertas_emergencia for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

drop policy if exists alertas_animo_mi_familia on alertas_animo;
create policy alertas_animo_mi_familia on alertas_animo for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

drop policy if exists registros_animo_mi_familia on registros_animo;
create policy registros_animo_mi_familia on registros_animo for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

-- Si las tablas se crean vía la dashboard/CLI de Supabase estos GRANT ya
-- vienen dados de fábrica. Si se corre este script por conexión directa
-- (Management API, como se hizo acá), hay que darlos a mano — si no,
-- service_role tira "permission denied" al pegarle a PostgREST aunque
-- tenga bypassrls, porque el GRANT de tabla es una capa previa a RLS.
grant usage on schema public to service_role, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
drop policy if exists push_subscriptions_mi_familia on push_subscriptions;
create policy push_subscriptions_mi_familia on push_subscriptions for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

grant select, insert, update, delete on abuelos, usuarios, recordatorios, memorias, conversaciones, alertas_emergencia, alertas_animo, registros_animo, push_subscriptions to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- ----------------------------------------------------------------------
-- Fotos del libro y preguntas de la familia (octubre 2026).
-- Para un proyecto ya desplegado, correr solo este bloque en el SQL editor.
-- ----------------------------------------------------------------------

-- Una foto que la persona mayor o un familiar suma al libro de Legado Vivo.
-- El archivo vive en el bucket privado "fotos-legado"; acá solo la ruta.
create table if not exists fotos (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  storage_path text not null,
  descripcion text,
  subida_por_rol text not null check (subida_por_rol in ('abuelo', 'familiar')),
  subida_por_nombre text,
  created_at timestamptz not null default now()
);

-- Preguntas que un familiar deja armadas para que Griyo se las muestre a la
-- persona mayor.
create table if not exists preguntas_familia (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  texto text not null,
  autor_nombre text not null,
  creada_por uuid references usuarios(id) on delete set null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'respondida')),
  created_at timestamptz not null default now(),
  respondida_at timestamptz
);

create index if not exists idx_fotos_abuelo on fotos(abuelo_id);
create index if not exists idx_preguntas_familia_abuelo on preguntas_familia(abuelo_id);

alter table fotos enable row level security;
alter table preguntas_familia enable row level security;

drop policy if exists fotos_mi_familia on fotos;
create policy fotos_mi_familia on fotos for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

drop policy if exists preguntas_familia_mi_familia on preguntas_familia;
create policy preguntas_familia_mi_familia on preguntas_familia for all to authenticated
  using (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()))
  with check (abuelo_id in (select abuelo_id from usuarios where auth_user_id = auth.uid()));

grant all on fotos, preguntas_familia to service_role;
grant select, insert, update, delete on fotos, preguntas_familia to authenticated;

-- Bucket privado para los archivos. Si este insert falla por permisos, la app
-- lo crea sola la primera vez que se sube una foto.
insert into storage.buckets (id, name, public)
values ('fotos-legado', 'fotos-legado', false)
on conflict (id) do nothing;

-- Sin seed de datos de ejemplo a propósito: los usuarios reales (abuelo +
-- familiar) se crean desde la app a través del flujo de registro/onboarding.

-- ----------------------------------------------------------------------
-- Suscripciones (octubre 2026) — las gestiona a mano el administrador desde
-- /admin. Por ahora no hay cobro automático: esta tabla solo registra qué
-- plan tiene cada familia y en qué estado está. Una fila por persona mayor.
-- Para un proyecto ya desplegado, correr solo este bloque en el SQL editor.
-- ----------------------------------------------------------------------
create table if not exists suscripciones (
  id uuid primary key default uuid_generate_v4(),
  abuelo_id uuid not null unique references abuelos(id) on delete cascade,
  plan text not null default 'piloto',
  estado text not null default 'piloto' check (estado in ('piloto', 'prueba', 'activa', 'pausada', 'cancelada')),
  precio_clp integer not null default 0 check (precio_clp >= 0),
  inicio date,
  proximo_cobro date,
  notas text,
  updated_at timestamptz not null default now()
);

-- Sin policy para authenticated a propósito: solo el servidor (service_role,
-- desde /api/admin/*) la lee y escribe.
alter table suscripciones enable row level security;
grant all on suscripciones to service_role;

-- ----------------------------------------------------------------------
-- Aviso diario para conversar y consentimientos (octubre 2026).
-- Para un proyecto ya desplegado, correr solo este bloque en el SQL editor.
-- ----------------------------------------------------------------------

-- A qué hora Griyo le avisa a la persona mayor que la invita a conversar, y
-- cuándo fue el último aviso (a ella y a su familia). Sin fila = valores por
-- defecto (11:00, activo).
create table if not exists preferencias_charla (
  abuelo_id uuid primary key references abuelos(id) on delete cascade,
  hora text not null default '11:00' check (hora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  activo boolean not null default true,
  ultimo_aviso timestamptz,
  ultimo_aviso_familia timestamptz,
  updated_at timestamptz not null default now()
);

-- Quién aceptó los términos y la política de privacidad, de qué versión y
-- cuándo. Una fila por cuenta y versión.
create table if not exists consentimientos (
  id uuid primary key default uuid_generate_v4(),
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  version text not null,
  aceptado_en timestamptz not null default now(),
  unique (auth_user_id, version)
);

-- Sin policies para authenticated a propósito: solo el servidor (service_role)
-- las lee y escribe.
alter table preferencias_charla enable row level security;
alter table consentimientos enable row level security;
grant all on preferencias_charla, consentimientos to service_role;

-- ----------------------------------------------------------------------
-- Pagos con MercadoPago (diciembre 2026). Planes trimestral y anual con cobro
-- automático (Suscripciones de MercadoPago). Una fila por cada suscripción que
-- se crea en MercadoPago; cuando una queda autorizada, el servidor actualiza la
-- fila de `suscripciones` de esa persona (plan y estado), que es la que decide
-- si el plan incluye el libro Legado Vivo.
-- Para un proyecto ya desplegado, correr solo este bloque en el SQL editor.
-- ----------------------------------------------------------------------
create table if not exists suscripciones_mp (
  id text primary key, -- id de la suscripción (preapproval) en MercadoPago
  abuelo_id uuid not null references abuelos(id) on delete cascade,
  usuario_id uuid references usuarios(id) on delete set null, -- quién la inició
  plan text not null check (plan in ('trimestral', 'anual')),
  estado_mp text not null default 'pending', -- pending | authorized | paused | cancelled
  monto_clp integer not null check (monto_clp >= 0),
  proximo_cobro timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_suscripciones_mp_abuelo on suscripciones_mp(abuelo_id, created_at desc);

-- Solo el servidor (service_role) la lee y escribe.
alter table suscripciones_mp enable row level security;
grant all on suscripciones_mp to service_role;

-- Cobro mes a mes con tarjeta (sin cuenta de Mercado Pago): cada suscripción
-- tiene un número fijo de pagos (3 el trimestral, 12 el anual) y termina sola.
-- monto_clp es el valor de cada pago. abono_meses son los meses del trimestral
-- que se descontaron al pasar al anual (cuentan para liberar el libro).
alter table suscripciones_mp add column if not exists cuotas_total integer not null default 1 check (cuotas_total > 0);
alter table suscripciones_mp add column if not exists cuotas_pagadas integer not null default 0 check (cuotas_pagadas >= 0);
alter table suscripciones_mp add column if not exists abono_meses integer not null default 0 check (abono_meses >= 0);

-- ----------------------------------------------------------------------
-- Cierre del acceso directo a las tablas (diciembre 2026, auditoría GRY-02).
-- El navegador solo usa Supabase Auth; todos los datos pasan por /api/* con
-- la service role. Con los permisos anteriores, cualquier cuenta podía hacer
-- PATCH /rest/v1/usuarios con la clave anónima y cambiar su propio abuelo_id
-- (o su rol), quedando vinculada a la persona mayor de otra familia.
-- Para un proyecto ya desplegado, correr solo este bloque en el SQL editor.
-- ----------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

drop policy if exists usuarios_editar_propio on usuarios;
drop policy if exists abuelos_editar_mi_familia on abuelos;
drop policy if exists abuelos_crear on abuelos;

-- ========================================================================
-- Cara y voz de Griyo (avatar elegible)
-- Pegar en el SQL editor de Supabase. Solo agrega una columna opcional:
-- sin ella la elección se guarda igual en el dispositivo (localStorage).
-- ========================================================================
alter table abuelos add column if not exists avatar text;
