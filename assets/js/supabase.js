/**
 * AI-tech Voice — Supabase Client Configuration
 * Only use your PUBLIC anon key here. NEVER expose your service_role key in frontend code.
 */

const SUPABASE_CONFIG = {
  url: "https://jlrgcpypklvkegzgxsbj.supabase.co",
  anonKey: "sb_publishable_xAjL9biF-EnjcExiDdWfsw_tYAy6T3s",
};

function isSupabaseConfigured() {
  return (
    SUPABASE_CONFIG.url.startsWith("https://") &&
    !SUPABASE_CONFIG.url.includes("jlrgcpypklvkegzgxsbj") &&
    SUPABASE_CONFIG.anonKey &&
    !SUPABASE_CONFIG.anonKey.includes("sb_publishable_xAjL9biF-EnjcExiDdWfsw_tYAy6T3s")
  );
}

// Initialize global client using the official Supabase CDN script
window.aiVoiceConfig = {
  isConfigured: isSupabaseConfigured(),
  url: SUPABASE_CONFIG.url,
};

window.supabaseClient =
  window.supabase && isSupabaseConfigured()
    ? window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;