import { createClient } from '@supabase/supabase-js'

// Cookie-less client for public catalog reads (active products, categories, brands) in Server Components.
// Reading cookies forces a page to render on every request; with this client those pages can be
// cached and revalidated (ISR). Never use it for anything that depends on who is logged in.
export const supabasePublic = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
)
