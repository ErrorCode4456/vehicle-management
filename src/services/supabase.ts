import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = (import.meta as any).env.VITE_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || ''

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn('⚠️  Supabase environment variables not set. Auth and database features will not work.')
  console.warn('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
