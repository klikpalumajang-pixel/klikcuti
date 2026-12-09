import { createClient } from '@supabase/supabase-js'

const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (typeof process !== 'undefined' && process.env ? process.env : {})

export const isDemoMode = () => {
  if (env.VITE_DEMO_MODE === 'true') return true
  if (
    typeof window !== 'undefined' &&
    /^klikcuti-demo([.-]|$)/i.test(window.location?.hostname || '')
  ) {
    return true
  }
  return false
}

const demoBuild = env.VITE_DEMO_MODE === 'true'
const supabaseUrl = demoBuild ? '' : (env.VITE_SUPABASE_URL || '').trim()
const supabaseAnonKey = demoBuild
  ? ''
  : (
      env.VITE_SUPABASE_ANON_KEY ||
      env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      ''
    ).trim()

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
