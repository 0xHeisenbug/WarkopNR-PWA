/**
 * File ini dibuat untuk: Menyediakan helper tunggal (DRY) yang mendeteksi URL Supabase berbasis localtunnel (`.loca.lt`) dan menyuntikkan header bypass halaman peringatan.
 * Hubungan modul: Digunakan oleh client.js, server.js, proxy.js, dan network.js saat menginisialisasi klien atau memeriksa health Supabase.
 */

/**
 * Mengembalikan header HTTP `bypass-tunnel-reminder` apabila URL Supabase memakai domain tunnel (`loca.lt` atau `ngrok`).
 * Tidak dikirim ke domain `.supabase.co` atau `localhost` agar tidak memicu kegagalan CORS preflight di browser.
 * @param {string|undefined} supabaseUrl URL target endpoint Supabase.
 * @returns {Record<string, string>|undefined} Objek header bypass khusus URL tunnel, atau undefined.
 */
export function getSupabaseGlobalHeaders(supabaseUrl) {
  if (typeof supabaseUrl !== "string") return undefined;
  const normalized = supabaseUrl.toLowerCase();
  if (normalized.includes("loca.lt") || normalized.includes("ngrok")) {
    return {
      "bypass-tunnel-reminder": "true",
    };
  }
  return undefined;
}
