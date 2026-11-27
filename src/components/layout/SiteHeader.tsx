"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  FolderDown,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { STRATEGY_CATEGORIES } from "@/shared/brand";
import type { SessionUser } from "@/infrastructure/auth/session";
import { BrandLogo } from "./BrandMark";

interface SiteHeaderProps {
  user: SessionUser | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const catWrapRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const progressEl = progressRef.current;
    if (
      !progressEl ||
      CSS.supports("animation-timeline", "scroll()") ||
      !window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
      return;
    }

    const syncProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressEl.style.opacity = ratio > 0.01 ? "1" : "0.45";
      progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    syncProgress();
    window.addEventListener("scroll", syncProgress, { passive: true });
    return () => window.removeEventListener("scroll", syncProgress);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (catWrapRef.current && !catWrapRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setCatOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#191D19] bg-[#090A09]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-3 lg:px-8">
        {/* Kiri: Navigasi Utama Marketplace */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          <Link
            href="/"
            aria-current={isActive("/") ? "page" : undefined}
            className={`nx-nav-link rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive("/")
                ? "text-[#F4F6F4] underline decoration-[#C8F970] decoration-2 underline-offset-8"
                : "text-[#8E958E] hover:text-[#F4F6F4]"
            }`}
          >
            Beranda
          </Link>

          <Link
            href="/market"
            aria-current={isActive("/market") ? "page" : undefined}
            className={`nx-nav-link rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive("/market")
                ? "text-[#F4F6F4] underline decoration-[#C8F970] decoration-2 underline-offset-8"
                : "text-[#8E958E] hover:text-[#F4F6F4]"
            }`}
          >
            Katalog EA
          </Link>

          <div ref={catWrapRef} className="relative">
            <button
              type="button"
              aria-expanded={catOpen}
              aria-controls="header-category-menu"
              onClick={() => setCatOpen((prev) => !prev)}
              className="nx-spring-btn inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-[#8E958E] transition-colors hover:text-[#F4F6F4]"
            >
              Kategori
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  catOpen ? "rotate-180 text-[#C8F970]" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {catOpen && (
              <div
                id="header-category-menu"
                className="nx-route-swap absolute top-full left-0 mt-2 w-60 rounded-xl border border-[#242923] bg-[#101210] p-1.5 shadow-2xl"
              >
                {STRATEGY_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={cat.id === "ALL" ? "/market" : `/market?category=${cat.id}`}
                    onClick={() => setCatOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#C3C8C2] transition-colors hover:bg-[#1D211D] hover:text-[#C8F970]"
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono text-[11px] text-[#8E958E]">.ex5</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Tengah: Brand NexaPip */}
        <div className="flex items-center lg:justify-center">
          <Link
            href="/"
            aria-label="Beranda NexaPip"
            className="group inline-flex items-center rounded-lg px-1.5 py-1 transition-opacity hover:opacity-95"
          >
            <BrandLogo size="md" badge />
          </Link>
        </div>

        {/* Kanan: Koleksi Pembeli, Studio Admin, & Autentikasi */}
        <div className="hidden items-center justify-end gap-3 lg:flex">
          <Link
            href="/library"
            aria-current={isActive("/library") ? "page" : undefined}
            className={`nx-nav-link rounded-md px-2.5 py-1.5 whitespace-nowrap text-sm font-medium transition-colors ${
              isActive("/library")
                ? "text-[#C8F970] underline decoration-[#C8F970] decoration-2 underline-offset-8"
                : "text-[#8E958E] hover:text-[#F4F6F4]"
            }`}
          >
            Koleksi Saya
          </Link>

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              aria-current={isActive("/admin") ? "page" : undefined}
              className={`nx-nav-link inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 whitespace-nowrap text-sm font-medium transition-colors ${
                isActive("/admin")
                  ? "text-[#C8F970]"
                  : "text-[#C8F970]/85 hover:text-[#C8F970]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Studio
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/library"}
                className="nx-spring-btn inline-flex items-center gap-2 rounded-lg border border-[#242923] bg-[#161916] px-3 py-1.5 text-xs font-medium text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
              >
                <FolderDown className="h-3.5 w-3.5 text-[#C8F970]" aria-hidden="true" />
                <span className="max-w-[116px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="nx-spring-btn inline-flex items-center gap-1.5 rounded-lg border border-[#2D332C] bg-[#161916] px-3 py-1.5 text-xs font-medium text-[#C3C8C2] transition-colors hover:border-red-400/50 hover:text-red-300 disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="nx-spring-btn rounded-lg border border-[#2D332C] bg-[#161916] px-3.5 py-1.5 text-sm font-medium text-[#F4F6F4] transition-colors hover:border-[#C8F970]/50 hover:bg-[#1D211D]"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="nx-spring-btn nx-btn-shine rounded-lg bg-[#C8F970] px-3.5 py-1.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>

        {/* Tombol Menu Seluler */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="nx-spring-btn inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#242923] bg-[#101210] text-[#F4F6F4] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Drawer Navigasi Seluler */}
      {mobileOpen && (
        <div
          id="mobile-nav-panel"
          className="nx-route-swap border-t border-[#1F231F] bg-[#101210] px-4 py-4 lg:hidden"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {[
              { href: "/", label: "Beranda" },
              { href: "/market", label: "Katalog EA MT5" },
              { href: "/library", label: "Koleksi Saya (.ex5)" },
            ].map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#1D211D] text-[#C8F970]"
                      : "text-[#C3C8C2] hover:bg-[#161916]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#C8F970] hover:bg-[#141D0B]"
              >
                Studio NexaPip (Kelola EA)
              </Link>
            )}
          </nav>

          <div className="mt-4 border-t border-[#1F231F] pt-4">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 text-xs">
                  <div className="truncate font-semibold text-[#F4F6F4]">{user.name}</div>
                  <div className="truncate font-mono text-[#8E958E]">{user.email}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="nx-spring-btn shrink-0 rounded-lg border border-red-400/40 bg-[#2B1012] px-3 py-1.5 text-xs font-medium text-red-300"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="nx-spring-btn rounded-lg border border-[#2D332C] bg-[#161916] px-3 py-2 text-center text-sm font-medium text-[#F4F6F4]"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="nx-spring-btn nx-btn-shine rounded-lg bg-[#C8F970] px-3 py-2 text-center text-sm font-bold text-[#090A09]"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Indikator Progres Scroll Berbasis CSS Compositor */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-[2px] w-full overflow-hidden bg-transparent"
      >
        <div
          ref={progressRef}
          className="nx-scroll-progress-line h-full w-full bg-gradient-to-r from-[#C8F970]/60 via-[#C8F970] to-[#E1FFA3]"
        />
      </div>
    </header>
  );
}
