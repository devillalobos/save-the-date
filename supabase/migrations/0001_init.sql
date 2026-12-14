-- saveourdate · esquema inicial
-- Correr completo en Supabase > SQL Editor (o `supabase db push`).

create extension if not exists pgcrypto;

-- ───────── Tablas ─────────
create table public.events (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid references auth.users(id) on delete cascade, -- null = pendiente de asignar
  username      text not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  tipo          text not null default 'boda'
                check (tipo in ('boda','cumpleanos','quince','bautizo','baby_shower','graduacion','corporativo','otro')),
  anfitriones   text not null,   -- texto libre: 'Andrea & Steven', 'Sofía', 'Acme'
  titulo        text,            -- frase opcional de la tarjeta (si es null se usa la del tipo: 'Nos casamos', etc.)
  fecha         date not null,
  utc_offset    text not null default '-06:00' check (utc_offset ~ '^[+-][0-9]{2}:[0-9]{2}$'),
  lugar         text not null,
  pais          text not null default 'Costa Rica',
  musica        text not null default '/music.mp3',
  color_sobre   text check (color_sobre  ~ '^#[0-9a-fA-F]{6}$'),  -- null = olivo original
  color_sello   text check (color_sello  ~ '^#[0-9a-fA-F]{6}$'),  -- null = dorado original
  color_acento  text check (color_acento ~ '^#[0-9a-fA-F]{6}$'),  -- reservado (aún no se aplica)
  idioma        text not null default 'es' check (idioma in ('es','en')),
  created_at    timestamptz not null default now()
);
create index events_owner_idx on public.events(owner_id);

-- Código corto para el link: 8 caracteres sin letras ambiguas (sin 0 O 1 l I)
create or replace function public.gen_guest_code() returns text
language plpgsql volatile as $$
declare
  alphabet constant text := 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea := gen_random_bytes(8);
  out text := '';
  i int;
begin
  for i in 0..7 loop
    out := out || substr(alphabet, 1 + (get_byte(bytes, i) % length(alphabet)), 1);
  end loop;
  return out;
end $$;

create table public.guests (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events(id) on delete cascade,
  code        text not null unique default public.gen_guest_code(),
  nombre      text not null check (length(trim(nombre)) > 0),
  idioma      text not null default 'es' check (idioma in ('es','en')),
  telefono    text,
  created_at  timestamptz not null default now()
);
create index guests_event_idx on public.guests(event_id);

create table public.visits (
  id          bigint generated always as identity primary key,
  guest_id    uuid not null references public.guests(id) on delete cascade,
  opened_at   timestamptz not null default now(),
  user_agent  text
);
create index visits_guest_idx on public.visits(guest_id, opened_at desc);

create table public.calendar_adds (
  id        bigint generated always as identity primary key,
  guest_id  uuid not null references public.guests(id) on delete cascade,
  at        timestamptz not null default now()
);
create index calendar_adds_guest_idx on public.calendar_adds(guest_id);

-- ───────── RLS: cada dueño ve y edita solo lo suyo ─────────
alter table public.events         enable row level security;
alter table public.guests         enable row level security;
alter table public.visits         enable row level security;
alter table public.calendar_adds  enable row level security;

create policy events_owner on public.events
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy guests_owner on public.guests
  for all to authenticated
  using (exists (select 1 from public.events e where e.id = guests.event_id and e.owner_id = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = guests.event_id and e.owner_id = auth.uid()));

-- visitas y calendario: el dueño solo lee; se escriben únicamente con las funciones de abajo
create policy visits_owner_read on public.visits
  for select to authenticated
  using (exists (select 1 from public.guests g join public.events e on e.id = g.event_id
                 where g.id = visits.guest_id and e.owner_id = auth.uid()));

create policy calendar_owner_read on public.calendar_adds
  for select to authenticated
  using (exists (select 1 from public.guests g join public.events e on e.id = g.event_id
                 where g.id = calendar_adds.guest_id and e.owner_id = auth.uid()));

-- ───────── Funciones públicas (el invitado no tiene sesión) ─────────
-- No exponen la lista: solo devuelven el invitado cuyo código se conoce.

create or replace function public.public_invitation(p_username text, p_code text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'event', json_build_object(
      'username', e.username, 'tipo', e.tipo, 'anfitriones', e.anfitriones, 'titulo', e.titulo,
      'fecha', to_char(e.fecha, 'YYYY-MM-DD') || 'T00:00:00' || e.utc_offset,
      'lugar', e.lugar, 'pais', e.pais, 'musica', e.musica,
      'color_sobre', e.color_sobre, 'color_sello', e.color_sello,
      'color_acento', e.color_acento, 'idioma', e.idioma),
    'guest', json_build_object('nombre', g.nombre, 'idioma', g.idioma))
  from events e join guests g on g.event_id = e.id
  where e.username = lower(p_username) and g.code = p_code
  limit 1
$$;

create or replace function public.public_event(p_username text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'username', e.username, 'tipo', e.tipo, 'anfitriones', e.anfitriones, 'titulo', e.titulo,
    'fecha', to_char(e.fecha, 'YYYY-MM-DD') || 'T00:00:00' || e.utc_offset,
    'lugar', e.lugar, 'pais', e.pais, 'musica', e.musica,
    'color_sobre', e.color_sobre, 'color_sello', e.color_sello,
    'color_acento', e.color_acento, 'idioma', e.idioma)
  from events e where e.username = lower(p_username)
$$;

create or replace function public.register_visit(p_username text, p_code text, p_ua text) returns void
language sql volatile security definer set search_path = public as $$
  insert into visits(guest_id, user_agent)
  select g.id, left(p_ua, 300) from guests g join events e on e.id = g.event_id
  where e.username = lower(p_username) and g.code = p_code
$$;

create or replace function public.register_calendar_add(p_username text, p_code text) returns void
language sql volatile security definer set search_path = public as $$
  insert into calendar_adds(guest_id)
  select g.id from guests g join events e on e.id = g.event_id
  where e.username = lower(p_username) and g.code = p_code
$$;

revoke all on function public.public_invitation(text,text)        from public;
revoke all on function public.public_event(text)                  from public;
revoke all on function public.register_visit(text,text,text)      from public;
revoke all on function public.register_calendar_add(text,text)    from public;
grant execute on function public.public_invitation(text,text)     to anon, authenticated;
grant execute on function public.public_event(text)               to anon, authenticated;
grant execute on function public.register_visit(text,text,text)   to anon, authenticated;
grant execute on function public.register_calendar_add(text,text) to anon, authenticated;

-- ───────── Seed: el primer evento (dueño pendiente) ─────────
-- Después de crear tu usuario en Authentication > Users, corre:
--   update public.events set owner_id = (select id from auth.users where email = 'TU_CORREO')
--   where username = 'andreasteven';
insert into public.events (username, tipo, anfitriones, fecha, lugar, pais, musica)
values ('andreasteven', 'boda', 'Andrea & Steven', '2027-05-01', 'Grecia, Alajuela', 'Costa Rica', '/music.mp3');
