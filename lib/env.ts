/**
 * Variabili d'ambiente pubbliche di Supabase.
 * Le chiavi vivono solo in .env.local (sviluppo) e nelle variabili di Vercel
 * (produzione): mai nel codice. Vedi README.md e .env.example.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

// Chiave "publishable" (sb_publishable_...) o, nei progetti vecchi, la "anon".
export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey,
);
