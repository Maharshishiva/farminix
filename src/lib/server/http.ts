import crypto from "node:crypto";
import { NextResponse } from "next/server";

export const CUSTOMER_COOKIE = "farminix_customer";
export const ADMIN_COOKIE = "farminix_admin";
export const CUSTOMER_SESSION_SECONDS = 7 * 24 * 60 * 60;
export const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
};

export function jsonNoStore(
  data: unknown,
  init: { status?: number; headers?: Record<string, string> } = {}
) {
  return NextResponse.json(data, {
    status: init.status ?? 200,
    headers: {
      ...PRIVATE_NO_STORE_HEADERS,
      ...(init.headers ?? {}),
    },
  });
}

export function getCookieFromRequest(req: Request, name: string): string {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${name}=`)) {
      return decodeURIComponent(trimmed.slice(name.length + 1));
    }
  }
  return "";
}

export function isSecureRequest(req: Request): boolean {
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) return forwardedProto === "https";
  try {
    const url = new URL(req.url);
    if (url.protocol === "https:") return true;
    const isLocalHost = ["localhost", "127.0.0.1", "[::1]"].includes(
      url.hostname
    );
    return process.env.NODE_ENV === "production" && !isLocalHost;
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

export function buildCookieHeader(
  req: Request,
  name: string,
  value: string,
  maxAgeSeconds: number
): string {
  const secure = isSecureRequest(req) ? "; Secure" : "";
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export function isSameOriginRequest(req: Request): boolean {
  const fetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return false;
  const originHeader = req.headers.get("origin");
  if (!originHeader) return true;
  try {
    const origin = new URL(originHeader);
    const forwardedHost = req.headers
      .get("x-forwarded-host")
      ?.split(",")[0]
      ?.trim();
    const hostHeader =
      forwardedHost || req.headers.get("host") || new URL(req.url).host;
    const host = new URL(`http://${hostHeader}`);
    if (origin.host === host.host) return true;
    const localHosts = new Set(["localhost", "127.0.0.1"]);
    return (
      localHosts.has(origin.hostname) &&
      localHosts.has(host.hostname) &&
      process.env.NODE_ENV !== "production"
    );
  } catch {
    return false;
  }
}

export function clientIpFromRequest(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

export function safeEqual(a: string, b: string): boolean {
  try {
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && crypto.timingSafeEqual(x, y);
  } catch {
    return false;
  }
}

export function getAdminCredentials(): {
  password: string | null;
  sessionSecret: string | null;
} {
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (process.env.NODE_ENV === "production") {
    return {
      password: envPassword || null,
      sessionSecret: envSecret || null,
    };
  }
  return {
    password: envPassword || "Farminix@2026",
    sessionSecret:
      envSecret || "farminix-dev-admin-session-secret-local-only-2026",
  };
}

const rateLimitBuckets = new Map<string, { count: number; expiresAt: number }>();

export function allowRateLimit(
  bucket: string,
  ip: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  if (rateLimitBuckets.size > 5000) {
    for (const [k, v] of rateLimitBuckets) {
      if (v.expiresAt <= now) rateLimitBuckets.delete(k);
    }
  }
  const key = `${bucket}:${ip}`;
  const prev = rateLimitBuckets.get(key);
  const next =
    prev && prev.expiresAt > now
      ? prev
      : { count: 0, expiresAt: now + windowMs };
  next.count += 1;
  rateLimitBuckets.set(key, next);
  return next.count <= maxRequests;
}

export function allowAdminLoginAttempt(ip: string): boolean {
  return allowRateLimit("admin-login", ip, 10, 600_000);
}

export function signAdminToken(expires: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(expires).digest("hex");
}

export function verifyAdminSession(req: Request): boolean {
  const { sessionSecret } = getAdminCredentials();
  if (!sessionSecret) return false;
  const cookie = getCookieFromRequest(req, ADMIN_COOKIE);
  if (!cookie) return false;
  const [expires, signature] = cookie.split(".");
  if (!expires || !signature) return false;
  const expiryTime = Number(expires);
  if (!Number.isFinite(expiryTime) || expiryTime <= Date.now()) return false;
  return safeEqual(signAdminToken(expires, sessionSecret), signature);
}

export async function parseJsonBody(
  req: Request,
  maxBytes = 256_000
): Promise<Record<string, unknown> | null> {
  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      await req.body?.cancel().catch(() => {});
      return null;
    }
    const text = await req.text();
    if (text.length > maxBytes) return null;
    if (!text) return {};
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
