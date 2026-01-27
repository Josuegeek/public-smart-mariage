-- Migration pour les modèles d'invitations et commandes
-- Créée le: 2026-01-27

-- Table des modèles d'invitations
CREATE TABLE IF NOT EXISTS invitation_models (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    price DECIMAL(10, 2),
    image_url TEXT,
    rating DECIMAL(3, 2) DEFAULT 4.5,
    tags TEXT[], -- Array de tags
    welcome_message TEXT,
    whatsapp_message TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    specifications JSONB, -- Format, papier, impression, etc.
    features TEXT[], -- Array de caractéristiques
    images TEXT[], -- Array d'URLs d'images
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des commandes de modèles
CREATE TABLE IF NOT EXISTS model_orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organizer_id UUID REFERENCES organizers(id) ON DELETE CASCADE,
    model_id UUID REFERENCES invitation_models(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, in_progress, completed, cancelled
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10, 2),
    total_price DECIMAL(10, 2),
    customization_data JSONB, -- Données de personnalisation
    delivery_address JSONB,
    special_instructions TEXT,
    estimated_delivery DATE,
    actual_delivery DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des favoris des utilisateurs
CREATE TABLE IF NOT EXISTS model_favorites (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organizer_id UUID REFERENCES organizers(id) ON DELETE CASCADE,
    model_id UUID REFERENCES invitation_models(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(organizer_id, model_id)
);

-- Index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_invitation_models_category ON invitation_models(category);
CREATE INDEX IF NOT EXISTS idx_invitation_models_is_featured ON invitation_models(is_featured);
CREATE INDEX IF NOT EXISTS idx_invitation_models_is_active ON invitation_models(is_active);
CREATE INDEX IF NOT EXISTS idx_invitation_models_price ON invitation_models(price);
CREATE INDEX IF NOT EXISTS idx_invitation_models_rating ON invitation_models(rating);
CREATE INDEX IF NOT EXISTS idx_model_orders_organizer_id ON model_orders(organizer_id);
CREATE INDEX IF NOT EXISTS idx_model_orders_model_id ON model_orders(model_id);
CREATE INDEX IF NOT EXISTS idx_model_orders_status ON model_orders(status);
CREATE INDEX IF NOT EXISTS idx_model_favorites_organizer_id ON model_favorites(organizer_id);
CREATE INDEX IF NOT EXISTS idx_model_favorites_model_id ON model_favorites(model_id);

-- Trigger pour mettre à jour updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_invitation_models_updated_at 
    BEFORE UPDATE ON invitation_models 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_model_orders_updated_at 
    BEFORE UPDATE ON model_orders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insérer des données de test
INSERT INTO invitation_models (
    name, 
    description, 
    category, 
    price, 
    image_url, 
    rating, 
    tags, 
    welcome_message, 
    whatsapp_message, 
    is_featured, 
    is_active,
    specifications,
    features,
    images
) VALUES 
(
    'Élégance Royale',
    'Modèle classique et sophistiqué pour un mariage digne des contes de fées. Ce design intemporel combine élégance et modernité pour créer une invitation inoubliable.',
    'Classique',
    299.00,
    'https://images.unsplash.com/photo-1519227420374-41849ace9ad1?w=800&h=600&fit=crop',
    4.9,
    ARRAY['Classique', 'Or', 'Luxe', 'Traditionnel'],
    'Avec tout l''honneur et la joie que nous vous devons, nous vous informons que vous êtes invités à célébrer notre mariage. Votre présence serait le plus beau des cadeaux.',
    'Cher {guest}, avec tout l''honneur qu''on vous doit, nous vous informons que vous êtes invités à notre mariage. La cérémonie aura lieu le {date} à {lieu}. Confirmez votre présence via ce lien: {link}',
    true,
    true,
    '{"format": "A6 (105x148mm)", "papier": "Carton premium 300g", "impression": "Quadrichromie", "finition": "Brillant", "delai": "5-7 jours ouvrés"}',
    ARRAY['Design personnalisable', 'Impression haute qualité', 'Enveloppes assorties', 'QR code intégré', 'Support client dédié'],
    ARRAY['https://images.unsplash.com/photo-1519227420374-41849ace9ad1?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1469371670277-4f6516b75ad8?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop']
),
(
    'Romance Moderne',
    'Design contemporain avec une touche de romantisme intemporel. Lignes épurées et typographie moderne pour un look sophistiqué.',
    'Moderne',
    249.00,
    'https://images.unsplash.com/photo-1511795409834-ef04bbd616ce?w=800&h=600&fit=crop',
    4.8,
    ARRAY['Moderne', 'Minimaliste', 'Élégant', 'Contemporain'],
    'Dans la joie et l''émotion de ce moment précieux, nous avons le plaisir de vous inviter à partager notre bonheur et à célébrer notre union.',
    'Bonjour {guest}, nous sommes heureux de vous inviter à notre mariage le {date} à {lieu}. Votre présence nous comblerait de joie. RSVP: {link}',
    true,
    true,
    '{"format": "A6 (105x148mm)", "papier": "Carton mat 300g", "impression": "Quadrichromie", "finition": "Mat", "delai": "4-6 jours ouvrés"}',
    ARRAY['Design minimaliste', 'Papier mat premium', 'Enveloppes modernes', 'QR code discret', 'Révisions illimitées'],
    ARRAY['https://images.unsplash.com/photo-1511795409834-ef04bbd616ce?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1524429955586-24b4c2416d71?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1517021897933-0e0319cfbc28?w=800&h=600&fit=crop']
),
(
    'Jardin Secret',
    'Invitation inspirée par la beauté naturelle des jardins secrets. Motifs floraux délicats et couleurs douces pour une ambiance romantique.',
    'Nature',
    199.00,
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=600&fit=crop',
    4.7,
    ARRAY['Nature', 'Fleurs', 'Vert', 'Romantique', 'Printemps'],
    'Comme une fleur qui s''épanouit, notre amour grandit chaque jour. Nous serions ravis de célébrer ce moment spécial en votre charmante compagnie.',
    'Cher/Chère {guest}, notre amour fleurit et nous voulons partager ce moment avec vous. Rejoignez-nous le {date} à {lieu} pour célébrer notre mariage. {link}',
    false,
    true,
    '{"format": "Carré 148x148mm", "papier": "Carton recyclé 280g", "impression": "Quadrichromie", "finition": "Mat", "delai": "5-7 jours ouvrés"}',
    ARRAY['Motifs floraux', 'Papier écologique', 'Enveloptes fleuries', 'Semences intégrées', 'Design unique'],
    ARRAY['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop']
),
(
    'Soirée Enchantée',
    'Élégance nocturne pour une soirée magique et inoubliable. Design sombre avec touches dorées pour un effet glamour.',
    'Soirée',
    349.00,
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=600&fit=crop',
    4.9,
    ARRAY['Soirée', 'Étoiles', 'Bleu', 'Glamour', 'Nuit'],
    'Sous un ciel étoilé et au clair de lune, nous nous unissons pour l''éternité. Avez-vous le plaisir de nous accompagner dans ce voyage magique?',
    'Magic night! {guest}, vous êtes convié(e) à notre célébration de mariage le {date} à {lieu}. Soirée enchantée garantie. Confirmez: {link}',
    true,
    true,
    '{"format": "A6 (105x148mm)", "papier": "Carton noir 300g", "impression": "Quadrichromie + dorure", "finition": "Brillant", "delai": "7-10 jours ouvrés"}',
    ARRAY['Finition dorée', 'Carton noir premium', 'Enveloppes nuit', 'Effet spécial', 'Design exclusif'],
    ARRAY['https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1459749411171-0485219174d7?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1478760329108-e5c319c82533?w=800&h=600&fit=crop']
),
(
    'Tropical Paradise',
    'Évasion tropicale pour un mariage exotique et coloré. Feuilles de palmier et couleurs vives pour une ambiance festive.',
    'Tropical',
    279.00,
    'https://images.unsplash.com/photo-1540202404-1c8182e106d9?w=800&h=600&fit=crop',
    4.6,
    ARRAY['Tropical', 'Exotique', 'Couleurs', 'Vacances', 'Été'],
    'Laissez-vous emporter par une vague de bonheur tropical! Nous vous invitons à célébrer notre amour sous le soleil des tropiques.',
    'Aloha {guest}! 🌺 Notre mariage tropical aura lieu le {date} à {lieu}. Préparez-vous à danser sous les palmiers! RSVP: {link}',
    false,
    true,
    '{"format": "A5 (148x210mm)", "papier": "Carton texturé 300g", "impression": "Quadrichromie", "finition": "Mat", "delai": "6-8 jours ouvrés"}',
    ARRAY['Motifs tropicaux', 'Papier texturé', 'Enveloppes colorées', 'Design original', 'Ambiance festive'],
    ARRAY['https://images.unsplash.com/photo-1540202404-1c8182e106d9?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop']
),
(
    'Vintage Chic',
    'Charme d''antan revisité avec une touche moderne. Typographie rétro et motifs délicats pour un look nostalgique.',
    'Vintage',
    329.00,
    'https://images.unsplash.com/photo-1519227420374-41849ace9ad1?w=800&h=600&fit=crop',
    4.8,
    ARRAY['Vintage', 'Rétro', 'Élégance', 'Nostalgie', 'Classique'],
    'Comme les belles histoires d''amour qui traversent le temps, la nôtre mérite d''être célébrée avec élégance et tendresse.',
    'Cher/Chère {guest}, avec le charme d''autrefois, nous vous invitons à notre mariage le {date} à {lieu}. Votre présence est un trésor. {link}',
    false,
    true,
    '{"format": "A6 (105x148mm)", "papier": "Carton parchemin 300g", "impression": "Quadrichromie", "finition": "Satiné", "delai": "5-7 jours ouvrés"}',
    ARRAY['Effet parchemin', 'Typographie rétro', 'Enveloppes kraft', 'Finition satinée', 'Design authentique'],
    ARRAY['https://images.unsplash.com/photo-1519227420374-41849ace9ad1?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1515372039744-b8f2a3b412bb?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1517021897933-0e0319cfbc28?w=800&h=600&fit=crop']
);

-- Commentaire sur la migration
COMMENT ON TABLE invitation_models IS 'Modèles d''invitations de mariage';
COMMENT ON TABLE model_orders IS 'Commandes de modèles par les organisateurs';
COMMENT ON TABLE model_favorites IS 'Favoris des modèles par les organisateurs';
