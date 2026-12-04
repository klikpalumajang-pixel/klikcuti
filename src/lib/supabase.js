import { createClient } from '@supabase/supabase-js'

const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (typeof process !== 'undefined' && process.env ? process.env : {})
const supabaseUrl = (env.VITE_SUPABASE_URL || '').trim()
const supabaseAnonKey = (
  env.VITE_SUPABASE_ANON_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim()

export const isDemoMode = () => env.VITE_DEMO_MODE === 'true'

export const isSupabaseConfigured = () => {
  if (env.VITE_SUPABASE_OFFLINE === 'true' || isDemoMode()) return false
  return (
    typeof supabaseUrl === 'string' &&
    supabaseUrl.startsWith('https://') &&
    typeof supabaseAnonKey === 'string' &&
    supabaseAnonKey.length > 20
  )
}

// Inisialisasi client Supabase
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export { supabaseUrl, supabaseAnonKey }
