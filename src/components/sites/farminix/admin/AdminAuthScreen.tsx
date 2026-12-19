"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  UserRound,
} from "lucide-react";
import { SITE_HEADER_CONFIG } from "@/lib/farminix/data";

export function AdminAuthScreen({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onLogin(email, password);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please retry."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-auth">
      <main className="admin-auth-main">
        <Link href="/" className="admin-auth-back">
          <ArrowLeft size={15} /> Back to store
        </Link>

        <div className="admin-auth-card">
          <Image
            src={SITE_HEADER_CONFIG.logoUrl}
            alt="Farminix"
            width={1141}
            height={325}
            className="admin-auth-logo"
          />
          <p className="admin-eyebrow">
            <span /> ADMIN CONSOLE
          </p>
          <h1>Sign in</h1>
          <p className="mt-1 text-xs text-[#666057]">
            Enter your admin credentials to manage the store.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="text-xs font-semibold text-[#3d3833]"
              >
                Email or username
              </label>
              <div className="admin-auth-field">
                <UserRound size={17} />
                <input
                  id="admin-email"
                  name="username"
                  autoComplete="username"
                  placeholder="Enter your admin email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="text-xs font-semibold text-[#3d3833]"
              >
                Password
              </label>
              <div className="admin-auth-field">
                <LockKeyhole size={17} />
                <input
                  id="admin-password"
                  name="password"
                  autoComplete="current-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-[#4a4640] hover:text-[#3d3833] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#c0261a] bg-[#fef2f2] px-3.5 py-2.5 text-xs font-medium text-[#c0261a]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="admin-auth-submit"
            >
              {busy ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in to your store <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#4a4640]">
            <LockKeyhole size={12} />
            Secure access for authorized administrators
          </div>
        </div>

        <footer className="text-center text-[11px] text-[#6b645c]">
          © {new Date().getFullYear()} Farminix · From farm to family.
        </footer>
      </main>
    </div>
  );
}
