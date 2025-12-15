# CAN Morocco 2025 Hub - Plateforme PFE

Projet PFE complet pour la gestion de la Coupe d'Afrique des Nations 2025 au Maroc.

## 🎯 Description

Plateforme web complète avec gestion des candidatures de bénévoles, dashboard administrateur fonctionnel, authentification et chatbot IA informatif.

## 🛠️ Technologies utilisées

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **UI**: Tailwind CSS, Radix UI, shadcn/ui
- **Chatbot**: OpenAI API (GPT-4o-mini)
- **Déploiement**: Vercel (recommandé)

## 📋 Fonctionnalités

### ✅ Formulaire de candidature bénévoles
- Formulaire complet avec validation
- Upload de CV (PDF) vers Supabase Storage
- Enregistrement des données dans la base de données
- Message de confirmation

### ✅ Dashboard Admin
- Authentification sécurisée avec Supabase Auth
- Liste complète des candidatures avec recherche et filtres
- Statistiques en temps réel
- Gestion des statuts (nouveau, accepté, refusé)
- Téléchargement des CV
- Suppression de candidatures
- Page de détails pour chaque candidature

### ✅ Chatbot IA (Assad)
- Chatbot multilingue (Français, Arabe, Darija, Anglais)
- Base de connaissances (table chatbot_knowledge)
- Intégration OpenAI pour les questions non trouvées
- Interface utilisateur moderne

## 🚀 Installation

### Prérequis
- Node.js 18+ et npm/pnpm
- Compte Supabase
- Compte OpenAI (pour le chatbot)

### 1. Cloner le projet

