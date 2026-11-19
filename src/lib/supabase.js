import { createClient } from '@supabase/supabase-js'

const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (typeof process !== 'undefined' && process.env ? process.env : {})
const supabaseUrl = env.VITE_SUPABASE_URL || 'https://aprnwkeamcgivihtkacv.supabase.co'
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_LBn8Do3F_Mwkrz3fgSEIOg_ftB4ZWLR'

export const isSupabaseConfigured = () => {
  if (env.VITE_SUPABASE_OFFLINE === 'true') return false
  return (
    typeof supabaseUrl === 'string' &&
    supabaseUrl.trim().startsWith('https://') &&
    typeof supabaseAnonKey === 'string' &&
    supabaseAnonKey.trim().length > 20
  )
}

// Inisialisasi client Supabase
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export { supabaseUrl, supabaseAnonKey }
