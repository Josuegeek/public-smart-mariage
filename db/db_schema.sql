-- =====================================================
-- Schéma PostgreSQL – Plateforme de gestion de mariages
-- Compatible Supabase (RLS ajoutées plus tard)
-- =====================================================

-- EXTENSIONS
create extension if not exists "uuid-ossp";

-- =====================================================
-- 1. ROLES & UTILISATEURS
-- =====================================================

create table roles (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique
);

insert into roles (name) values
('super_admin'),
('organizer'),
('protocol'),
('security');

-- lien users Supabase Auth → rôles métier
create table user_roles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id uuid not null references roles(id) on delete cascade,
  organizer_id uuid null,
  created_at timestamp default now()
);

-- =====================================================
-- 2. ORGANISATEURS
-- =====================================================

create table organizers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text,
  phone text,
  profile_image text,
  created_at timestamp default now()
);

-- =====================================================
-- 3. EVENEMENTS
-- =====================================================

create table events (
  id uuid primary key default uuid_generate_v4(),
  organizer_id uuid not null references organizers(id) on delete cascade,
  title text not null,
  groom_name text not null,
  room_image text,
  room_address text,
  bride_name text not null,
  couple_image text,
  cover_image text,
  event_date timestamp not null,
  location text,
  program text,
  welcome_message text,
  status text default 'draft',
  created_at timestamp default now()
);

-- =====================================================
-- 4. TABLES & INVITES
-- =====================================================

create table tables_event (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  capacity int,
  created_at timestamp default now()
);

create table guests (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  table_id uuid references tables_event(id),
  full_name text not null,
  phone text,
  has_entered boolean default false,
  confirmed boolean default false,
  created_at timestamp default now()
);

-- =====================================================
-- 5. INVITATIONS
-- =====================================================

create table invitations (
  id uuid primary key default uuid_generate_v4(),
  guest_id uuid not null references guests(id) on delete cascade,
  token text not null unique,
  qr_code text,
  entry_time timestamp,
  exit_time timestamp,
  is_valid boolean default true,
  created_at timestamp default now()
);

-- =====================================================
-- 6. MENUS
-- =====================================================

create table menu_categories (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null
);

create table menus (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid not null references menu_categories(id) on delete cascade,
  name text not null,
  is_active boolean default true
);

create table menu_choices (
  id uuid primary key default uuid_generate_v4(),
  guest_id uuid not null references guests(id) on delete cascade,
  menu_id uuid references menus(id),
  custom_request text,
  created_at timestamp default now()
);

-- =====================================================
-- 7. PROTOCOLE (SERVICE)
-- =====================================================

create table protocol_service_logs (
  id uuid primary key default uuid_generate_v4(),
  table_id uuid not null references tables_event(id) on delete cascade,
  menu_id uuid not null references menus(id) on delete cascade,
  served boolean default false,
  member_id uuid not null references protocol_members(id) on delete cascade,
  served_at timestamp
);

-- =====================================================
-- 8. SECURITE (ACCES)
-- =====================================================

create table security_members (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  code text not null unique,
  created_at timestamp default now()
);

create table protocol_members (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  code text not null unique,
  created_at timestamp default now()
);

create table security_logs (
  id uuid primary key default uuid_generate_v4(),
  invitation_id uuid not null references invitations(id) on delete cascade,
  action text not null, -- entry | exit
  member_id uuid not null references security_members(id) on delete cascade,
  created_at timestamp default now()
);

-- =====================================================
-- INDEXES (PERFORMANCE)
-- =====================================================

create index idx_events_organizer on events(organizer_id);
create index idx_guests_event on guests(event_id);
create index idx_tables_event on tables_event(event_id);
create index idx_menu_event on menu_categories(event_id);
create index idx_invitation_token on invitations(token);

-- =====================================================
-- FIN DU SCHEMA (RLS A AJOUTER ENSUITE)
-- =====================================================
