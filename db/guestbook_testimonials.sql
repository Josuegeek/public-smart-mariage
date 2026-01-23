-- =====================================================
-- TABLE DES TEMOIGNAGES (LIVRE D'OR)
-- =====================================================

create table guestbook_testimonials (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  guest_id uuid null references guests(id) on delete set null,
  guest_name text not null, -- Nom de l'invité (peut venir de l'invitation ou saisi manuellement)
  message text not null, -- Témoignage/message
  is_chosen boolean default false, -- Sélectionné pour être lu lors de l'événement
  is_public boolean default true, -- Visible publiquement ou non
  rating integer null check (rating >= 1 and rating <= 5), -- Note optionnelle (1-5 étoiles)
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- =====================================================
-- INDEXES
-- =====================================================

create index idx_guestbook_event on guestbook_testimonials(event_id);
create index idx_guestbook_guest on guestbook_testimonials(guest_id);
create index idx_guestbook_chosen on guestbook_testimonials(event_id, is_chosen);
create index idx_guestbook_public on guestbook_testimonials(event_id, is_public);

-- =====================================================
-- TRIGGER POUR updated_at
-- =====================================================

create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_guestbook_testimonials_updated_at
  before update on guestbook_testimonials
  for each row
  execute function update_updated_at_column();

-- =====================================================
-- COMMENTAIRES
-- =====================================================

comment on table guestbook_testimonials is 'Table des témoignages du livre d''or pour chaque événement';
comment on column guestbook_testimonials.event_id is 'ID de l''événement';
comment on column guestbook_testimonials.guest_id is 'ID de l''invité (optionnel)';
comment on column guestbook_testimonials.guest_name is 'Nom de l''invité qui a laissé le témoignage';
comment on column guestbook_testimonials.message is 'Contenu du témoignage';
comment on column guestbook_testimonials.is_chosen is 'Témoignage sélectionné pour être lu lors de l''événement';
comment on column guestbook_testimonials.is_public is 'Visibilité publique du témoignage';
comment on column guestbook_testimonials.rating is 'Note optionnelle (1-5 étoiles)';
