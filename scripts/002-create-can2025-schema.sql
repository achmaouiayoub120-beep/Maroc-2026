-- CAN 2025 Database Schema - Tables principales pour le PFE
-- Ce script crée les tables nécessaires pour le système complet

-- Table: applications (Candidatures bénévoles)
CREATE TABLE IF NOT EXISTS applications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  prenom TEXT NOT NULL,
  nom TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT NOT NULL,
  date_naissance DATE NOT NULL,
  nationalite TEXT NOT NULL,
  ville TEXT NOT NULL,
  cv_url TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les recherches fréquentes
CREATE INDEX IF NOT EXISTS idx_applications_email ON applications(email);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_ville ON applications(ville);

-- Table: admins (Gestionnaires du système)
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les admins
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
CREATE INDEX IF NOT EXISTS idx_admins_role ON admins(role);

-- Table: chatbot_knowledge (Base de connaissances pour le chatbot)
CREATE TABLE IF NOT EXISTS chatbot_knowledge (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  language TEXT DEFAULT 'fr' CHECK (language IN ('fr', 'ar', 'en', 'darija')),
  category TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les recherches dans la base de connaissances
CREATE INDEX IF NOT EXISTS idx_chatbot_knowledge_question ON chatbot_knowledge USING gin(to_tsvector('french', question));
CREATE INDEX IF NOT EXISTS idx_chatbot_knowledge_language ON chatbot_knowledge(language);
CREATE INDEX IF NOT EXISTS idx_chatbot_knowledge_category ON chatbot_knowledge(category);

-- Activer Row Level Security (RLS)
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_knowledge ENABLE ROW LEVEL SECURITY;

-- RLS Policies pour applications
-- Tout le monde peut insérer (pour le formulaire public)
CREATE POLICY "Public can insert applications" ON applications
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Seuls les admins peuvent lire toutes les candidatures
CREATE POLICY "Admins can view all applications" ON applications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins 
      WHERE admins.id = auth.uid()
    )
  );

-- Seuls les admins peuvent mettre à jour
CREATE POLICY "Admins can update applications" ON applications
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins 
      WHERE admins.id = auth.uid()
    )
  );

-- Seuls les admins peuvent supprimer
CREATE POLICY "Admins can delete applications" ON applications
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins 
      WHERE admins.id = auth.uid()
    )
  );

-- RLS Policies pour admins
-- Les admins peuvent voir leur propre profil
CREATE POLICY "Admins can view own profile" ON admins
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- RLS Policies pour chatbot_knowledge
-- Tout le monde peut lire (pour le chatbot public)
CREATE POLICY "Public can read chatbot knowledge" ON chatbot_knowledge
  FOR SELECT
  TO public
  USING (true);

-- Seuls les admins peuvent insérer/modifier
CREATE POLICY "Admins can manage chatbot knowledge" ON chatbot_knowledge
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins 
      WHERE admins.id = auth.uid()
    )
  );

-- Fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers pour mettre à jour updated_at
CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chatbot_knowledge_updated_at BEFORE UPDATE ON chatbot_knowledge
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insertion de données initiales pour chatbot_knowledge
INSERT INTO chatbot_knowledge (question, answer, language, category) VALUES
('Qu''est-ce que la CAN 2025 ?', 'La CAN 2025 (Coupe d''Afrique des Nations 2025) est la 35ème édition du championnat d''Afrique de football organisé par la CAF. Elle se déroule au Maroc du 21 décembre 2025 au 18 janvier 2026 avec 24 équipes nationales.', 'fr', 'general'),
('ما هي بطولة كأس الأمم الأفريقية 2025؟', 'كأس الأمم الأفريقية 2025 هي النسخة الخامسة والثلاثين من بطولة أفريقيا لكرة القدم التي تنظمها الاتحاد الأفريقي لكرة القدم. تقام في المغرب من 21 ديسمبر 2025 إلى 18 يناير 2026 بمشاركة 24 منتخباً وطنياً.', 'ar', 'general'),
('What is CAN 2025?', 'CAN 2025 (Africa Cup of Nations 2025) is the 35th edition of the Africa football championship organized by CAF. It takes place in Morocco from December 21, 2025 to January 18, 2026 with 24 national teams.', 'en', 'general'),
('Wach hiya CAN 2025?', 'CAN 2025 hiya l''tournoi dial l''Africa dyal football, fiha 24 équipe, w ghadi tkon f Maroc men 21 décembre 2025 l 18 janvier 2026.', 'darija', 'general'),
('Quand a lieu la CAN 2025 ?', 'La CAN 2025 se déroule du 21 décembre 2025 au 18 janvier 2026 au Maroc.', 'fr', 'dates'),
('متى تقام كأس الأمم الأفريقية 2025؟', 'تقام كأس الأمم الأفريقية 2025 في المغرب من 21 ديسمبر 2025 إلى 18 يناير 2026.', 'ar', 'dates'),
('Où se déroule la CAN 2025 ?', 'La CAN 2025 se déroule au Maroc dans 6 villes : Casablanca, Rabat, Marrakech, Tanger, Fès et Agadir.', 'fr', 'location'),
('أين تقام كأس الأمم الأفريقية 2025؟', 'تقام كأس الأمم الأفريقية 2025 في المغرب في 6 مدن: الدار البيضاء والرباط ومراكش وطنجة وفاس وأكادير.', 'ar', 'location'),
('Quelles sont les villes hôtes ?', 'Les 6 villes hôtes de la CAN 2025 sont : Casablanca (Stade Mohammed V), Rabat (Complexe Prince Moulay Abdellah), Marrakech (Grand Stade), Tanger (Grand Stade), Fès (Complexe Sportif) et Agadir (Grand Stade).', 'fr', 'location'),
('Comment devenir bénévole ?', 'Pour devenir bénévole, remplissez le formulaire de candidature sur notre site. Nous recherchons des bénévoles pour l''accueil, la sécurité, le transport, les médias, les services médicaux et la logistique. Les bénévoles reçoivent un uniforme officiel, des repas, un certificat et un accès aux matchs.', 'fr', 'volunteering'),
('كيف أصبح متطوعاً؟', 'لتصبح متطوعاً، املأ نموذج الطلب على موقعنا. نبحث عن متطوعين للترحيب والأمن والنقل ووسائل الإعلام والخدمات الطبية واللوجستيات. يتلقى المتطوعون زيً رسمياً ووجبات وشهادة ووصولاً للمباريات.', 'ar', 'volunteering'),
('Quels sont les prix des billets ?', 'Les prix des billets sont : Catégorie 3 : 50 MAD, Catégorie 2 : 100 MAD, Catégorie 1 : 200 MAD, VIP : 500 MAD.', 'fr', 'tickets'),
('كم سعر التذاكر؟', 'أسعار التذاكر: الفئة الثالثة: 50 درهماً، الفئة الثانية: 100 درهم، الفئة الأولى: 200 درهم، فئة المتميزين: 500 درهم.', 'ar', 'tickets'),
('Chhal taman d les billets?', 'Taman d les billets: Catégorie 3: 50 dirham, Catégorie 2: 100 dirham, Catégorie 1: 200 dirham, VIP: 500 dirham.', 'darija', 'tickets')
ON CONFLICT DO NOTHING;

-- Commentaires pour documentation
COMMENT ON TABLE applications IS 'Stocke les candidatures de bénévoles pour la CAN 2025';
COMMENT ON TABLE admins IS 'Gestionnaires et administrateurs du système';
COMMENT ON TABLE chatbot_knowledge IS 'Base de connaissances pour le chatbot Assad';

COMMENT ON COLUMN applications.status IS 'Statut de la candidature: new, accepted, rejected';
COMMENT ON COLUMN chatbot_knowledge.language IS 'Langue de la question/réponse: fr, ar, en, darija';

