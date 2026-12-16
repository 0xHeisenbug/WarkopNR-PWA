"use client";

/**
 * File ini dibuat untuk: Menampilkan bilah indikator progres tipis (3px) di bagian paling atas layar saat berpindah antar-halaman internal.
 * Hubungan modul: Dipasang di AuthenticatedLayout (src/app/(authenticated)/layout.js) dan memantau klik tautan internal serta perubahan usePathname().
 */

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Komponen Top Navigation Progress Bar berbasis React + Tailwind CSS murni (tanpa dependensi eksternal).
 * Aktif instan ketika tautan navigasi internal diklik dan otomatis selesai saat rute berubah.
 * @returns {JSX.Element|null} Bilah progres emerald di bagian atas viewport atau null saat idle.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const trickleTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const prevPathnameRef = useRef(pathname);

  const clearTimers = () => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  // Selesaikan progress bar setiap kali pathname selesai berpindah
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    clearTimers();
    const rafId = window.requestAnimationFrame(() => {
      setProgress(100);
      hideTimerRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  // Deteksi klik pada tautan internal (<a href="/...">) untuk memicu umpan balik instan < 50ms
  useEffect(() => {
    const handleDocumentClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!anchor) return;
      if (anchor.getAttribute("target") === "_blank" || anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      try {
        const targetUrl = new URL(anchor.href, window.location.href);
        if (targetUrl.origin !== window.location.origin) return;
        if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) {
          return;
        }
      } catch {
        return;
      }

      clearTimers();
      setVisible(true);
      setProgress(28);

      trickleTimerRef.current = setInterval(() => {
        setProgress((prev) => (prev < 86 ? Math.min(86, prev + Math.max(4, (86 - prev) * 0.22)) : prev));
      }, 140);
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      clearTimers();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[9998] h-[3px] pointer-events-none bg-emerald-500/15"
    >
      <div
        className="h-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-[#8B5E34] shadow-[0_0_8px_rgba(16,185,129,0.55)] transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress >= 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
