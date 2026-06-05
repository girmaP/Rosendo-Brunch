-- ROSENDO BRUNCH & TAKE AWAY — SCHEMA FUNCIONAL Y SEGURO
-- Admin inicial: admin@rosendo.es / RosendoAdmin1891!
-- Nota invitaciones: funciona con confirmación de email activada.

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

DO $$ BEGIN CREATE TYPE public.reservation_status AS ENUM ('pendiente','confirmada','cancelada','completada'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE public.order_status AS ENUM ('pendiente','preparando','listo','entregado','completado','cancelado'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'entregado'; EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE public.payment_status AS ENUM ('pending','paid','cancelled','refunded'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE public.payment_method AS ENUM ('local'); EXCEPTION WHEN duplicate_object THEN null; END $$;

create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text not null,
  role text not null check(role in ('admin','manager','editor','atencion_cliente')),
  avatar_url text,
  is_active boolean default true,
  deleted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.customers(
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text unique,
  phone text,
  origin text default 'web',
  total_spent numeric default 0,
  reservations_count int default 0,
  orders_count int default 0,
  messages_count int default 0,
  business_day date not null default current_date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists customers_business_day_idx on public.customers(business_day);

create table if not exists public.reservations(
  id uuid primary key default uuid_generate_v4(),
  tracking_code text not null default replace(gen_random_uuid()::text, '-', ''),
  customer_id uuid references public.customers(id),
  name text not null,
  email text not null,
  phone text not null,
  date date not null,
  time time not null,
  guests int not null check(guests > 0),
  table_name text,
  status public.reservation_status default 'pendiente',
  source text default 'web',
  business_day date not null default current_date,
  notes text,
  admin_reason text,
  archived boolean default false,
  deleted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create unique index if not exists reservations_tracking_idx on public.reservations(id, tracking_code);
create index if not exists reservations_business_day_idx on public.reservations(business_day, status);

create table if not exists public.menu_items(
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  section text default 'Brunch',
  description text not null,
  long_description text,
  price numeric not null check(price >= 0),
  cost numeric,
  image_url text,
  tags text[] default '{}',
  allergens text[] default '{}',
  ingredients text[] default '{}',
  available boolean default true,
  is_active boolean default true,
  archived boolean default false,
  featured boolean default false,
  stock int default 100 check(stock >= 0),
  type text default 'dine_in_takeaway' check(type in ('dine_in','takeaway','dine_in_takeaway')),
  deleted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.takeaway_orders(
  id uuid primary key default uuid_generate_v4(),
  tracking_code text not null default replace(gen_random_uuid()::text, '-', ''),
  customer_id uuid references public.customers(id),
  customer_name text not null,
  email text,
  phone text not null,
  products jsonb not null,
  total numeric not null default 0,
  status public.order_status default 'pendiente',
  pickup_time timestamptz,
  payment_method public.payment_method default 'local',
  payment_status public.payment_status default 'pending',
  business_day date not null default current_date,
  stock_restored boolean default false,
  notes text,
  admin_reason text,
  archived boolean default false,
  deleted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create unique index if not exists takeaway_tracking_idx on public.takeaway_orders(id, tracking_code);
create index if not exists takeaway_business_day_idx on public.takeaway_orders(business_day, status);

create table if not exists public.pages(
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  title text not null,
  content jsonb not null default '{}',
  image_url text,
  seo_title text,
  seo_description text,
  published boolean default true,
  archived boolean default false,
  deleted_at timestamptz,
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists public.messages(
  id uuid primary key default uuid_generate_v4(),
  tracking_code text not null default replace(gen_random_uuid()::text, '-', ''),
  customer_id uuid references public.customers(id),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text default 'recibido' check(status in ('recibido','leido','respondido','cerrado')),
  business_day date not null default current_date,
  admin_response text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create unique index if not exists messages_tracking_idx on public.messages(id, tracking_code);
create index if not exists messages_business_day_idx on public.messages(business_day, status);

create table if not exists public.reviews(
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  email text,
  rating int not null check(rating between 1 and 5),
  content text not null,
  source text default 'web',
  status text default 'pendiente' check(status in ('pendiente','publicado','oculto')),
  business_day date not null default current_date,
  highlighted boolean default false,
  admin_response text,
  deleted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists reviews_business_day_idx on public.reviews(business_day, status);

create table if not exists public.settings(
  id text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.admin_invites(
  id uuid primary key default uuid_generate_v4(),
  email text not null,
  role text not null check(role in ('admin','manager','editor','atencion_cliente')),
  token text unique not null,
  status text default 'pendiente' check(status in ('pendiente','aceptada','caducada','cancelada')),
  expires_at timestamptz,
  accepted_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.api_rate_limits(
  id uuid primary key default uuid_generate_v4(),
  identifier text not null,
  scope text not null,
  created_at timestamptz default now()
);

create index if not exists api_rate_limits_lookup_idx on public.api_rate_limits(identifier, scope, created_at);

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.reservations enable row level security;
alter table public.menu_items enable row level security;
alter table public.takeaway_orders enable row level security;
alter table public.pages enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.settings enable row level security;
alter table public.admin_invites enable row level security;
alter table public.api_rate_limits enable row level security;

do $$
declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies where schemaname='public' loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

create or replace function public.current_admin_role()
returns text
language sql
security definer
set search_path = public
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid()
    and p.is_active = true
    and p.deleted_at is null
    and p.role in ('admin','manager','editor','atencion_cliente')
  limit 1;
$$;

create or replace function public.is_admin_user()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce(public.current_admin_role() in ('admin','manager','editor','atencion_cliente'), false);
$$;

create or replace function public.current_admin_profile()
returns table(id uuid, email text, full_name text, role text, is_active boolean, deleted_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select p.id, p.email, p.full_name, p.role, p.is_active, p.deleted_at
  from public.profiles p
  where p.id = auth.uid()
    and p.is_active = true
    and p.deleted_at is null
    and p.role in ('admin','manager','editor','atencion_cliente')
  limit 1;
$$;

create or replace function public.has_admin_permission(action text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare r text := public.current_admin_role();
begin
  if r = 'admin' then return true; end if;

  if r = 'manager' then
    return action = any(array[
      'dashboard:read',
      'reservations:read','reservations:manage',
      'orders:read','orders:manage',
      'customers:read','customers:manage',
      'reports:read'
    ]);
  end if;

  if r = 'editor' then
    return action = any(array[
      'dashboard:read',
      'products:read','products:manage',
      'content:read','content:manage',
      'reviews:read','reviews:manage'
    ]);
  end if;

  if r = 'atencion_cliente' then
    return action = any(array[
      'dashboard:read',
      'reservations:read','reservations:manage',
      'orders:read','orders:manage',
      'customers:read',
      'messages:read','messages:manage'
    ]);
  end if;

  return false;
end;
$$;

grant execute on function public.current_admin_role() to anon, authenticated;
grant execute on function public.is_admin_user() to anon, authenticated;
grant execute on function public.current_admin_profile() to anon, authenticated;
grant execute on function public.has_admin_permission(text) to anon, authenticated;

create or replace function public.customer_account_exists(p_email text)
returns boolean
language sql
security definer
set search_path = public, auth
as $$
  select exists(
    select 1
    from auth.users u
    join public.customers c on lower(c.email) = lower(u.email)
    left join public.profiles p on p.id = u.id and p.is_active = true and p.deleted_at is null
    where lower(u.email) = lower(trim(p_email))
      and p.id is null
  );
$$;

grant execute on function public.customer_account_exists(text) to anon, authenticated;

create or replace function public.current_customer_profile()
returns table(id uuid, user_id uuid, name text, email text, phone text, total_spent numeric, reservations_count int, orders_count int, messages_count int)
language sql
security definer
set search_path = public, auth
as $$
  select c.id, c.user_id, c.name, c.email, c.phone, c.total_spent, c.reservations_count, c.orders_count, c.messages_count
  from public.customers c
  join auth.users u on u.id = auth.uid()
  where (c.user_id = u.id or lower(c.email) = lower(u.email))
    and coalesce(public.current_admin_role(), '') = ''
  order by case when c.user_id = u.id then 0 else 1 end, c.updated_at desc
  limit 1;
$$;

grant execute on function public.current_customer_profile() to authenticated;

create or replace function public.register_customer_account(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text := lower(trim(payload->>'email'));
  v_name text := nullif(trim(coalesce(payload->>'name','')), '');
  v_phone text := nullif(trim(coalesce(payload->>'phone','')), '');
  v_user_id uuid;
  cid uuid;
begin
  if v_email is null or v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then
    raise exception 'Email de cliente no válido.';
  end if;
  if coalesce(v_name,'') = '' or length(v_name) < 2 then
    raise exception 'El nombre es obligatorio.';
  end if;
  if exists(
    select 1 from public.profiles p
    where lower(p.email) = v_email
      and p.is_active = true
      and p.deleted_at is null
      and p.role in ('admin','manager','editor','atencion_cliente')
  ) then
    raise exception 'Este correo pertenece a un acceso interno de administración. Usa otro email para la zona cliente.';
  end if;
  select id into v_user_id from auth.users where lower(email) = v_email limit 1;
  insert into public.customers(user_id, name, email, phone, origin, business_day)
  values(v_user_id, v_name, v_email, v_phone, 'account', current_date)
  on conflict(email) do update set
    user_id = coalesce(excluded.user_id, public.customers.user_id),
    name = excluded.name,
    phone = coalesce(excluded.phone, public.customers.phone),
    origin = case when public.customers.origin = 'web' then 'account' else public.customers.origin end,
    updated_at = now()
  returning id into cid;
  return jsonb_build_object('ok', true, 'id', cid);
end;
$$;

grant execute on function public.register_customer_account(jsonb) to anon, authenticated;


create policy "public menu items"
on public.menu_items
for select
to anon, authenticated
using (
  (available = true and is_active = true and coalesce(archived,false) = false and deleted_at is null)
  or public.has_admin_permission('products:manage')
);

create policy "public pages"
on public.pages
for select
to anon, authenticated
using (
  (published = true and coalesce(archived,false) = false and deleted_at is null)
  or public.has_admin_permission('content:manage')
);

create policy "public published reviews"
on public.reviews
for select
to anon, authenticated
using (
  (status = 'publicado' and deleted_at is null)
  or public.has_admin_permission('reviews:manage')
);

create policy "customer own read"
on public.customers
for select
to authenticated
using (
  email = (select email from auth.users where id = auth.uid())
  or public.is_admin_user()
);

create policy "customer own reservations"
on public.reservations
for select
to authenticated
using (
  email = (select email from auth.users where id = auth.uid())
  or public.is_admin_user()
);

create policy "customer own orders"
on public.takeaway_orders
for select
to authenticated
using (
  email = (select email from auth.users where id = auth.uid())
  or public.is_admin_user()
);

create policy "customer own messages"
on public.messages
for select
to authenticated
using (
  email = (select email from auth.users where id = auth.uid())
  or public.is_admin_user()
);

create policy "profile own read"
on public.profiles
for select
to authenticated
using (
  id = auth.uid()
  or public.is_admin_user()
);

create policy "admin profiles"
on public.profiles
for all
to authenticated
using (public.has_admin_permission('users:manage'))
with check (public.has_admin_permission('users:manage'));

create policy "admin customers read"
on public.customers
for select
to authenticated
using (public.has_admin_permission('customers:read'));

create policy "admin customers manage"
on public.customers
for insert
to authenticated
with check (public.has_admin_permission('customers:manage'));

create policy "admin customers update"
on public.customers
for update
to authenticated
using (public.has_admin_permission('customers:manage'))
with check (public.has_admin_permission('customers:manage'));

create policy "admin reservations read"
on public.reservations
for select
to authenticated
using (
  public.has_admin_permission('reservations:read')
  or public.has_admin_permission('reservations:manage')
);

create policy "admin reservations manage"
on public.reservations
for all
to authenticated
using (public.has_admin_permission('reservations:manage'))
with check (public.has_admin_permission('reservations:manage'));

create policy "admin orders read"
on public.takeaway_orders
for select
to authenticated
using (
  public.has_admin_permission('orders:read')
  or public.has_admin_permission('orders:manage')
);

create policy "admin orders manage"
on public.takeaway_orders
for all
to authenticated
using (public.has_admin_permission('orders:manage'))
with check (public.has_admin_permission('orders:manage'));

create policy "admin menu read"
on public.menu_items
for select
to authenticated
using (
  public.has_admin_permission('products:read')
  or public.has_admin_permission('products:manage')
);

create policy "admin menu manage"
on public.menu_items
for all
to authenticated
using (public.has_admin_permission('products:manage'))
with check (public.has_admin_permission('products:manage'));

create policy "admin pages read"
on public.pages
for select
to authenticated
using (
  public.has_admin_permission('content:read')
  or public.has_admin_permission('content:manage')
);

create policy "admin pages manage"
on public.pages
for all
to authenticated
using (public.has_admin_permission('content:manage'))
with check (public.has_admin_permission('content:manage'));

create policy "admin messages read"
on public.messages
for select
to authenticated
using (
  public.has_admin_permission('messages:read')
  or public.has_admin_permission('messages:manage')
);

create policy "admin messages manage"
on public.messages
for all
to authenticated
using (public.has_admin_permission('messages:manage'))
with check (public.has_admin_permission('messages:manage'));

create policy "admin reviews read"
on public.reviews
for select
to authenticated
using (
  public.has_admin_permission('reviews:read')
  or public.has_admin_permission('reviews:manage')
);

create policy "admin reviews manage"
on public.reviews
for all
to authenticated
using (public.has_admin_permission('reviews:manage'))
with check (public.has_admin_permission('reviews:manage'));

create policy "public business settings"
on public.settings
for select
to anon, authenticated
using (id in ('business','configuration'));

create policy "admin settings"
on public.settings
for all
to authenticated
using (public.has_admin_permission('settings:manage'))
with check (public.has_admin_permission('settings:manage'));

create policy "admin invites"
on public.admin_invites
for all
to authenticated
using (public.has_admin_permission('users:manage'))
with check (public.has_admin_permission('users:manage'));

create or replace function public.check_public_rate_limit(
  p_identifier text,
  p_scope text,
  p_limit int default 5,
  p_window_minutes int default 15
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare recent_count int;
begin
  p_identifier := lower(trim(coalesce(p_identifier,'')));
  p_scope := lower(trim(coalesce(p_scope,'')));

  if p_identifier = '' or p_scope = '' then
    raise exception 'Identificador de seguridad inválido.';
  end if;

  delete from public.api_rate_limits
  where created_at < now() - interval '1 day';

  select count(*)
  into recent_count
  from public.api_rate_limits
  where identifier = p_identifier
    and scope = p_scope
    and created_at > now() - make_interval(mins => greatest(p_window_minutes,1));

  if recent_count >= greatest(p_limit,1) then
    raise exception 'Has enviado demasiadas solicitudes. Inténtalo de nuevo más tarde.';
  end if;

  insert into public.api_rate_limits(identifier, scope)
  values(p_identifier, p_scope);

  return true;
end;
$$;

grant execute on function public.check_public_rate_limit(text,text,int,int) to anon, authenticated;

create or replace function public.increment_customer_counters(
  customer_email text,
  customer_name text,
  customer_phone text,
  spent numeric default 0,
  reservations_delta int default 0,
  orders_delta int default 0
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  cid uuid;
  v_user_id uuid := auth.uid();
begin
  customer_email := lower(nullif(trim(customer_email), ''));
  customer_name := nullif(trim(customer_name), '');
  customer_phone := nullif(trim(customer_phone), '');

  if customer_email is null then
    insert into public.customers(user_id,name,email,phone,origin,total_spent,reservations_count,orders_count,business_day)
    values(v_user_id, coalesce(customer_name,'Cliente Rosendo'), null, customer_phone, 'web', coalesce(spent,0), coalesce(reservations_delta,0), coalesce(orders_delta,0), current_date)
    returning id into cid;

    return cid;
  end if;

  if v_user_id is null then
    select id into v_user_id from auth.users where lower(email) = customer_email limit 1;
  end if;

  insert into public.customers(user_id,name,email,phone,origin,total_spent,reservations_count,orders_count,business_day)
  values(v_user_id, coalesce(customer_name, customer_email), customer_email, customer_phone, 'web', coalesce(spent,0), coalesce(reservations_delta,0), coalesce(orders_delta,0), current_date)
  on conflict(email) do update set
    user_id = coalesce(public.customers.user_id, excluded.user_id),
    name = coalesce(excluded.name, public.customers.name),
    phone = coalesce(excluded.phone, public.customers.phone),
    total_spent = coalesce(public.customers.total_spent,0) + coalesce(spent,0),
    reservations_count = coalesce(public.customers.reservations_count,0) + coalesce(reservations_delta,0),
    orders_count = coalesce(public.customers.orders_count,0) + coalesce(orders_delta,0),
    updated_at = now()
  returning id into cid;

  return cid;
end;
$$;

grant execute on function public.increment_customer_counters(text,text,text,numeric,int,int) to anon, authenticated;

create or replace function public.create_public_reservation(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cfg jsonb;
  cid uuid;
  rid uuid;
  code text := replace(gen_random_uuid()::text, '-', '');
  v_name text := trim(payload->>'name');
  v_email text := lower(trim(payload->>'email'));
  v_phone text := trim(payload->>'phone');
  v_date date;
  v_time time;
  v_guests int := coalesce((payload->>'guests')::int,0);
begin
  select value into cfg from public.settings where id='configuration';
  cfg := coalesce(cfg, '{}'::jsonb);

  if coalesce(payload->>'website','') <> '' then raise exception 'Solicitud no válida.'; end if;

  perform public.check_public_rate_limit(
    coalesce(payload->>'rate_key', v_email || ':' || v_phone),
    'reservation',
    3,
    30
  );

  if coalesce((cfg->>'reservations_enabled')::boolean, true) = false then
    raise exception 'Las reservas están desactivadas temporalmente.';
  end if;

  if v_name is null or length(v_name) < 2 then raise exception 'El nombre es obligatorio.'; end if;
  if v_email is null or v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Email no válido.'; end if;
  if v_phone !~ '^[0-9 +()\-]{7,20}$' then raise exception 'Teléfono no válido.'; end if;

  begin v_date := (payload->>'date')::date; exception when others then raise exception 'Fecha no válida.'; end;
  begin v_time := (payload->>'time')::time; exception when others then raise exception 'Hora no válida.'; end;

  if v_date < current_date or (v_date = current_date and v_time <= current_time) then
    raise exception 'La fecha y hora deben ser futuras.';
  end if;

  if v_guests < 1 then raise exception 'Indica el número de personas.'; end if;

  if v_guests > coalesce((cfg->>'max_guests')::int, 8) then
    raise exception 'El máximo permitido es de % personas.', coalesce((cfg->>'max_guests')::int, 8);
  end if;

  if v_time < time '08:00' or v_time > time '22:30' then
    raise exception 'Horario de reserva no válido.';
  end if;

  cid := public.increment_customer_counters(v_email, v_name, v_phone, 0, 1, 0);

  insert into public.reservations(customer_id, tracking_code, name, email, phone, date, time, guests, notes, status, source, business_day)
  values(cid, code, v_name, v_email, v_phone, v_date, v_time, v_guests, left(trim(coalesce(payload->>'notes','')),500), 'pendiente', 'web', current_date)
  returning id into rid;

  return jsonb_build_object('id', rid, 'tracking_code', code);
end;
$$;

grant execute on function public.create_public_reservation(jsonb) to anon, authenticated;

create or replace function public.create_public_takeaway_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cfg jsonb;
  cid uuid;
  oid uuid;
  code text := replace(gen_random_uuid()::text, '-', '');
  v_name text := trim(payload->>'name');
  v_email text := lower(nullif(trim(payload->>'email'),''));
  v_phone text := trim(payload->>'phone');
  v_pickup timestamptz;
  pickup_minutes int;
  product jsonb;
  row_item record;
  qty int;
  items jsonb := '[]'::jsonb;
  total_amount numeric := 0;
begin
  select value into cfg from public.settings where id='configuration';
  cfg := coalesce(cfg, '{}'::jsonb);

  if coalesce(payload->>'website','') <> '' then raise exception 'Solicitud no válida.'; end if;

  perform public.check_public_rate_limit(
    coalesce(payload->>'rate_key', coalesce(v_email,'') || ':' || v_phone),
    'takeaway',
    5,
    30
  );

  if coalesce((cfg->>'takeaway_enabled')::boolean, true) = false then
    raise exception 'El Take Away está desactivado temporalmente.';
  end if;

  pickup_minutes := coalesce((cfg->>'pickup_minutes')::int, 20);

  if v_name is null or length(v_name) < 2 then raise exception 'El nombre es obligatorio.'; end if;
  if v_phone !~ '^[0-9 +()\-]{7,20}$' then raise exception 'Teléfono no válido.'; end if;
  if v_email is not null and v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Email no válido.'; end if;

  if jsonb_typeof(payload->'products') <> 'array' or jsonb_array_length(payload->'products') = 0 then
    raise exception 'Añade al menos un producto.';
  end if;

  begin v_pickup := (payload->>'pickup_time')::timestamptz; exception when others then raise exception 'Hora de recogida no válida.'; end;

  if v_pickup < now() + make_interval(mins => pickup_minutes) then
    raise exception 'La recogida debe tener al menos % minutos de margen.', pickup_minutes;
  end if;

  for product in select * from jsonb_array_elements(payload->'products') loop
    qty := coalesce((product->>'qty')::int, 0);

    if qty < 1 or qty > 20 then
      raise exception 'Cantidad no válida.';
    end if;

    select *
    into row_item
    from public.menu_items
    where slug = product->>'slug'
      and available = true
      and is_active = true
      and coalesce(archived,false) = false
      and deleted_at is null
      and type in ('takeaway','dine_in_takeaway')
    for update;

    if row_item.id is null then
      raise exception 'Producto no disponible: %', product->>'slug';
    end if;

    if row_item.stock is not null and row_item.stock < qty then
      raise exception 'No hay stock suficiente de %.', row_item.name;
    end if;

    update public.menu_items
    set stock = stock - qty,
        updated_at = now()
    where id = row_item.id;

    total_amount := total_amount + (row_item.price * qty);

    items := items || jsonb_build_array(
      jsonb_build_object(
        'id', row_item.id,
        'slug', row_item.slug,
        'name', row_item.name,
        'qty', qty,
        'unit_price', row_item.price,
        'subtotal', row_item.price * qty
      )
    );
  end loop;

  cid := public.increment_customer_counters(coalesce(v_email, ''), v_name, v_phone, total_amount, 0, 1);

  insert into public.takeaway_orders(customer_id, tracking_code, customer_name, email, phone, products, total, status, pickup_time, payment_method, payment_status, notes, business_day)
  values(cid, code, v_name, v_email, v_phone, items, total_amount, 'pendiente', v_pickup, 'local', 'pending', left(trim(coalesce(payload->>'notes','')),500), current_date)
  returning id into oid;

  return jsonb_build_object('id', oid, 'tracking_code', code, 'total', total_amount);
end;
$$;

grant execute on function public.create_public_takeaway_order(jsonb) to anon, authenticated;

create or replace function public.create_public_message(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cid uuid;
  mid uuid;
  code text := replace(gen_random_uuid()::text, '-', '');
  v_name text := trim(payload->>'name');
  v_email text := lower(trim(payload->>'email'));
  v_phone text := nullif(trim(payload->>'phone'), '');
  v_subject text := left(trim(coalesce(payload->>'subject','')),150);
  v_message text := left(trim(coalesce(payload->>'message','')),2000);
begin
  if coalesce(payload->>'website','') <> '' then raise exception 'Solicitud no válida.'; end if;

  perform public.check_public_rate_limit(
    coalesce(payload->>'rate_key', v_email || ':' || coalesce(v_phone,'')),
    'message',
    3,
    30
  );

  if v_name is null or length(v_name) < 2 then raise exception 'El nombre es obligatorio.'; end if;
  if v_email is null or v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Email no válido.'; end if;
  if length(v_message) < 5 then raise exception 'El mensaje es demasiado corto.'; end if;
  if v_phone is not null and v_phone !~ '^[0-9 +()\-]{7,20}$' then raise exception 'Teléfono no válido.'; end if;

  cid := public.increment_customer_counters(v_email, v_name, coalesce(v_phone,''), 0, 0, 0);

  update public.customers
  set messages_count = coalesce(messages_count,0) + 1,
      updated_at = now()
  where id = cid;

  insert into public.messages(customer_id, tracking_code, name, email, phone, subject, message, status, business_day)
  values(cid, code, v_name, v_email, v_phone, v_subject, v_message, 'recibido', current_date)
  returning id into mid;

  return jsonb_build_object('id', mid, 'tracking_code', code);
end;
$$;

grant execute on function public.create_public_message(jsonb) to anon, authenticated;

create or replace function public.create_public_review(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  rid uuid;
  cid uuid;
  v_name text := left(trim(coalesce(payload->>'name','')),80);
  v_email text := lower(nullif(trim(payload->>'email'), ''));
  v_content text := left(trim(coalesce(payload->>'content','')),800);
  v_rating int := coalesce((payload->>'rating')::int,0);
begin
  if coalesce(payload->>'website','') <> '' then raise exception 'Solicitud no válida.'; end if;

  perform public.check_public_rate_limit(
    coalesce(payload->>'rate_key', coalesce(v_email, v_name)),
    'review',
    3,
    60
  );

  if length(v_name) < 2 then raise exception 'Nombre no válido.'; end if;
  if v_email is not null and v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Email no válido.'; end if;
  if v_rating < 1 or v_rating > 5 then raise exception 'Valoración no válida.'; end if;
  if length(v_content) < 5 then raise exception 'La opinión debe tener entre 5 y 800 caracteres.'; end if;

  if v_email is not null then
    cid := public.increment_customer_counters(v_email, v_name, null, 0, 0, 0);
  end if;

  insert into public.reviews(customer_id, customer_name, email, rating, content, source, status, highlighted, business_day)
  values(cid, v_name, v_email, v_rating, v_content, 'web', 'publicado', false, current_date)
  returning id into rid;

  return jsonb_build_object('ok', true, 'id', rid);
end;
$$;

grant execute on function public.create_public_review(jsonb) to anon, authenticated;

create or replace function public.get_reservation_tracking(reservation_id uuid, code text)
returns setof public.reservations
language sql
security definer
set search_path = public
as $$
  select *
  from public.reservations
  where id = reservation_id
    and tracking_code = code
    and deleted_at is null
    and coalesce(archived,false) = false
  limit 1;
$$;

create or replace function public.get_takeaway_tracking(order_id uuid, code text)
returns setof public.takeaway_orders
language sql
security definer
set search_path = public
as $$
  select *
  from public.takeaway_orders
  where id = order_id
    and tracking_code = code
    and deleted_at is null
    and coalesce(archived,false) = false
  limit 1;
$$;

create or replace function public.get_message_tracking(message_id uuid, code text)
returns setof public.messages
language sql
security definer
set search_path = public
as $$
  select *
  from public.messages
  where id = message_id
    and tracking_code = code
  limit 1;
$$;

grant execute on function public.get_reservation_tracking(uuid,text) to anon, authenticated;
grant execute on function public.get_takeaway_tracking(uuid,text) to anon, authenticated;
grant execute on function public.get_message_tracking(uuid,text) to anon, authenticated;

create or replace function public.admin_list_rows(
  p_table text,
  p_limit int default 100,
  p_filters jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  permission text;
  where_sql text := ' where true ';
  q text;
  rows jsonb;
  status_value text := nullif(trim(coalesce(p_filters->>'status', p_filters->>'estado', '')), '');
  search_value text := nullif(trim(coalesce(p_filters->>'q', p_filters->>'cliente', '')), '');
  requested_day text := nullif(trim(coalesce(p_filters->>'day', p_filters->>'fecha', '')), '');
  history_value text := nullif(trim(coalesce(p_filters->>'historial', '')), '');
  pattern text;
begin
  p_limit := least(greatest(coalesce(p_limit, 100), 1), 500);

  permission := case p_table
    when 'reservations' then 'reservations:read'
    when 'takeaway_orders' then 'orders:read'
    when 'customers' then 'customers:read'
    when 'menu_items' then 'products:read'
    when 'pages' then 'content:read'
    when 'messages' then 'messages:read'
    when 'reviews' then 'reviews:read'
    when 'profiles' then 'users:read'
    when 'settings' then 'settings:read'
    when 'admin_invites' then 'users:read'
    else null
  end;

  if permission is null then raise exception 'Tabla no permitida en panel admin.'; end if;
  if not public.has_admin_permission(permission) then raise exception 'Sin permisos para leer %.', p_table; end if;

  if p_table in ('menu_items','reservations','takeaway_orders','pages','profiles','reviews') then
    where_sql := where_sql || ' and deleted_at is null ';
  end if;

  if p_table in ('menu_items','reservations','takeaway_orders','pages') then
    where_sql := where_sql || ' and coalesce(archived,false) = false ';
  end if;

  if p_table in ('reservations','takeaway_orders','messages','reviews') then
    if requested_day is not null then
      where_sql := where_sql || format(' and business_day = %L::date ', requested_day);
    elsif history_value = '15' then
      where_sql := where_sql || ' and business_day >= current_date - 14 ';
    else
      where_sql := where_sql || ' and business_day = current_date ';
    end if;
  end if;

  if status_value is not null and p_table in ('reservations','takeaway_orders','messages','reviews') then
    if p_table = 'takeaway_orders' and status_value = 'entregado' then
      where_sql := where_sql || ' and status::text in (''entregado'',''completado'') ';
    else
      where_sql := where_sql || format(' and status = %L ', status_value);
    end if;
  end if;

  if status_value is not null and p_table = 'menu_items' then
    if status_value = 'visible' then
      where_sql := where_sql || ' and available = true and is_active = true ';
    elsif status_value = 'oculto' then
      where_sql := where_sql || ' and (available = false or is_active = false) ';
    elsif status_value in ('dine_in','takeaway','dine_in_takeaway') then
      where_sql := where_sql || format(' and type = %L ', status_value);
    elsif status_value = 'stock_bajo' then
      where_sql := where_sql || ' and coalesce(stock,0) <= 5 ';
    end if;
  end if;

  if search_value is not null then
    pattern := '%' || replace(search_value, '%', '') || '%';

    if p_table = 'reservations' then
      where_sql := where_sql || format(' and (name ilike %L or email ilike %L or phone ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'takeaway_orders' then
      where_sql := where_sql || format(' and (customer_name ilike %L or coalesce(email,'''') ilike %L or phone ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'customers' then
      where_sql := where_sql || format(' and (name ilike %L or coalesce(email,'''') ilike %L or coalesce(phone,'''') ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'messages' then
      where_sql := where_sql || format(' and (name ilike %L or email ilike %L or coalesce(subject,'''') ilike %L or message ilike %L) ', pattern, pattern, pattern, pattern);
    elsif p_table = 'reviews' then
      where_sql := where_sql || format(' and (customer_name ilike %L or coalesce(content,'''') ilike %L) ', pattern, pattern);
    elsif p_table = 'menu_items' then
      where_sql := where_sql || format(' and (name ilike %L or slug ilike %L or coalesce(section,'''') ilike %L or coalesce(description,'''') ilike %L) ', pattern, pattern, pattern, pattern);
    elsif p_table = 'pages' then
      where_sql := where_sql || format(' and (title ilike %L or slug ilike %L) ', pattern, pattern);
    elsif p_table = 'profiles' then
      where_sql := where_sql || format(' and (coalesce(full_name,'''') ilike %L or email ilike %L or role ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'admin_invites' then
      where_sql := where_sql || format(' and (email ilike %L or role ilike %L or status ilike %L) ', pattern, pattern, pattern);
    end if;
  end if;

  q := format(
    'select coalesce(jsonb_agg(to_jsonb(t) order by %s desc), ''[]''::jsonb) from (select * from public.%I %s order by %s desc limit %s) t',
    case when p_table = 'reservations' then 't.date' else 't.created_at' end,
    p_table,
    where_sql,
    case when p_table = 'reservations' then 'date' else 'created_at' end,
    p_limit
  );

  execute q into rows;
  return coalesce(rows, '[]'::jsonb);
end;
$$;

grant execute on function public.admin_list_rows(text,int,jsonb) to authenticated;

create or replace function public.get_daily_admin_summary(days_back int default 15)
returns table(day date, reservations int, orders int, messages int, reviews int, sales numeric)
language sql
security definer
set search_path = public
as $$
  with days as (
    select generate_series(current_date - (least(greatest(days_back,1),30)-1), current_date, interval '1 day')::date as day
  ),
  r as (
    select business_day as day, count(*)::int as c
    from public.reservations
    where deleted_at is null and coalesce(archived,false)=false
      and business_day >= current_date - (least(greatest(days_back,1),30)-1)
    group by business_day
  ),
  o as (
    select business_day as day, count(*)::int as c, coalesce(sum(total),0)::numeric as sales
    from public.takeaway_orders
    where deleted_at is null and coalesce(archived,false)=false
      and business_day >= current_date - (least(greatest(days_back,1),30)-1)
    group by business_day
  ),
  m as (
    select business_day as day, count(*)::int as c
    from public.messages
    where business_day >= current_date - (least(greatest(days_back,1),30)-1)
    group by business_day
  ),
  rv as (
    select business_day as day, count(*)::int as c
    from public.reviews
    where deleted_at is null
      and business_day >= current_date - (least(greatest(days_back,1),30)-1)
    group by business_day
  )
  select d.day, coalesce(r.c,0), coalesce(o.c,0), coalesce(m.c,0), coalesce(rv.c,0), coalesce(o.sales,0)
  from days d
  left join r on r.day=d.day
  left join o on o.day=d.day
  left join m on m.day=d.day
  left join rv on rv.day=d.day
  order by d.day desc;
$$;

grant execute on function public.get_daily_admin_summary(int) to authenticated;

create or replace function public.get_today_admin_totals()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'reservations', (select count(*) from public.reservations where business_day=current_date and deleted_at is null and coalesce(archived,false)=false),
    'orders', (select count(*) from public.takeaway_orders where business_day=current_date and deleted_at is null and coalesce(archived,false)=false),
    'messages', (select count(*) from public.messages where business_day=current_date),
    'reviews', (select count(*) from public.reviews where business_day=current_date and deleted_at is null),
    'sales', (select coalesce(sum(total),0) from public.takeaway_orders where business_day=current_date and deleted_at is null and coalesce(archived,false)=false)
  );
$$;

grant execute on function public.get_today_admin_totals() to authenticated;

create or replace function public.admin_change_order_status(
  order_id uuid,
  new_status public.order_status,
  reason text default null,
  new_payment_status public.payment_status default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.takeaway_orders%rowtype;
  item jsonb;
  current_status text;
begin
  if not public.has_admin_permission('orders:manage') then
    raise exception 'No tienes permiso para gestionar pedidos.';
  end if;

  select * into o
  from public.takeaway_orders
  where id = order_id and deleted_at is null
  for update;

  if o.id is null then raise exception 'Pedido no encontrado.'; end if;

  current_status := o.status::text;

  if current_status = new_status::text then
    update public.takeaway_orders
    set admin_reason = nullif(left(coalesce(reason,''),500),''),
        payment_status = coalesce(new_payment_status, payment_status),
        updated_at = now()
    where id = order_id;

    return jsonb_build_object('ok', true, 'status', new_status);
  end if;

  -- El panel permite corregir estados manualmente. Si se cancela, se restaura stock una sola vez.
  if new_status = 'cancelado' and coalesce(o.stock_restored,false) = false then
    for item in select * from jsonb_array_elements(o.products) loop
      update public.menu_items
      set stock = coalesce(stock,0) + coalesce((item->>'qty')::int,0),
          updated_at = now()
      where id = (item->>'id')::uuid;
    end loop;

    update public.takeaway_orders
    set stock_restored = true
    where id = order_id;
  end if;

  update public.takeaway_orders
  set status = new_status,
      admin_reason = nullif(left(coalesce(reason,''),500),''),
      payment_status = coalesce(new_payment_status, payment_status),
      updated_at = now()
  where id = order_id;

  return jsonb_build_object('ok', true, 'status', new_status);
end;
$$;

grant execute on function public.admin_change_order_status(uuid, public.order_status, text, public.payment_status) to authenticated;

create or replace function public.admin_change_reservation_status(
  reservation_id uuid,
  new_status public.reservation_status,
  reason text default null,
  new_table text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.reservations%rowtype;
  current_status text;
begin
  if not public.has_admin_permission('reservations:manage') then
    raise exception 'No tienes permiso para gestionar reservas.';
  end if;

  select * into r
  from public.reservations
  where id = reservation_id and deleted_at is null
  for update;

  if r.id is null then raise exception 'Reserva no encontrada.'; end if;

  current_status := r.status::text;

  if current_status = new_status::text then
    update public.reservations
    set table_name = nullif(left(coalesce(new_table,''),80),''),
        admin_reason = nullif(left(coalesce(reason,''),500),''),
        updated_at = now()
    where id = reservation_id;

    return jsonb_build_object('ok', true, 'status', new_status);
  end if;

  -- El panel permite corregir estados manualmente para reflejar la realidad del local.
  update public.reservations
  set status = new_status,
      table_name = nullif(left(coalesce(new_table,''),80),''),
      admin_reason = nullif(left(coalesce(reason,''),500),''),
      updated_at = now()
  where id = reservation_id;

  return jsonb_build_object('ok', true, 'status', new_status);
end;
$$;

grant execute on function public.admin_change_reservation_status(uuid, public.reservation_status, text, text) to authenticated;

create or replace function public.accept_admin_invite(invite_token text, invited_full_name text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  current_user_id uuid := auth.uid();
  current_email text;
  inv record;
begin
  if current_user_id is null then
    raise exception 'Debes iniciar sesión para aceptar la invitación';
  end if;

  select email into current_email
  from auth.users
  where id = current_user_id;

  select *
  into inv
  from public.admin_invites
  where token = invite_token
    and status = 'pendiente'
    and (expires_at is null or expires_at > now())
  limit 1;

  if inv.id is null then raise exception 'Invitación no válida o caducada'; end if;
  if lower(inv.email) <> lower(current_email) then raise exception 'El email no coincide con la invitación'; end if;

  insert into public.profiles (id, email, full_name, role, is_active)
  values (current_user_id, current_email, coalesce(nullif(invited_full_name,''), current_email), inv.role, true)
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    role = excluded.role,
    is_active = true,
    deleted_at = null,
    updated_at = now();

  update public.admin_invites
  set status = 'aceptada',
      accepted_at = now()
  where id = inv.id;

  return jsonb_build_object('ok', true, 'role', inv.role);
end;
$$;

grant execute on function public.accept_admin_invite(text,text) to authenticated;

-- Permite convertir en usuario del panel a una cuenta creada manualmente en Supabase Auth.
-- Uso desde SQL Editor:
-- select public.promote_auth_user_to_admin('correo@dominio.com','Nombre Apellido','admin');
create or replace function public.promote_auth_user_to_admin(p_email text, p_full_name text, p_role text default 'admin')
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  target_user record;
  caller_role text := public.current_admin_role();
  safe_role text := coalesce(nullif(trim(p_role), ''), 'admin');
begin
  if safe_role not in ('admin','manager','editor','atencion_cliente') then
    raise exception 'Rol no válido. Usa admin, manager, editor o atencion_cliente';
  end if;

  -- En el SQL Editor de Supabase auth.uid() es null y se permite la operación.
  -- Desde la aplicación solo un admin principal puede promocionar usuarios.
  if auth.uid() is not null and caller_role <> 'admin' then
    raise exception 'Solo un admin puede crear accesos internos';
  end if;

  select id, email
  into target_user
  from auth.users
  where lower(email) = lower(trim(p_email))
  limit 1;

  if target_user.id is null then
    raise exception 'No existe ningún usuario en Supabase Auth con ese email';
  end if;

  insert into public.profiles (id, email, full_name, role, is_active, deleted_at)
  values (target_user.id, target_user.email, coalesce(nullif(trim(p_full_name), ''), target_user.email), safe_role, true, null)
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    role = excluded.role,
    is_active = true,
    deleted_at = null,
    updated_at = now();

  return jsonb_build_object('ok', true, 'email', target_user.email, 'role', safe_role);
end;
$$;

grant execute on function public.promote_auth_user_to_admin(text,text,text) to authenticated;


-- Admin principal inicial
do $$
declare admin_id uuid := '00000000-0000-0000-0000-000000001891';
begin
  if not exists (select 1 from auth.users where email='admin@rosendo.es') then
    insert into auth.users (
      id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
      created_at,updated_at,raw_app_meta_data,raw_user_meta_data,is_super_admin,
      confirmation_token,recovery_token,email_change_token_new,email_change
    )
    values (
      admin_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'admin@rosendo.es',
      crypt('RosendoAdmin1891!',gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Admin Rosendo"}'::jsonb,
      false,
      '',
      '',
      '',
      ''
    );

    insert into auth.identities (
      id,user_id,identity_data,provider,provider_id,last_sign_in_at,created_at,updated_at
    )
    values (
      admin_id,
      admin_id,
      jsonb_build_object('sub',admin_id::text,'email','admin@rosendo.es','email_verified',true),
      'email',
      'admin@rosendo.es',
      now(),
      now(),
      now()
    );
  end if;

  insert into public.profiles (id,email,full_name,role,is_active)
  values (admin_id,'admin@rosendo.es','Admin Rosendo','admin',true)
  on conflict (id) do update set
    email=excluded.email,
    full_name=excluded.full_name,
    role=excluded.role,
    is_active=true,
    deleted_at=null;
end $$;

insert into public.menu_items (name,slug,section,description,price,image_url,tags,available,is_active,featured,type,stock,ingredients,allergens)
values
('Tostada de aguacate','tostada-aguacate','Desayunos','Aguacate, huevo poché, semillas y pan artesanal.',4.90,'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=1200&auto=format&fit=crop',array['bestseller','artesanal'],true,true,true,'dine_in_takeaway',50,array['pan artesanal','aguacate','huevo'],array['gluten','huevo']),
('Rosendo Brunch','rosendo-brunch','Brunch','Huevos revueltos, bacon crujiente, aguacate, tomate asado, pan y mantequilla.',12.90,'https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=1200&auto=format&fit=crop',array['especialidad'],true,true,true,'dine_in',30,array['huevo','bacon','aguacate','pan'],array['gluten','huevo']),
('Pancakes Rosendo','pancakes-rosendo','Brunch','Pancakes caseros con fruta de temporada, crema de pistacho y miel.',11.50,'https://images.unsplash.com/photo-1528207776546-365bb710ee93?q=80&w=1200&auto=format&fit=crop',array['bestseller'],true,true,true,'dine_in_takeaway',40,array['harina','huevo','fruta','pistacho'],array['gluten','huevo','frutos secos']),
('Croissant artesanal','croissant-artesanal','Dulces','Croissant de mantequilla horneado cada mañana.',2.60,'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=1200&auto=format&fit=crop',array['artesanal'],true,true,false,'dine_in_takeaway',80,array['harina','mantequilla'],array['gluten','lácteos']),
('Tarta de queso','tarta-queso','Dulces','Cremosa, horneada y acabada con frutos rojos.',4.50,'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=1200&auto=format&fit=crop',array['bestseller'],true,true,true,'dine_in_takeaway',25,array['queso crema','huevo','frutos rojos'],array['lácteos','huevo']),
('Bowl Healthy','bowl-healthy','Desayunos','Yogur, granola casera, fruta de temporada y miel.',6.90,'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?q=80&w=1200&auto=format&fit=crop',array['healthy'],true,true,false,'dine_in_takeaway',35,array['yogur','granola','fruta','miel'],array['lácteos']),
('Café latte','cafe-latte','Bebidas','Café de especialidad con leche cremosa.',2.60,'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=1200&auto=format&fit=crop',array['take away'],true,true,false,'dine_in_takeaway',120,array['café','leche'],array['lácteos'])
on conflict (slug) do update set
  name=excluded.name,
  section=excluded.section,
  description=excluded.description,
  price=excluded.price,
  image_url=excluded.image_url,
  tags=excluded.tags,
  available=excluded.available,
  is_active=excluded.is_active,
  featured=excluded.featured,
  type=excluded.type,
  stock=excluded.stock,
  ingredients=excluded.ingredients,
  allergens=excluded.allergens,
  deleted_at=null,
  archived=false;

insert into public.pages (slug,title,content,image_url,seo_title,seo_description,published)
values
('/','Inicio','{"headline":"Mucho más que un brunch","body":"Desde 1891, pasteleros de tradición.","cta":"Ver carta"}'::jsonb,null,'Rosendo Brunch & Take Away','Brunch premium y tradición desde 1891.',true),
('/nosotros','Nosotros','{"headline":"Más de 130 años endulzando momentos","body":"Tradición pastelera y brunch moderno en Bouzas.","cta":"Conoce nuestra carta"}'::jsonb,null,'Nosotros | Rosendo','Historia y filosofía artesanal de Rosendo.',true),
('/carta','Carta','{"headline":"Nuestra Carta","body":"Propuestas dulces y saladas elaboradas cada día.","cta":"Pedir Take Away"}'::jsonb,null,'Carta | Rosendo','Carta Rosendo editable desde admin.',true),
('/take-away','Take Away','{"headline":"Disfruta Rosendo donde quieras","body":"Pide online y recoge en local.","cta":"Haz tu pedido"}'::jsonb,null,'Take Away | Rosendo','Pedido online con recogida en local.',true),
('/reservas','Reservas','{"headline":"Tu mesa te espera en Rosendo","body":"Reserva tu mesa y sigue el estado online.","cta":"Reservar"}'::jsonb,null,'Reservas | Rosendo','Reserva online Rosendo.',true),
('/contacto','Contacto','{"headline":"Hablemos, estamos para ayudarte","body":"Contacta con Rosendo.","cta":"Enviar mensaje"}'::jsonb,null,'Contacto | Rosendo','Contacto Rosendo.',true)
on conflict (slug) do update set
  title=excluded.title,
  content=excluded.content,
  image_url=excluded.image_url,
  seo_title=excluded.seo_title,
  seo_description=excluded.seo_description,
  published=excluded.published,
  deleted_at=null,
  archived=false;

insert into public.settings (id,value)
values
('business','{"business_name":"Rosendo Brunch & Take Away","email":"hola@rosendobrunch.com","phone":"986 23 60 72","address":"Alameda Suárez Llanos, 2, Bouzas, Vigo","hours":"Lunes a Domingo · 9:00 - 20:00","instagram":"https://instagram.com/rosendo_brunch","facebook":"https://facebook.com/"}'::jsonb),
('configuration','{"reservations_enabled":true,"takeaway_enabled":true,"reservations_pause_reason":"","takeaway_pause_reason":"","max_guests":8,"pickup_minutes":20,"site_notice":""}'::jsonb)
on conflict (id) do update set
  value=excluded.value,
  updated_at=now();

insert into public.reviews (customer_name,rating,content,source,status,highlighted)
values
('Ana García',5,'Brunch espectacular, producto de calidad y atención de 10. Volveremos seguro.','web','publicado',true),
('Manuel López',4,'Muy buena comida y presentación. El lugar es acogedor y el servicio rápido.','web','publicado',false),
('Lucía Fernández',5,'Me encanta el café y los bowls saludables. Mi sitio favorito para desayunar.','web','publicado',false)
on conflict do nothing;-- BLOQUE FINAL DE COMPATIBILIDAD Y FUNCIONES OPERATIVAS
-- Mantiene nombres internos heredados para que el código existente funcione sin parches adicionales.
-- No borra datos: añade/actualiza funciones, estados y configuración.

-- Estado correcto para pedidos entregados. No se elimina 'completado' por compatibilidad con datos antiguos.
DO $$ BEGIN ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'entregado'; EXCEPTION WHEN duplicate_object THEN null; END $$;

insert into public.settings(id, value)
values ('configuration', '{"reservations_enabled":true,"takeaway_enabled":true,"reservations_pause_reason":"","takeaway_pause_reason":"","max_guests":8,"pickup_minutes":20,"site_notice":""}'::jsonb)
on conflict (id) do update set value = public.settings.value || excluded.value, updated_at = now();

create or replace function public.customer_for_current_user_v27()
returns table(id uuid, user_id uuid, name text, email text, phone text)
language sql
security definer
set search_path = public, auth
as $$
  select c.id, c.user_id, c.name, c.email, c.phone
  from public.customers c
  join auth.users u on u.id = auth.uid()
  where public.current_admin_role() is null
    and (
      c.user_id = u.id
      or lower(coalesce(c.email,'')) = lower(coalesce(u.email,''))
    )
  order by case when c.user_id = u.id then 0 else 1 end, c.updated_at desc
  limit 1;
$$;

grant execute on function public.customer_for_current_user_v27() to authenticated;

create or replace function public.get_current_customer_activity_v27()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  u record;
  c record;
  v_email text;
  v_customer_id uuid;
  result jsonb;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión como cliente.';
  end if;

  if public.current_admin_role() is not null then
    raise exception 'El panel cliente no está disponible para cuentas internas de administración.';
  end if;

  select id, email into u from auth.users where id = auth.uid();
  v_email := lower(coalesce(u.email,''));

  select * into c
  from public.customer_for_current_user_v27()
  limit 1;

  if c.id is null then
    insert into public.customers(user_id, name, email, origin, business_day)
    values(auth.uid(), coalesce(v_email,'Cliente Rosendo'), v_email, 'account', current_date)
    on conflict(email) do update set user_id = coalesce(public.customers.user_id, excluded.user_id), updated_at = now()
    returning * into c;
  elsif c.user_id is null then
    update public.customers set user_id = auth.uid(), updated_at = now() where id = c.id returning * into c;
  end if;

  v_customer_id := c.id;

  select jsonb_build_object(
    'customer', to_jsonb(c),
    'reservations', coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc)
      from public.reservations r
      where r.deleted_at is null and coalesce(r.archived,false)=false
        and (r.customer_id = v_customer_id or lower(r.email)=v_email)), '[]'::jsonb),
    'orders', coalesce((select jsonb_agg(to_jsonb(o) order by o.created_at desc)
      from public.takeaway_orders o
      where o.deleted_at is null and coalesce(o.archived,false)=false
        and (o.customer_id = v_customer_id or lower(coalesce(o.email,''))=v_email)), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(to_jsonb(m) order by m.created_at desc)
      from public.messages m
      where (m.customer_id = v_customer_id or lower(m.email)=v_email)), '[]'::jsonb),
    'reviews', coalesce((select jsonb_agg(to_jsonb(rv) order by rv.created_at desc)
      from public.reviews rv
      where rv.deleted_at is null and (rv.customer_id = v_customer_id or lower(coalesce(rv.email,''))=v_email)), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

grant execute on function public.get_current_customer_activity_v27() to authenticated;

create or replace function public.create_public_review(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  rid uuid;
  cid uuid;
  v_user_email text;
  v_name text := left(trim(coalesce(payload->>'name','')),80);
  v_email text := lower(nullif(trim(payload->>'email'), ''));
  v_content text := left(trim(coalesce(payload->>'content','')),800);
  v_rating int := coalesce((payload->>'rating')::int,0);
begin
  if coalesce(payload->>'website','') <> '' then raise exception 'Solicitud no válida.'; end if;
  select lower(email) into v_user_email from auth.users where id = auth.uid();
  v_email := coalesce(v_user_email, v_email);

  perform public.check_public_rate_limit(coalesce(payload->>'rate_key', coalesce(v_email, v_name)), 'review', 3, 60);

  if length(v_name) < 2 then raise exception 'Nombre no válido.'; end if;
  if v_email is not null and v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Email no válido.'; end if;
  if v_rating < 1 or v_rating > 5 then raise exception 'Valoración no válida.'; end if;
  if length(v_content) < 5 then raise exception 'La opinión debe tener entre 5 y 800 caracteres.'; end if;

  if v_email is not null then
    cid := public.increment_customer_counters(v_email, v_name, null, 0, 0, 0);
  end if;

  insert into public.reviews(customer_id, customer_name, email, rating, content, source, status, highlighted, business_day)
  values(cid, v_name, v_email, v_rating, v_content, 'web', 'publicado', false, current_date)
  returning id into rid;

  return jsonb_build_object('ok', true, 'id', rid);
end;
$$;

grant execute on function public.create_public_review(jsonb) to anon, authenticated;

create or replace function public.admin_change_reservation_status_v27(
  reservation_id uuid,
  new_status_text text,
  reason text default null,
  new_table text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.reservations%rowtype;
  clean_status text := lower(trim(new_status_text));
  final_reason text;
begin
  if not public.has_admin_permission('reservations:manage') then
    raise exception 'No tienes permiso para gestionar reservas.';
  end if;
  if clean_status not in ('pendiente','confirmada','cancelada') then
    raise exception 'Estado de reserva inválido.';
  end if;

  select * into r from public.reservations where id = reservation_id and deleted_at is null for update;
  if r.id is null then raise exception 'Reserva no encontrada.'; end if;

  final_reason := nullif(left(coalesce(reason,''),500),'');
  if final_reason is null and clean_status = 'confirmada' then
    final_reason := case when nullif(trim(coalesce(new_table,'')),'') is not null
      then 'Tu reserva ha sido confirmada. Mesa asignada: ' || left(trim(new_table),80) || '.'
      else 'Tu reserva ha sido confirmada.' end;
  elsif final_reason is null and clean_status = 'cancelada' then
    final_reason := 'Lo sentimos, hemos tenido que cancelar tu reserva. Contacta con nosotros si necesitas otra hora.';
  end if;

  update public.reservations
  set status = clean_status::public.reservation_status,
      table_name = nullif(left(coalesce(new_table,''),80),''),
      admin_reason = final_reason,
      updated_at = now()
  where id = reservation_id;

  return jsonb_build_object('ok', true, 'status', clean_status, 'message', final_reason);
end;
$$;

grant execute on function public.admin_change_reservation_status_v27(uuid,text,text,text) to authenticated;

create or replace function public.admin_change_order_status_v27(
  order_id uuid,
  new_status_text text,
  reason text default null,
  new_payment_status_text text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.takeaway_orders%rowtype;
  item jsonb;
  clean_status text := lower(trim(new_status_text));
  clean_payment text := lower(trim(coalesce(new_payment_status_text,'')));
  final_reason text;
begin
  if not public.has_admin_permission('orders:manage') then
    raise exception 'No tienes permiso para gestionar pedidos.';
  end if;
  if clean_status = 'completado' then clean_status := 'entregado'; end if;
  if clean_status not in ('pendiente','preparando','listo','entregado','cancelado') then
    raise exception 'Estado de pedido inválido.';
  end if;
  if clean_payment = '' then clean_payment := null; end if;
  if clean_payment is not null and clean_payment not in ('pending','paid','cancelled','refunded') then
    raise exception 'Estado de pago inválido.';
  end if;

  select * into o from public.takeaway_orders where id = order_id and deleted_at is null for update;
  if o.id is null then raise exception 'Pedido no encontrado.'; end if;

  if clean_status = 'cancelado' and coalesce(o.stock_restored,false) = false then
    for item in select * from jsonb_array_elements(o.products) loop
      update public.menu_items
      set stock = coalesce(stock,0) + coalesce((item->>'qty')::int,0), updated_at = now()
      where id = (item->>'id')::uuid;
    end loop;
  end if;

  final_reason := nullif(left(coalesce(reason,''),500),'');
  if final_reason is null then
    final_reason := case clean_status
      when 'preparando' then 'Tu pedido ya se está preparando.'
      when 'listo' then 'Tu pedido está listo para recoger en el local.'
      when 'entregado' then 'Pedido entregado correctamente.'
      when 'cancelado' then 'No podemos preparar el pedido en este momento. Contacta con nosotros si necesitas ayuda.'
      else null
    end;
  end if;

  update public.takeaway_orders
  set status = clean_status::public.order_status,
      admin_reason = final_reason,
      payment_status = coalesce(clean_payment::public.payment_status, payment_status),
      stock_restored = case when clean_status = 'cancelado' then true else stock_restored end,
      updated_at = now()
  where id = order_id;

  return jsonb_build_object('ok', true, 'status', clean_status, 'message', final_reason);
end;
$$;

grant execute on function public.admin_change_order_status_v27(uuid,text,text,text) to authenticated;

create or replace function public.admin_set_operation_state_v27(operation_kind text, enabled boolean, reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cfg jsonb;
  patch jsonb;
begin
  operation_kind := lower(trim(operation_kind));
  if operation_kind = 'reservations' and not public.has_admin_permission('reservations:manage') then
    raise exception 'No tienes permiso para gestionar reservas.';
  elsif operation_kind = 'takeaway' and not public.has_admin_permission('orders:manage') then
    raise exception 'No tienes permiso para gestionar pedidos.';
  elsif operation_kind not in ('reservations','takeaway') then
    raise exception 'Operación no válida.';
  end if;

  select value into cfg from public.settings where id='configuration';
  cfg := coalesce(cfg, '{}'::jsonb);

  if operation_kind = 'reservations' then
    patch := jsonb_build_object('reservations_enabled', enabled, 'reservations_pause_reason', case when enabled then '' else left(coalesce(reason,''),250) end);
  else
    patch := jsonb_build_object('takeaway_enabled', enabled, 'takeaway_pause_reason', case when enabled then '' else left(coalesce(reason,''),250) end);
  end if;

  insert into public.settings(id,value,updated_at)
  values('configuration', cfg || patch, now())
  on conflict(id) do update set value = public.settings.value || patch, updated_at = now();

  return jsonb_build_object('ok', true, 'kind', operation_kind, 'enabled', enabled);
end;
$$;

grant execute on function public.admin_set_operation_state_v27(text,boolean,text) to authenticated;

-- Los pedidos antiguos con estado 'completado' se tratan en la interfaz como 'entregado'.



-- ============================================================
-- AJUSTE FINAL: FILTROS Y ACCIONES ADMIN (V28 INTEGRADO)
-- ============================================================


create or replace function public.admin_list_rows(
  p_table text,
  p_limit int default 100,
  p_filters jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  permission text;
  where_sql text := ' where true ';
  q text;
  rows jsonb;
  status_value text := nullif(trim(coalesce(p_filters->>'status', p_filters->>'estado', '')), '');
  search_value text := nullif(trim(coalesce(p_filters->>'q', p_filters->>'cliente', '')), '');
  requested_day text := nullif(trim(coalesce(p_filters->>'day', p_filters->>'fecha', '')), '');
  history_value text := nullif(trim(coalesce(p_filters->>'historial', '')), '');
  pattern text;
begin
  p_limit := least(greatest(coalesce(p_limit, 100), 1), 500);

  permission := case p_table
    when 'reservations' then 'reservations:read'
    when 'takeaway_orders' then 'orders:read'
    when 'customers' then 'customers:read'
    when 'menu_items' then 'products:read'
    when 'pages' then 'content:read'
    when 'messages' then 'messages:read'
    when 'reviews' then 'reviews:read'
    when 'profiles' then 'users:read'
    when 'settings' then 'settings:read'
    when 'admin_invites' then 'users:read'
    else null
  end;

  if permission is null then raise exception 'Tabla no permitida en panel admin.'; end if;
  if not public.has_admin_permission(permission) then raise exception 'Sin permisos para leer %.', p_table; end if;

  if p_table in ('menu_items','reservations','takeaway_orders','pages','profiles','reviews') then
    where_sql := where_sql || ' and deleted_at is null ';
  end if;

  if p_table in ('menu_items','reservations','takeaway_orders','pages') then
    where_sql := where_sql || ' and coalesce(archived,false) = false ';
  end if;

  if p_table in ('reservations','takeaway_orders','messages','reviews') then
    if requested_day is not null then
      where_sql := where_sql || format(' and business_day = %L::date ', requested_day);
    elsif history_value = '15' then
      where_sql := where_sql || ' and business_day >= current_date - 14 ';
    else
      where_sql := where_sql || ' and business_day = current_date ';
    end if;
  end if;

  if status_value is not null and p_table in ('reservations','takeaway_orders','messages','reviews') then
    if p_table = 'takeaway_orders' and status_value = 'entregado' then
      where_sql := where_sql || ' and status::text in (''entregado'',''completado'') ';
    else
      where_sql := where_sql || format(' and status = %L ', status_value);
    end if;
  end if;

  if status_value is not null and p_table = 'menu_items' then
    if status_value = 'visible' then
      where_sql := where_sql || ' and available = true and is_active = true ';
    elsif status_value = 'oculto' then
      where_sql := where_sql || ' and (available = false or is_active = false) ';
    elsif status_value in ('dine_in','takeaway','dine_in_takeaway') then
      where_sql := where_sql || format(' and type = %L ', status_value);
    elsif status_value = 'stock_bajo' then
      where_sql := where_sql || ' and coalesce(stock,0) <= 5 ';
    end if;
  end if;

  if search_value is not null then
    pattern := '%' || replace(search_value, '%', '') || '%';

    if p_table = 'reservations' then
      where_sql := where_sql || format(' and (name ilike %L or email ilike %L or phone ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'takeaway_orders' then
      where_sql := where_sql || format(' and (customer_name ilike %L or coalesce(email,'''') ilike %L or phone ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'customers' then
      where_sql := where_sql || format(' and (name ilike %L or coalesce(email,'''') ilike %L or coalesce(phone,'''') ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'messages' then
      where_sql := where_sql || format(' and (name ilike %L or email ilike %L or coalesce(subject,'''') ilike %L or message ilike %L) ', pattern, pattern, pattern, pattern);
    elsif p_table = 'reviews' then
      where_sql := where_sql || format(' and (customer_name ilike %L or coalesce(content,'''') ilike %L) ', pattern, pattern);
    elsif p_table = 'menu_items' then
      where_sql := where_sql || format(' and (name ilike %L or slug ilike %L or coalesce(section,'''') ilike %L or coalesce(description,'''') ilike %L) ', pattern, pattern, pattern, pattern);
    elsif p_table = 'pages' then
      where_sql := where_sql || format(' and (title ilike %L or slug ilike %L) ', pattern, pattern);
    elsif p_table = 'profiles' then
      where_sql := where_sql || format(' and (coalesce(full_name,'''') ilike %L or email ilike %L or role ilike %L) ', pattern, pattern, pattern);
    elsif p_table = 'admin_invites' then
      where_sql := where_sql || format(' and (email ilike %L or role ilike %L or status ilike %L) ', pattern, pattern, pattern);
    end if;
  end if;

  q := format(
    'select coalesce(jsonb_agg(to_jsonb(t) order by %s desc), ''[]''::jsonb) from (select * from public.%I %s order by %s desc limit %s) t',
    case when p_table = 'reservations' then 't.date' else 't.created_at' end,
    p_table,
    where_sql,
    case when p_table = 'reservations' then 'date' else 'created_at' end,
    p_limit
  );

  execute q into rows;
  return coalesce(rows, '[]'::jsonb);
end;
$$;

grant execute on function public.admin_list_rows(text,int,jsonb) to authenticated;


-- Comprobación rápida opcional tras ejecutar:
-- select public.admin_list_rows('reservations', 10, '{"estado":"cancelada","historial":"15"}'::jsonb);
-- select public.admin_list_rows('takeaway_orders', 10, '{"estado":"entregado","historial":"15"}'::jsonb);
-- select public.admin_list_rows('menu_items', 10, '{"estado":"visible"}'::jsonb);
