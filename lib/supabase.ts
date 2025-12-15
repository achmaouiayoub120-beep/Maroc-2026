import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Client pour usage côté client (browser)
export function createBrowserClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

// Client pour usage côté serveur (server components, API routes)
export function createServerClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

// Client admin avec service role key (uniquement côté serveur, API routes)
export function createAdminClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase admin environment variables')
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

// Types pour les tables
export interface Application {
  id: number
  prenom: string
  nom: string
  email: string
  telephone: string
  date_naissance: string
  nationalite: string
  ville: string
  cv_url: string | null
  status: 'new' | 'accepted' | 'rejected'
  created_at: string
  updated_at: string
}

export interface Admin {
  id: string
  email: string
  role: 'admin' | 'super_admin'
  created_at: string
  updated_at: string
}

export interface ChatbotKnowledge {
  id: number
  question: string
  answer: string
  language: 'fr' | 'ar' | 'en' | 'darija'
  category: string | null
  created_at: string
  updated_at: string
}

