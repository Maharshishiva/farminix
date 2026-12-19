"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, LogOut, X } from "lucide-react";
import { CustomerApiError } from "@/lib/farminix/customerApi";
import { SITE_HEADER_CONFIG } from "@/lib/farminix/data";
import { type AuthPromptReason, useStore } from "./StoreContext";

function AuthDialogContent({ reason }: { reason: AuthPromptReason }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const {
    user,
    closeAuthModal,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    setIsSupportOpen,
  } = useStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [notFoundError, setNotFoundError] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const switchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");
    setErrorMsg("");
    setNotFoundError(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setNotFoundError(false);

    if (mode === "register" && password !== confirmPassword) {
      setErrorMsg("The passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "register") {
        await registerCustomer({ name, email, phone, password });
      } else {
        await loginCustomer(email, password);
      }
      setPassword("");
      setConfirmPassword("");
      if (reason === "orders") {
        router.push("/orders");
      } else if (reason === "checkout") {
        router.push("/checkout");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
      setNotFoundError(
        err instanceof CustomerApiError && err.code === "ACCOUNT_NOT_FOUND"
      );
    } finally {
      setBusy(false);
    }
  };

  const subtitle =
    mode === "register"
      ? "Create an account to place orders and keep your order history in one place."
      : reason === "checkout"
        ? "Log in before placing your order. Your cart will be kept while you sign in."
        : reason === "support"
          ? "Log in to view your support requests and replies from the team."
          : reason === "orders"
            ? "Log in to view your previous orders and their latest status."
            : "Sign in with your email and password.";

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      className="customer-auth-dialog"
      aria-labelledby="customer-auth-title"
      onCancel={(e) => {
        e.preventDefault();
        closeAuthModal();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) closeAuthModal();
      }}
    >
      <div className="customer-auth-heading">
        <Image
          src={SITE_HEADER_CONFIG.logoUrl}
          alt="Farminix"
          width={1141}
          height={325}
        />
        <button
          type="button"
          aria-label="Close account modal"
          onClick={closeAuthModal}
        >
          <X size={18} />
        </button>
      </div>

      {user ? (
        <div className="customer-auth-body">
          <span className="customer-account-eyebrow">Your Farminix Account</span>
          <h2 id="customer-auth-title">{user.name}</h2>
          <p>
            {user.email} • {user.phone}
          </p>

          {errorMsg && (
            <div className="customer-auth-error" role="alert">
              <p>{errorMsg}</p>
            </div>
          )}

          <button
            type="button"
            className="store-button customer-auth-submit"
            onClick={() => {
              closeAuthModal();
              router.push("/orders");
            }}
          >
            View Order History
            <ArrowRight size={17} />
          </button>

          <button
            type="button"
            className="customer-auth-secondary"
            onClick={() => {
              closeAuthModal();
              setIsSupportOpen(true);
            }}
          >
            Customer Support
          </button>

          <button
            type="button"
            className="customer-auth-secondary"
            disabled={busy}
            onClick={async () => {
              setErrorMsg("");
              setBusy(true);
              try {
                await logoutCustomer();
              } catch (err) {
                setErrorMsg(
                  err instanceof Error
                    ? err.message
                    : "Unable to sign out. Please retry."
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <LogOut size={17} />
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
      ) : (
        <div className="customer-auth-body">
          <span className="customer-account-eyebrow">Welcome to Farminix</span>
          <h2 id="customer-auth-title">
            {mode === "register"
              ? "Create your account"
              : "Log in to your account"}
          </h2>
          <p>{subtitle}</p>

          {errorMsg && (
            <div className="customer-auth-error" role="alert">
              {notFoundError && <strong>No account found</strong>}
              <p>{errorMsg}</p>
              {notFoundError && (
                <button type="button" onClick={() => switchMode("register")}>
                  Create an account
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="customer-auth-form">
            {mode === "register" && (
              <>
                <label>
                  Full name
                  <input
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label>
                  Mobile number
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    required
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="10-digit mobile number"
                  />
                </label>
              </>
            )}

            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label>
              Password
              <input
                type="password"
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                required
                minLength={mode === "register" ? 8 : 1}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {mode === "register" && <small>Use at least 8 characters.</small>}
            </label>

            {mode === "register" && (
              <label>
                Confirm password
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </label>
            )}

            <button
              type="submit"
              disabled={busy}
              className="store-button customer-auth-submit"
            >
              {busy ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  {mode === "register" ? "Creating account…" : "Logging in…"}
                </>
              ) : (
                <>
                  {mode === "register" ? "Create account" : "Log in"}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="customer-auth-switch">
            {mode === "register"
              ? "Already have an account?"
              : "New to Farminix?"}{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                switchMode(mode === "register" ? "login" : "register")
              }
            >
              {mode === "register" ? "Log in" : "Create an account"}
            </button>
          </p>
        </div>
      )}
    </dialog>
  );
}

export function AuthModal() {
  const { authModalReason } = useStore();
  if (!authModalReason) return null;
  return <AuthDialogContent key={authModalReason} reason={authModalReason} />;
}
