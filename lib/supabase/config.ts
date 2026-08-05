// Public, browser-safe Supabase connection values. The publishable/anon key is
// designed to be exposed to the client. We read from env first and fall back to
// the project's configured values so the app works out of the box.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  'https://tqvfvllhrvyddmycreuf.supabase.co'

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  'sb_publishable_KVTYBqguB2I607OxkcpzBg_LyK3TYVU'
