create table public.categorie_tables_times (
  id uuid not null default gen_random_uuid (),
  created_at timestamp with time zone not null default now(),
  table_id uuid null,
  categorie_id uuid null,
  times bigint null,
  constraint categorie_tables_times_pkey primary key (id),
  constraint categorie_tables_times_categorie_id_fkey foreign KEY (categorie_id) references menu_categories (id),
  constraint categorie_tables_times_table_id_fkey foreign KEY (table_id) references tables_event (id)
) TABLESPACE pg_default;