-- Migration pour supprimer la colonne event_id de menu_categories
-- Et insérer des catégories fixes

-- 1. Supprimer la contrainte de clé étrangère
ALTER TABLE menu_categories DROP CONSTRAINT menu_categories_event_id_fkey;

-- 2. Supprimer la colonne event_id
ALTER TABLE menu_categories DROP COLUMN event_id;

-- 3. Insérer des catégories fixes
INSERT INTO "public"."menu_categories" ("id", "name") VALUES 
('359c4b50-9bf3-4ce6-92b3-a858f85c047b', 'Boisson'), 
('8d4000ba-c054-4774-ad7c-10264a725536', 'Buffet');

-- 4. Supprimer l'index sur event_id s'il existe
DROP INDEX IF EXISTS idx_menu_event;
