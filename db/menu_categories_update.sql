-- Migration pour supprimer la colonne event_id de menu_categories
-- Et insérer des catégories fixes

-- 1. Supprimer la contrainte de clé étrangère
ALTER TABLE menu_categories DROP CONSTRAINT menu_categories_event_id_fkey;

-- 2. Supprimer la colonne event_id
ALTER TABLE menu_categories DROP COLUMN event_id;

-- 3. Insérer des catégories fixes
INSERT INTO menu_categories (id, name) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'Entrée'),
('550e8400-e29b-41d4-a716-446655440001', 'Plat principal'),
('550e8400-e29b-41d4-a716-446655440002', 'Dessert'),
('550e8400-e29b-41d4-a716-446655440003', 'Boisson'),
('550e8400-e29b-41d4-a716-446655440004', 'Apéritif'),
('550e8400-e29b-41d4-a716-446655440005', 'Vin'),
('550e8400-e29b-41d4-a716-446655440006', 'Cocktail');

-- 4. Supprimer l'index sur event_id s'il existe
DROP INDEX IF EXISTS idx_menu_event;
