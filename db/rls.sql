-- =====================================================
-- RLS Policies pour la plateforme de gestion de mariages
-- =====================================================

-- ACTIVER RLS sur toutes les tables critiques
alter table organizers enable row level security;
alter table events enable row level security;
alter table tables_event enable row level security;
alter table guests enable row level security;
alter table invitations enable row level security;
alter table menu_categories enable row level security;
alter table menus enable row level security;
alter table menu_choices enable row level security;
alter table protocol_service_logs enable row level security;
alter table security_logs enable row level security;

-- =====================================================
-- ORGANIZERS
-- =====================================================
create policy organizers_super_admin_access on organizers
for all using (
  exists (select 1 from user_roles ur join roles r on ur.role_id = r.id where ur.user_id = auth.uid() and r.name = 'super_admin')
);

-- =====================================================
-- EVENTS
-- =====================================================
-- Politique pour l'accès PUBLIC aux événements via invitations valides
create policy events_public_invitation_access on events
for select using (
  id in (
    select event_id from guests where id in (
      select guest_id from invitations where is_valid = true
    )
  )
);

-- Politique pour les organisateurs (accès authentifié)
create policy events_organizer_access on events
for all using (
  exists (
    select 1 from user_roles ur join roles r on ur.role_id = r.id
    where ur.user_id = auth.uid() and (
      r.name = 'super_admin' or (r.name = 'organizer' and ur.organizer_id = events.organizer_id)
    )
  )
);

-- =====================================================
-- TABLES_EVENT
-- =====================================================
-- Politique pour l'accès PUBLIC aux tables via invitations valides
create policy tables_public_invitation_access on tables_event
for select using (
  id in (
    select table_id from guests where id in (
      select guest_id from invitations where is_valid = true
    )
  )
);

-- Politique pour les organisateurs (accès authentifié)
create policy tables_event_event_access on tables_event
for all using (
  exists (
    select 1 from events e join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where e.id = tables_event.event_id and ur.user_id = auth.uid() and (
      r.name = 'super_admin' or r.name = 'organizer'
    )
  )
);

-- =====================================================
-- GUESTS
-- =====================================================
-- Politique pour l'accès PUBLIC aux invités via invitations valides
create policy guests_public_invitation_access on guests
for select using (
  id in (
    select guest_id from invitations where is_valid = true
  )
);

-- Politique pour les organisateurs/protocol (accès authentifié)
create policy guests_event_access on guests
for all using (
  exists (
    select 1 from events e join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where e.id = guests.event_id and ur.user_id = auth.uid() and (
      r.name in ('super_admin','organizer','protocol')
    )
  )
);

-- =====================================================
-- INVITATIONS
-- =====================================================
-- Politique pour l'accès PUBLIC aux invitations via token (sans authentification)
-- Permet aux invités non authentifiés d'accéder à leur invitation
create policy invitations_public_token_access on invitations
for select using (is_valid = true);

-- Politique pour les organisateurs/security (accès authentifié)
create policy invitations_event_access on invitations
for all using (
  exists (
    select 1 from guests g join events e on g.event_id = e.id
    join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where g.id = invitations.guest_id and ur.user_id = auth.uid() and r.name in ('super_admin','organizer','security')
  )
);

-- =====================================================
-- MENU CATEGORIES
-- =====================================================
-- Politique pour l'accès PUBLIC aux catégories de menus via invitations valides
create policy menu_categories_public_invitation_access on menu_categories
for select using (
  event_id in (
    select event_id from guests where id in (
      select guest_id from invitations where is_valid = true
    )
  )
);

-- Politique pour les organisateurs/protocol (accès authentifié)
create policy menu_categories_event_access on menu_categories
for all using (
  exists (
    select 1 from events e join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where e.id = menu_categories.event_id and ur.user_id = auth.uid() and r.name in ('super_admin','organizer','protocol')
  )
);

-- =====================================================
-- MENUS
-- =====================================================
-- Politique pour l'accès PUBLIC aux menus via invitations valides
create policy menus_public_invitation_access on menus
for select using (
  category_id in (
    select id from menu_categories where event_id in (
      select event_id from guests where id in (
        select guest_id from invitations where is_valid = true
      )
    )
  )
);

-- Politique pour les organisateurs/protocol (accès authentifié)
create policy menus_event_access on menus
for all using (
  exists (
    select 1 from menu_categories mc join events e on mc.event_id = e.id
    join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where mc.id = menus.category_id and ur.user_id = auth.uid() and r.name in ('super_admin','organizer','protocol')
  )
);

-- =====================================================
-- MENU_CHOICES
-- =====================================================
-- Politique pour l'accès PUBLIC aux choix de menus via invitations valides
create policy menu_choices_public_invitation_access on menu_choices
for all using (
  guest_id in (
    select guest_id from invitations where is_valid = true
  )
);

-- Politique pour les organisateurs/protocol (accès authentifié)
create policy menu_choices_event_access on menu_choices
for all using (
  exists (
    select 1 from guests g join events e on g.event_id = e.id
    join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where g.id = menu_choices.guest_id and ur.user_id = auth.uid() and r.name in ('super_admin','organizer','protocol')
  )
);

-- =====================================================
-- PROTOCOL_SERVICE_LOGS
-- =====================================================
create policy protocol_logs_event_access on protocol_service_logs
for all using (
  exists (
    select 1 from tables_event t join events e on t.event_id = e.id
    join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where t.id = protocol_service_logs.table_id and ur.user_id = auth.uid() and r.name in ('super_admin','organizer','protocol')
  )
);

-- =====================================================
-- SECURITY_LOGS
-- =====================================================
create policy security_logs_event_access on security_logs
for all using (
  exists (
    select 1 from invitations i join guests g on i.guest_id = g.id
    join events e on g.event_id = e.id
    join user_roles ur on ur.organizer_id = e.organizer_id
    join roles r on ur.role_id = r.id
    where i.id = security_logs.invitation_id and ur.user_id = auth.uid() and r.name in ('super_admin','organizer','security')
  )
);
