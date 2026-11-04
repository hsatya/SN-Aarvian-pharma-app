-- SN-Aarvian MR App Database Schema

-- Profiles (Medical Representatives & Admins)
create table public.profiles (
  id uuid references auth.users on delete cascade,
  first_name text,
  last_name text,
  employee_id text unique,
  region text,
  role text default 'mr', -- 'mr' or 'admin'
  primary key (id)
);

-- Doctors
create table public.doctors (
  id uuid default gen_random_uuid() primary key,
  first_name text not null,
  last_name text not null,
  specialization text,
  hospital_clinic_name text,
  city text,
  phone text
);

-- Products
create table public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  category text
);

-- Visits
create table public.visits (
  id uuid default gen_random_uuid() primary key,
  mr_id uuid references public.profiles(id) not null,
  doctor_id uuid references public.doctors(id) not null,
  visit_date timestamp with time zone not null,
  notes text,
  follow_up_date date,
  follow_up_notes text,
  follow_up_completed boolean not null default false,
  location_lat double precision,
  location_lng double precision,
  status text default 'completed' -- 'completed', 'approved', 'rejected'
);

-- Safe migration for databases created before follow-up completion tracking.
alter table public.visits add column if not exists follow_up_completed boolean not null default false;

-- Visit Products (Samples/Promo)
create table public.visit_products (
  visit_id uuid references public.visits(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete cascade not null,
  quantity_sampled int default 0,
  primary key (visit_id, product_id)
);

-- Attendance (Start/Stop Work)
create table public.attendance (
  id uuid default gen_random_uuid() primary key,
  mr_id uuid references public.profiles(id) not null,
  date date not null,
  clock_in_time timestamp with time zone not null,
  clock_out_time timestamp with time zone,
  status text default 'clocked_in',
  unique(mr_id, date)
);

-- Tour Plans (Scheduled Visits)
create table public.tour_plans (
  id uuid default gen_random_uuid() primary key,
  mr_id uuid references public.profiles(id) not null,
  doctor_id uuid references public.doctors(id) not null,
  date date not null,
  status text default 'planned',
  unique(mr_id, doctor_id, date)
);
