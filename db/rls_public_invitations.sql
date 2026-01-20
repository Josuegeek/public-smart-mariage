-- =====================================================
-- RLS Policies pour l'accès PUBLIC aux invitations
-- =====================================================
-- Ces politiques permettent aux invités non authentifiés
-- d'accéder à leurs invitations via le token

-- Supprimer l'ancienne politique qui ne fonctionne pas pour les utilisateurs non authentifiés
DROP POLICY IF EXISTS invitations_guest_access ON invitations;

-- Nouvelle politique : Accès public aux invitations via token
CREATE POLICY invitations_public_token_access ON invitations
FOR SELECT USING (
  is_valid = true
);

-- Politique pour permettre la lecture des invités associés aux invitations valides
CREATE POLICY guests_public_invitation_access ON guests
FOR SELECT USING (
  id IN (
    SELECT guest_id FROM invitations WHERE is_valid = true
  )
);

-- Politique pour permettre la lecture des événements associés aux invités
CREATE POLICY events_public_invitation_access ON events
FOR SELECT USING (
  id IN (
    SELECT event_id FROM guests WHERE id IN (
      SELECT guest_id FROM invitations WHERE is_valid = true
    )
  )
);

-- Politique pour permettre la lecture des tables associées aux invités
CREATE POLICY tables_public_invitation_access ON tables_event
FOR SELECT USING (
  id IN (
    SELECT table_id FROM guests WHERE id IN (
      SELECT guest_id FROM invitations WHERE is_valid = true
    )
  )
);

-- Politique pour permettre la lecture des menus associés aux événements
CREATE POLICY menu_categories_public_invitation_access ON menu_categories
FOR SELECT USING (
  event_id IN (
    SELECT event_id FROM guests WHERE id IN (
      SELECT guest_id FROM invitations WHERE is_valid = true
    )
  )
);

-- Politique pour permettre la lecture des menus
CREATE POLICY menus_public_invitation_access ON menus
FOR SELECT USING (
  category_id IN (
    SELECT id FROM menu_categories WHERE event_id IN (
      SELECT event_id FROM guests WHERE id IN (
        SELECT guest_id FROM invitations WHERE is_valid = true
      )
    )
  )
);

-- Politique pour permettre la lecture et écriture des choix de menus pour les invités
CREATE POLICY menu_choices_public_invitation_access ON menu_choices
FOR ALL USING (
  guest_id IN (
    SELECT guest_id FROM invitations WHERE is_valid = true
  )
);
