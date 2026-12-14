/**
 * File ini dibuat untuk: Memeriksa keterjangkauan aktual server Supabase (anti captive portal / false-positive Wi-Fi lokal).
 * Hubungan modul: Digunakan oleh use-network-sync.js dan sync-engine.js sebelum melakukan sinkronisasi antrean transaksi.
 */

import { getSupabaseGlobalHeaders } from "@/lib/supabase/tunnel";

let lastHealthCheck = 0;
let lastHealthResult = false;
const HEALTH_CACHE_TTL_MS = 4000; // Cache 4 detik untuk mencegah spam ping

/**
 * Memeriksa apakah cloud Supabase benar-benar dapat diakses melalui endpoint health
 * @param {number} [timeoutMs=3500] Batas waktu pemeriksaan
 * @param {boolean} [force=false] Jika true, lewati cache TTL dan lakukan ping langsung
 * @returns {Promise<boolean>}
 */
export async function checkSupabaseHealth(timeoutMs = 3500, force = false) {
  // 1. Cek navigator.onLine peramban jika tersedia sebagai boolean
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.onLine === "boolean" &&
    !navigator.onLine
  ) {
    lastHealthResult = false;
    return false;
  }

  // 2. Debouncing: Gunakan hasil terbaru jika jarak panggilan < 4 detik dan tidak dipaksa
  const now = Date.now();
  if (!force && (now - lastHealthCheck < HEALTH_CACHE_TTL_MS)) {
    return lastHealthResult;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl) {
    lastHealthResult = false;
    return false;
  }

  // Ping /auth/v1/health dengan apikey (Authorization Bearer hanya untuk key JWT eyJ..., bukan sb_publishable_)
  const normalizedUrl = supabaseUrl.replace(/\/+$/, "");
  const targetUrl = `${normalizedUrl}/auth/v1/health`;
  const tunnelHeaders = getSupabaseGlobalHeaders(normalizedUrl);
  const isJwtAnonKey = typeof supabaseAnonKey === "string" && supabaseAnonKey.startsWith("eyJ");
  const headers = {
    ...(supabaseAnonKey
      ? {
          apikey: supabaseAnonKey,
          ...(isJwtAnonKey ? { Authorization: `Bearer ${supabaseAnonKey}` } : {}),
        }
      : {}),
    ...(tunnelHeaders || {}),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
      ...(Object.keys(headers).length > 0 ? { headers } : {}),
    });

    clearTimeout(timer);
    // Server Supabase terjangkau bila merespons HTTP < 500 (termasuk 200/401/404); hanya 5xx atau network error yang dianggap offline
    const isReachable = res.ok || res.status === 401 || res.status === 404 || res.status < 500;
    lastHealthCheck = Date.now();
    lastHealthResult = isReachable;
    return isReachable;
  } catch {
    clearTimeout(timer);
    lastHealthCheck = Date.now();
    lastHealthResult = false;
    return false;
  }
}

/**
 * Mengambil ringkasan status konektivitas ganda
 * @returns {Promise<{ isNetworkConnected: boolean, isCloudReachable: boolean }>}
 */
export async function getNetworkState() {
  const isNetworkConnected =
    typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
      ? navigator.onLine
      : true;
  if (!isNetworkConnected) {
    return { isNetworkConnected: false, isCloudReachable: false };
  }

  const isCloudReachable = await checkSupabaseHealth();
  return { isNetworkConnected, isCloudReachable };
}
