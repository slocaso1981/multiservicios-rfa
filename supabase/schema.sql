-- Run this file in the Supabase SQL Editor after creating the project.
-- Create Auth users in Supabase first, then add their UUIDs to rfa_staff below.

create table if not exists public.rfa_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  role text not null check (role in ('ceo', 'tecnico')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.rfa_work_orders (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  nombre text not null,
  telefono text not null,
  correo text,
  direccion text not null,
  servicio text not null,
  tipo_cliente text not null default 'Hogar / Particular',
  fecha_preferida date,
  descripcion text not null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'asignada', 'en_progreso', 'completada', 'cancelada')),
  notas_internas text,
  asignado_a uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint rfa_work_orders_codigo_length check (char_length(codigo) between 8 and 48),
  constraint rfa_work_orders_nombre_length check (char_length(trim(nombre)) between 2 and 120),
  constraint rfa_work_orders_telefono_length check (char_length(trim(telefono)) between 6 and 32),
  constraint rfa_work_orders_correo_length check (correo is null or char_length(trim(correo)) <= 150),
  constraint rfa_work_orders_direccion_length check (char_length(trim(direccion)) between 4 and 180),
  constraint rfa_work_orders_servicio_length check (char_length(trim(servicio)) between 2 and 160),
  constraint rfa_work_orders_descripcion_length check (char_length(trim(descripcion)) between 8 and 2000)
);

create index if not exists rfa_work_orders_created_at_idx
  on public.rfa_work_orders (created_at desc);
create index if not exists rfa_work_orders_assigned_to_idx
  on public.rfa_work_orders (asignado_a);

alter table public.rfa_staff enable row level security;
alter table public.rfa_work_orders enable row level security;

create or replace function public.rfa_is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.rfa_staff
    where user_id = (select auth.uid())
      and active = true
  );
$$;

create or replace function public.rfa_is_ceo()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.rfa_staff
    where user_id = (select auth.uid())
      and active = true
      and role = 'ceo'
  );
$$;

revoke all on function public.rfa_is_active_staff() from public;
revoke all on function public.rfa_is_ceo() from public;
grant execute on function public.rfa_is_active_staff() to authenticated;
grant execute on function public.rfa_is_ceo() to authenticated;

drop policy if exists "Staff can read their own profile and CEO can read staff" on public.rfa_staff;
create policy "Staff can read their own profile and CEO can read staff"
  on public.rfa_staff for select to authenticated
  using (user_id = (select auth.uid()) or (select public.rfa_is_ceo()));

drop policy if exists "Public can submit work orders" on public.rfa_work_orders;
create policy "Public can submit work orders"
  on public.rfa_work_orders for insert to anon
  with check (
    estado = 'pendiente'
    and asignado_a is null
    and notas_internas is null
    and created_by is null
  );

drop policy if exists "CEO and assigned technicians can read work orders" on public.rfa_work_orders;
create policy "CEO and assigned technicians can read work orders"
  on public.rfa_work_orders for select to authenticated
  using (
    (select public.rfa_is_ceo())
    or ((select public.rfa_is_active_staff()) and asignado_a = (select auth.uid()))
  );

drop policy if exists "CEO and assigned technicians can update work orders" on public.rfa_work_orders;
create policy "CEO and assigned technicians can update work orders"
  on public.rfa_work_orders for update to authenticated
  using (
    (select public.rfa_is_ceo())
    or ((select public.rfa_is_active_staff()) and asignado_a = (select auth.uid()))
  )
  with check (
    (select public.rfa_is_ceo())
    or ((select public.rfa_is_active_staff()) and asignado_a = (select auth.uid()))
  );

revoke all on public.rfa_staff from public, anon, authenticated;
grant select on public.rfa_staff to authenticated;

revoke all on public.rfa_work_orders from public, anon, authenticated;
grant insert (codigo, nombre, telefono, correo, direccion, servicio, tipo_cliente, fecha_preferida, descripcion)
  on public.rfa_work_orders to anon;
grant select on public.rfa_work_orders to authenticated;
grant update (estado, notas_internas, asignado_a)
  on public.rfa_work_orders to authenticated;

-- After creating Auth users in Supabase, run this once per authorized person:
-- CEO:
-- insert into public.rfa_staff (user_id, nombre, role)
-- values ('AUTH_USER_UUID', 'Nombre del CEO', 'ceo');
-- Technician:
-- insert into public.rfa_staff (user_id, nombre, role)
-- values ('AUTH_USER_UUID', 'Nombre del técnico', 'tecnico');
