-- =====================================================
-- RLS (Row Level Security) pour la table guestbook_testimonials
-- =====================================================

-- Activer RLS sur la table
ALTER TABLE guestbook_testimonials ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLITIQUES DE SÉCURITÉ
-- =====================================================

-- 1. Les invités peuvent voir les témoignages publics de leur événement
CREATE POLICY "Invités peuvent voir les témoignages publics" ON guestbook_testimonials
  FOR SELECT
  USING (
    is_public = true AND 
    event_id IN (
      SELECT e.id 
      FROM events e
      JOIN guests g ON g.event_id = e.id
      JOIN invitations i ON i.guest_id = g.id
      WHERE i.token = current_setting('app.current_invitation_token', true)
    )
  );

-- 2. Les organisateurs peuvent voir tous les témoignages de leurs événements
CREATE POLICY "Organisateurs peuvent voir tous les témoignages" ON guestbook_testimonials
  FOR SELECT
  USING (
    event_id IN (
      SELECT id 
      FROM events 
      WHERE organizer_id = current_setting('app.current_organizer_id', true)::uuid
    )
  );

-- 3. Les invités peuvent insérer des témoignages pour leur événement
CREATE POLICY "Invités peuvent insérer des témoignages" ON guestbook_testimonials
  FOR INSERT
  WITH CHECK (
    event_id IN (
      SELECT e.id 
      FROM events e
      JOIN guests g ON g.event_id = e.id
      JOIN invitations i ON i.guest_id = g.id
      WHERE i.token = current_setting('app.current_invitation_token', true)
    )
  );

-- 4. Les organisateurs peuvent mettre à jour tous les témoignages de leurs événements
CREATE POLICY "Organisateurs peuvent mettre à jour les témoignages" ON guestbook_testimonials
  FOR UPDATE
  USING (
    event_id IN (
      SELECT id 
      FROM events 
      WHERE organizer_id = current_setting('app.current_organizer_id', true)::uuid
    )
  );

-- 5. Les organisateurs peuvent supprimer les témoignages de leurs événements
CREATE POLICY "Organisateurs peuvent supprimer les témoignages" ON guestbook_testimonials
  FOR DELETE
  USING (
    event_id IN (
      SELECT id 
      FROM events 
      WHERE organizer_id = current_setting('app.current_organizer_id', true)::uuid
    )
  );

-- =====================================================
-- FONCTIONS D'AIDE POUR LE CONTEXT
-- =====================================================

-- Fonction pour définir le contexte de l'invité
CREATE OR REPLACE FUNCTION set_invitation_context(invitation_token text)
RETURNS void AS $$
BEGIN
  PERFORM set_config('app.current_invitation_token', invitation_token, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour définir le contexte de l'organisateur
CREATE OR REPLACE FUNCTION set_organizer_context(organizer_id uuid)
RETURNS void AS $$
BEGIN
  PERFORM set_config('app.current_organizer_id', organizer_id::text, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour effacer le contexte
CREATE OR REPLACE FUNCTION clear_context()
RETURNS void AS $$
BEGIN
  PERFORM set_config('app.current_invitation_token', '', true);
  PERFORM set_config('app.current_organizer_id', '', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- TRIGGERS POUR AUTOMATISER LE CONTEXT
-- =====================================================

-- Trigger pour définir automatiquement guest_name à partir du guest si non fourni
CREATE OR REPLACE FUNCTION set_guestbook_guest_name()
RETURNS trigger AS $$
BEGIN
  -- Si guest_name n'est pas fourni mais guest_id l'est, utiliser le nom du guest
  IF NEW.guest_name IS NULL OR NEW.guest_name = '' THEN
    SELECT full_name INTO NEW.guest_name
    FROM guests
    WHERE id = NEW.guest_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_guestbook_guest_name
  BEFORE INSERT OR UPDATE ON guestbook_testimonials
  FOR EACH ROW
  EXECUTE FUNCTION set_guestbook_guest_name();

-- =====================================================
-- VUES POUR SIMPLIFIER LES REQUÊTES
-- =====================================================

-- Vue pour les témoignages publics (pour les invités)
CREATE VIEW public_testimonials AS
SELECT 
  gt.*,
  e.title as event_title,
  e.groom_name,
  e.bride_name,
  g.full_name as guest_full_name,
  g.email as guest_email,
  t.name as table_name
FROM guestbook_testimonials gt
JOIN events e ON gt.event_id = e.id
LEFT JOIN guests g ON gt.guest_id = g.id
LEFT JOIN tables_event t ON g.table_id = t.id
WHERE gt.is_public = true;

-- Vue pour les témoignages complets (pour les organisateurs)
CREATE VIEW full_testimonials AS
SELECT 
  gt.*,
  e.title as event_title,
  e.groom_name,
  e.bride_name,
  e.organizer_id,
  g.full_name as guest_full_name,
  g.email as guest_email,
  g.phone as guest_phone,
  t.name as table_name
FROM guestbook_testimonials gt
JOIN events e ON gt.event_id = e.id
LEFT JOIN guests g ON gt.guest_id = g.id
LEFT JOIN tables_event t ON g.table_id = t.id;

-- =====================================================
-- INDEXES SUPPLÉMENTAIRES POUR LES PERFORMANCES
-- =====================================================

-- Index pour les requêtes fréquentes
CREATE INDEX idx_guestbook_event_public ON guestbook_testimonials(event_id, is_public);
CREATE INDEX idx_guestbook_event_chosen ON guestbook_testimonials(event_id, is_chosen);
CREATE INDEX idx_guestbook_created_at ON guestbook_testimonials(created_at DESC);
CREATE INDEX idx_guestbook_rating ON guestbook_testimonials(rating) WHERE rating IS NOT NULL;

-- =====================================================
-- COMMENTAIRES
-- =====================================================

COMMENT ON POLICY "Invités peuvent voir les témoignages publics" IS 'Permet aux invités de voir uniquement les témoignages publics de leur événement';
COMMENT ON POLICY "Organisateurs peuvent voir tous les témoignages" IS 'Permet aux organisateurs de voir tous les témoignages de leurs événements';
COMMENT ON POLICY "Invités peuvent insérer des témoignages" IS 'Permet aux invités d''ajouter des témoignages à leur événement';
COMMENT ON POLICY "Organisateurs peuvent mettre à jour les témoignages" IS 'Permet aux organisateurs de modifier les témoignages (statut choisi/public)';
COMMENT ON POLICY "Organisateurs peuvent supprimer les témoignages" IS 'Permet aux organisateurs de supprimer les témoignages inappropriés';

COMMENT ON VIEW public_testimonials IS 'Vue des témoignages publics avec informations sur l''événement et l''invité';
COMMENT ON VIEW full_testimonials IS 'Vue complète des témoignages pour les organisateurs avec toutes les informations';

COMMENT ON FUNCTION set_invitation_context IS 'Définit le contexte de l''invité courant pour le RLS';
COMMENT ON FUNCTION set_organizer_context IS 'Définit le contexte de l''organisateur courant pour le RLS';
COMMENT ON FUNCTION clear_context IS 'Efface le contexte de sécurité courant';