\`\`\`bash
git clone <repository-url>
cd can2025-vf-main
\`\`\`

### 2. Installer les dépendances

\`\`\`bash
npm install
# ou
pnpm install
\`\`\`

### 3. Configuration Supabase

#### Créer un projet Supabase
1. Allez sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Notez votre URL et vos clés API

#### Créer les tables
1. Dans le dashboard Supabase, allez dans SQL Editor
2. Exécutez le script `scripts/002-create-can2025-schema.sql`
3. Cela crée les tables suivantes:
   - `applications` (candidatures bénévoles)
   - `admins` (administrateurs)
   - `chatbot_knowledge` (base de connaissances)

#### Créer un bucket pour les CV
1. Dans Storage, créez un bucket nommé `cvs`
2. Configurez les politiques:
   - **Public access**: Activé pour la lecture
   - **Upload**: Permettre l'insertion publique (pour le formulaire)

#### Créer un compte admin
1. Dans Authentication, créez un utilisateur
2. Dans SQL Editor, exécutez:
   \`\`\`sql
   INSERT INTO admins (id, email, role)
   VALUES ('uuid-de-l-utilisateur', 'admin@can2025.ma', 'admin');
   \`\`\`

### 4. Configuration des variables d'environnement

Créez un fichier `.env.local` à la racine:

\`\`\`env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI (pour le chatbot)
OPENAI_API_KEY=your-openai-api-key
\`\`\`

> **Note**: Ne commitez jamais votre fichier `.env.local` ! Il contient des clés secrètes.

### 5. Lancer le projet

\`\`\`bash
npm run dev
# ou
pnpm dev
\`\`\`

Le projet sera accessible sur [http://localhost:3000](http://localhost:3000)

## 📁 Structure du projet

\`\`\`
can2025-vf-main/
├── app/                      # App Router Next.js
│   ├── admin/               # Pages admin (protégées)
│   │   ├── volunteers/      # Gestion bénévoles
│   │   └── [id]/           # Détails candidature
│   ├── api/                 # API Routes
│   │   └── chat/           # API Chatbot
│   ├── login/              # Page de connexion
│   ├── volunteers/         # Page publique candidature
│   └── page.tsx            # Page d'accueil
├── components/             # Composants React
│   ├── admin/             # Composants admin
│   ├── auth/              # Composants authentification
│   ├── chat/              # Composants chatbot
│   ├── volunteers/        # Composants bénévoles
│   └── ui/                # Composants UI (shadcn)
├── lib/                   # Utilitaires
│   ├── supabase.ts        # Client Supabase
│   └── utils.ts           # Utilitaires généraux
├── scripts/               # Scripts SQL
│   └── 002-create-can2025-schema.sql
└── public/                # Fichiers statiques
\`\`\`

## 🗄️ Base de données

### Table: applications
Stocke les candidatures de bénévoles.

| Colonne | Type | Description |
|---------|------|-------------|
| id | BIGINT | ID unique (auto) |
| prenom | TEXT | Prénom |
| nom | TEXT | Nom |
| email | TEXT | Email |
| telephone | TEXT | Téléphone |
| date_naissance | DATE | Date de naissance |
| nationalite | TEXT | Nationalité |
| ville | TEXT | Ville de préférence |
| cv_url | TEXT | URL du CV dans Storage |
| status | TEXT | Statut (new, accepted, rejected) |
| created_at | TIMESTAMPTZ | Date de création |
| updated_at | TIMESTAMPTZ | Date de mise à jour |

### Table: admins
Gestionnaires du système.

| Colonne | Type | Description |
|---------|------|-------------|
| id | UUID | ID utilisateur (référence auth.users) |
| email | TEXT | Email admin |
| role | TEXT | Rôle (admin, super_admin) |

### Table: chatbot_knowledge
Base de connaissances pour le chatbot.

| Colonne | Type | Description |
|---------|------|-------------|
| id | BIGINT | ID unique |
| question | TEXT | Question |
| answer | TEXT | Réponse |
| language | TEXT | Langue (fr, ar, en, darija) |
| category | TEXT | Catégorie |

## 🔐 Authentification

L'authentification utilise Supabase Auth:
- Les admins doivent être créés dans `auth.users` (Supabase Dashboard)
- Leurs IDs doivent être ajoutés dans la table `admins`
- L'accès aux pages `/admin/*` est protégé

### Créer un admin
1. Créez un utilisateur dans Supabase Authentication
2. Copiez son UUID
3. Exécutez:
   \`\`\`sql
   INSERT INTO admins (id, email, role)
   VALUES ('uuid-utilisateur', 'email@example.com', 'admin');
   \`\`\`

## 🤖 Chatbot

Le chatbot Assad fonctionne en deux étapes:
1. **Recherche dans la base de connaissances**: Si une question similaire existe, utilise la réponse stockée
2. **OpenAI API**: Sinon, génère une réponse avec GPT-4o-mini

### Ajouter des connaissances
\`\`\`sql
INSERT INTO chatbot_knowledge (question, answer, language, category)
VALUES ('Question?', 'Réponse', 'fr', 'category');
\`\`\`

## 🧪 Tests

### Test du formulaire
1. Allez sur `/volunteers`
2. Remplissez le formulaire
3. Téléchargez un CV (PDF)
4. Soumettez
5. Vérifiez dans Supabase Dashboard > Table Editor > applications

### Test de l'admin
1. Connectez-vous sur `/login`
2. Accédez à `/admin`
3. Vérifiez les statistiques
4. Allez sur `/admin/volunteers`
5. Testez les actions: voir, télécharger CV, changer statut, supprimer

### Test du chatbot
1. Cliquez sur le bouton chat (mascotte Assad)
2. Posez des questions sur la CAN 2025
3. Testez en différentes langues

## 🚀 Déploiement

### Vercel (recommandé)

1. Poussez votre code sur GitHub
2. Importez le projet dans Vercel
3. Configurez les variables d'environnement dans Vercel
4. Déployez !

### Variables d'environnement Vercel
Ajoutez toutes les variables de `.env.local` dans les paramètres Vercel.

## 📝 Notes importantes

- ⚠️ Le `SUPABASE_SERVICE_ROLE_KEY` doit rester secret (uniquement côté serveur)
- ⚠️ Configurez les RLS policies dans Supabase selon vos besoins de sécurité
- ⚠️ Le bucket `cvs` doit avoir les bonnes permissions pour l'upload public

## 🎓 Présentation PFE

Ce projet est conçu pour une présentation PFE. Toutes les fonctionnalités sont réelles et fonctionnelles:
- ✅ Pas de données fictives
- ✅ Toutes les actions sont persistées
- ✅ Architecture simple et explicable
- ✅ Code propre et commenté

## 👨‍💻 Auteur

Ayoub Achmaoui

## 📄 License

Ce projet est un projet PFE.

## 🆘 Support

Pour toute question:
1. Vérifiez les logs dans la console du navigateur
2. Vérifiez les logs Supabase
3. Vérifiez les logs Vercel (si déployé)

---

**Bon courage pour votre présentation PFE ! 🎉**
#   M a r o c - 2 0 2 5  
 #   M a r o c - 2 0 2 5  
 