# Configuration des variables d'environnement

Créez un fichier `.env.local` à la racine du projet avec le contenu suivant:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI API (for Chatbot)
OPENAI_API_KEY=your-openai-api-key

# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Où trouver ces valeurs ?

### Supabase
1. Allez sur votre projet Supabase
2. Settings > API
3. Copiez:
   - `NEXT_PUBLIC_SUPABASE_URL`: Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: anon public key
   - `SUPABASE_SERVICE_ROLE_KEY`: service_role key (⚠️ gardez-le secret !)

### OpenAI
1. Allez sur [platform.openai.com](https://platform.openai.com)
2. API Keys
3. Créez une nouvelle clé et copiez-la

**⚠️ Important**: Ne commitez jamais votre fichier `.env.local` ! Il est déjà dans `.gitignore`.

