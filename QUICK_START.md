# 🚀 Guide de démarrage rapide

## Étape 1: Configuration Supabase (10 minutes)

### 1.1 Créer un projet Supabase
1. Allez sur [supabase.com](https://supabase.com)
2. Créez un compte ou connectez-vous
3. Cliquez sur "New Project"
4. Choisissez un nom, un mot de passe pour la base de données
5. Attendez que le projet soit créé

### 1.2 Créer les tables
1. Dans le dashboard Supabase, allez dans **SQL Editor**
2. Cliquez sur **New Query**
3. Copiez-collez le contenu de `scripts/002-create-can2025-schema.sql`
4. Cliquez sur **Run** (ou F5)
5. Vérifiez que les tables sont créées dans **Table Editor**

### 1.3 Créer le bucket pour les CV
1. Allez dans **Storage**
2. Cliquez sur **New bucket**
3. Nom: `cvs`
4. Cochez **Public bucket**
5. Cliquez sur **Create bucket**
6. (Optionnel) Exécutez `scripts/003-setup-storage.sql` pour les politiques avancées

### 1.4 Créer un compte admin
1. Allez dans **Authentication > Users**
2. Cliquez sur **Add user > Create new user**
3. Entrez un email et un mot de passe
4. Copiez l'UUID de l'utilisateur créé
5. Allez dans **SQL Editor** et exécutez:
   ```sql
   INSERT INTO admins (id, email, role)
   VALUES ('UUID-COPIÉ', 'email@example.com', 'admin');
   ```

### 1.5 Récupérer les clés API
1. Allez dans **Settings > API**
2. Copiez:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ (gardez-le secret !)

## Étape 2: Configuration OpenAI (5 minutes)

1. Allez sur [platform.openai.com](https://platform.openai.com)
2. Créez un compte ou connectez-vous
3. Allez dans **API Keys**
4. Cliquez sur **Create new secret key**
5. Copiez la clé → `OPENAI_API_KEY`

## Étape 3: Configuration locale (5 minutes)

1. À la racine du projet, créez `.env.local`
2. Ajoutez les variables (voir `ENV_SETUP.md`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx
OPENAI_API_KEY=sk-xxx
```

## Étape 4: Installation et lancement (2 minutes)

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000)

## ✅ Test rapide

### Test 1: Formulaire de candidature
1. Allez sur `/volunteers`
2. Remplissez le formulaire
3. Téléchargez un PDF (test)
4. Soumettez
5. Vérifiez dans Supabase > Table Editor > applications

### Test 2: Connexion admin
1. Allez sur `/login`
2. Connectez-vous avec l'email et mot de passe créés
3. Vous devriez être redirigé vers `/admin`

### Test 3: Dashboard admin
1. Vérifiez que vous voyez les statistiques
2. Allez sur `/admin/volunteers`
3. Vérifiez que votre candidature apparaît
4. Testez les actions: voir, télécharger CV, changer statut

### Test 4: Chatbot
1. Cliquez sur la mascotte Assad (coin inférieur droit)
2. Posez: "Qu'est-ce que la CAN 2025 ?"
3. Testez en différentes langues

## 🎯 Prêt pour la présentation !

Votre projet est maintenant fonctionnel et prêt à être présenté.

## 🆘 Problèmes courants

### Erreur "Missing Supabase environment variables"
→ Vérifiez que `.env.local` existe et contient toutes les variables

### Erreur 401 lors de la connexion
→ Vérifiez que l'utilisateur existe dans `auth.users` ET dans la table `admins`

### Les CV ne s'uploadent pas
→ Vérifiez que le bucket `cvs` existe et est public
→ Vérifiez les politiques RLS dans Storage

### Le chatbot ne répond pas
→ Vérifiez que `OPENAI_API_KEY` est correcte
→ Vérifiez vos crédits OpenAI

---

**Besoin d'aide ?** Consultez le [README.md](README.md) complet.

