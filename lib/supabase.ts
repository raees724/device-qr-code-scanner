import { createClient } from '@supabase/supabase-js'

// These are public, browser-safe values (the publishable/anon key is designed
// to be exposed to the client). We read from env first and fall back to the
// project's configured values so the app works out of the box.
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  'https://tqvfvllhrvyddmycreuf.supabase.co'

const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  'sb_publishable_KVTYBqguB2I607OxkcpzBg_LyK3TYVU'

export const supabase = createClient(supabaseUrl, supabaseKey)
