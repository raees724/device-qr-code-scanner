import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

// Singleton browser client so the whole app shares one authenticated session
// (cookie-based auth via @supabase/ssr).
let client: SupabaseClient | undefined

export const supabase: SupabaseClient = (() => {
  if (!client) client = createClient()
  return client
})()
