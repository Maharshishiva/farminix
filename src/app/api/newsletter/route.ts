import crypto from "node:crypto";
import { ensureDb, pgQuery, type StoredNewsletterRow } from "@/lib/server/db";
import {
  allowRateLimit,
  clientIpFromRequest,
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
  verifyAdminSession,
} from "@/lib/server/http";

function normalizeNewsletterContact(
  raw: string,
  channel: "email" | "whatsapp"
): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 255) return null;
  if (channel === "email") {
    const email = trimmed.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
  }
  const digits = trimmed.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export async function GET(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to view subscribers." },
      { status: 403 }
    );
  }
  if (!verifyAdminSession(req)) {
    return jsonNoStore(
      { error: "Admin authentication required or session expired." },
      { status: 401 }
    );
  }

  try {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const res = await pgQuery<StoredNewsletterRow>(
        `SELECT id, contact, channel, source, created_at
         FROM newsletter_subscribers
         ORDER BY created_at DESC
         LIMIT 500`
      );
      return jsonNoStore({
        subscribers: res.rows,
        total: res.rowCount,
      });
    }

    const list = Array.from(fallback.newsletterSubscribers.values())
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 500);
    return jsonNoStore({
      subscribers: list,
      total: fallback.newsletterSubscribers.size,
    });
  } catch (err) {
    console.error("[GET /api/newsletter]", err);
    return jsonNoStore(
      { error: "Failed to retrieve newsletter subscribers." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please subscribe from the Farminix website." },
      { status: 403 }
    );
  }
  if (!allowRateLimit("newsletter", clientIpFromRequest(req), 15, 600_000)) {
    return jsonNoStore(
      { error: "Too many subscription requests. Please try again later." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  if (!body) {
    return jsonNoStore({ error: "Invalid request payload." }, { status: 400 });
  }

  const channel: "email" | "whatsapp" =
    body.channel === "whatsapp" ? "whatsapp" : "email";
  const source: "footer" | "blog" =
    body.source === "blog" ? "blog" : "footer";
  const rawContact =
    typeof body.contact === "string"
      ? body.contact
      : typeof body.email === "string"
        ? body.email
        : "";

  const contact = normalizeNewsletterContact(rawContact, channel);
  if (!contact) {
    return jsonNoStore(
      {
        error:
          channel === "email"
            ? "Please enter a valid email address."
            : "Please enter a valid 10-digit Indian mobile number.",
      },
      { status: 400 }
    );
  }

  try {
    const { usePostgres, fallback } = await ensureDb();
    const id = `nws-${crypto.randomUUID()}`;
    if (usePostgres) {
      const res = await pgQuery<StoredNewsletterRow>(
        `INSERT INTO newsletter_subscribers (id, contact, channel, source, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (contact, channel)
         DO UPDATE SET source = EXCLUDED.source
         RETURNING id, contact, channel, source, created_at`,
        [id, contact, channel, source]
      );
      const row = res.rows[0];
      return jsonNoStore(
        {
          ok: true,
          id: row.id,
          contact: row.contact,
          channel: row.channel,
          source: row.source,
        },
        { status: 201 }
      );
    }

    const key = `${channel}:${contact}`;
    const existing = fallback.newsletterSubscribers.get(key);
    if (existing) {
      existing.source = source;
      return jsonNoStore(
        {
          ok: true,
          id: existing.id,
          contact: existing.contact,
          channel: existing.channel,
          source: existing.source,
        },
        { status: 200 }
      );
    }

    const stored: StoredNewsletterRow = {
      id,
      contact,
      channel,
      source,
      created_at: new Date().toISOString(),
    };
    fallback.newsletterSubscribers.set(key, stored);
    return jsonNoStore(
      {
        ok: true,
        id: stored.id,
        contact: stored.contact,
        channel: stored.channel,
        source: stored.source,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/newsletter]", err);
    return jsonNoStore(
      { error: "Unable to save your subscription right now. Please try again." },
      { status: 500 }
    );
  }
}
