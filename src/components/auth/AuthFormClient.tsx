"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";

interface AuthFormClientProps {
  mode: "login" | "register";
  nextPath?: string;
}

export function AuthFormClient({ mode, nextPath }: AuthFormClientProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Autentikasi gagal.");
        return;
      }

      const fallback = data.user?.role === "ADMIN" ? "/admin" : "/library";
      const destination =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : fallback;
      window.location.assign(destination);
    } catch {
      setError("Terjadi gangguan jaringan saat autentikasi.");
    } finally {
      setLoading(false);
    }
  }

  function fillQuickAccount(type: "buyer" | "admin") {
    if (type === "admin") {
      setEmail("admin@nexapip.id");
      setPassword("AdminNP!2026");
    } else {
      setEmail("trader@nexapip.id");
      setPassword("TraderNP!2026");
    }
    setError(null);
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[#242923] bg-[#101210] p-6 shadow-2xl sm:p-8">
      <div className="flex items-start gap-3">
        <BrandMark size={44} variant="badge" className="text-[#F4F6F4]" />
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#F4F6F4]">
            {mode === "login" ? "Masuk ke NexaPip" : "Buat Akun NexaPip"}
          </h1>
          <p className="text-xs text-[#8E958E]">
            {mode === "login"
              ? "Akses Koleksi Saya (.ex5), riwayat pembelian, atau Studio NexaPip."
              : "Mulai belanja Expert Advisor MetaTrader 5 sekali beli (lifetime)."}
          </p>
        </div>
      </div>

      {mode === "login" && (
        <div className="mt-5 rounded-xl border border-[#1F231F] bg-[#0B0C0B] p-3.5">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C8F970]">
            Akun Akses Cepat (Siap Uji)
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillQuickAccount("buyer")}
              className="min-w-0 rounded-lg border border-[#2D332C] bg-[#161916] px-2.5 py-2 text-left text-xs transition-colors hover:border-[#C8F970]/65"
            >
              <div className="truncate font-semibold text-[#C8F970]">Pembeli Trader</div>
              <div className="truncate font-mono text-[11px] text-[#8E958E]">
                trader@nexapip.id
              </div>
            </button>
            <button
              type="button"
              onClick={() => fillQuickAccount("admin")}
              className="min-w-0 rounded-lg border border-amber-400/35 bg-[#1B170A] px-2.5 py-2 text-left text-xs transition-colors hover:border-amber-400/70"
            >
              <div className="flex items-center gap-1 font-semibold text-amber-300">
                <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">Admin Studio</span>
              </div>
              <div className="truncate font-mono text-[11px] text-[#8E958E]">
                admin@nexapip.id
              </div>
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === "register" && (
          <div>
            <label htmlFor="auth-name" className="block text-xs font-medium text-[#C3C8C2]">
              Nama Lengkap
            </label>
            <span id="name-hint" className="block text-[11px] text-[#8E958E]">
              Minimal 2 karakter.
            </span>
            <input
              id="auth-name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              aria-describedby="name-hint"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Budi Santoso"
              className="nx-input mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
            />
            <p className="nx-field-error mt-1 text-xs text-red-400">
              Kesalahan: Masukkan nama minimal 2 karakter.
            </p>
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-medium text-[#C3C8C2]">
            Alamat Email
          </label>
          <span id="email-hint" className="block text-[11px] text-[#8E958E]">
            Format: nama@domain.id
          </span>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            aria-describedby="email-hint"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="trader@nexapip.id"
            className="nx-input mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
          />
          <p className="nx-field-error mt-1 text-xs text-red-400">
            Kesalahan: Masukkan alamat email yang valid (mis. nama@domain.id).
          </p>
        </div>

        <div>
          <label htmlFor="auth-pass" className="block text-xs font-medium text-[#C3C8C2]">
            Kata Sandi
          </label>
          {mode === "register" && (
            <span id="pass-hint" className="block text-[11px] text-[#8E958E]">
              Minimal 8 karakter.
            </span>
          )}
          <input
            id="auth-pass"
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            aria-describedby={mode === "register" ? "pass-hint" : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="nx-input mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
          />
          <p className="nx-field-error mt-1 text-xs text-red-400">
            {mode === "register"
              ? "Kesalahan: Kata sandi minimal harus 8 karakter."
              : "Kesalahan: Kata sandi wajib diisi."}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-400/45 bg-[#2B1012] px-3 py-2 text-xs text-red-300"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F970] px-4 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94] disabled:opacity-50"
        >
          {loading
            ? "Memverifikasi..."
            : mode === "login"
            ? "Masuk Sekarang"
            : "Buat Akun NexaPip"}
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-5 border-t border-[#1F231F] pt-4 text-center text-xs text-[#8E958E]">
        {mode === "login" ? (
          <>
            Baru di NexaPip?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#C8F970] hover:text-[#D7FB94]"
            >
              Buat Akun Pembeli
            </Link>
          </>
        ) : (
          <>
            Sudah memiliki akun NexaPip?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#C8F970] hover:text-[#D7FB94]"
            >
              Masuk
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
