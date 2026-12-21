import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getSiteConfigEntry,
  saveSiteConfigDocument,
  type SiteConfigDocument,
} from "@/lib/server/db";
import { deliverySettingsError } from "@/lib/server/delivery-policy";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MS,
  allowAdminLoginAttempt,
  buildCookieHeader,
  clientIpFromRequest,
  getAdminCredentials,
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
  safeEqual,
  signAdminToken,
  verifyAdminSession,
} from "@/lib/server/http";

export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("session") === "1") {
    return jsonNoStore({ authenticated: verifyAdminSession(req) });
  }
  try {
    const { config, inventoryRevision } = await getSiteConfigEntry();
    const payload = JSON.stringify({ config });
    const hash = crypto
      .createHash("sha1")
      .update(payload)
      .digest("hex")
      .slice(0, 16);
    const etag = `W/"r${inventoryRevision}-${hash}"`;
    const ifNoneMatch = req.headers.get("if-none-match");
    if (
      ifNoneMatch &&
      ifNoneMatch.split(",").some((tag) => tag.trim() === etag)
    ) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          "Cache-Control": "private, no-cache, must-revalidate",
        },
      });
    }
    return new NextResponse(payload, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        ETag: etag,
        "Cache-Control": "private, no-cache, must-revalidate",
      },
    });
  } catch (err) {
    console.error("[GET /api/site-config]", err);
    return jsonNoStore(
      { error: "Failed to retrieve site configuration." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to sign in." },
      { status: 403 }
    );
  }
  const ip = clientIpFromRequest(req);
  if (!allowAdminLoginAttempt(ip)) {
    return jsonNoStore(
      { error: "Too many sign-in attempts. Please wait ten minutes." },
      { status: 429 }
    );
  }
  const { password: adminPassword, sessionSecret } = getAdminCredentials();
  if (!adminPassword || !sessionSecret) {
    return jsonNoStore(
      {
        error:
          "Admin login is not configured. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET.",
      },
      { status: 503 }
    );
  }
  const body = await parseJsonBody(req, 4_000);
  const email = String(body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(body?.password || "");

  const validEmails = ["admin", "admin@farminix.com", "admin@farminix.in"];
  if (!validEmails.includes(email) || !safeEqual(password, adminPassword)) {
    console.warn("[AUDIT] admin_login_failed");
    return jsonNoStore(
      { error: "Invalid admin credentials." },
      { status: 401 }
    );
  }

  console.info("[AUDIT] admin_login_success");
  const expires = String(Date.now() + ADMIN_SESSION_MS);
  const cookieValue = `${expires}.${signAdminToken(expires, sessionSecret)}`;
  return jsonNoStore(
    { authenticated: true },
    {
      headers: {
        "Set-Cookie": buildCookieHeader(
          req,
          ADMIN_COOKIE,
          cookieValue,
          ADMIN_SESSION_MS / 1000
        ),
      },
    }
  );
}

export async function DELETE(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix admin website to sign out." },
      { status: 403 }
    );
  }
  return jsonNoStore(
    { authenticated: false },
    {
      headers: {
        "Set-Cookie": buildCookieHeader(req, ADMIN_COOKIE, "", 0),
      },
    }
  );
}

export async function PUT(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix admin website." },
      { status: 403 }
    );
  }
  if (!verifyAdminSession(req)) {
    return jsonNoStore(
      { error: "Admin authentication required or session expired." },
      { status: 401 }
    );
  }

  const body = await parseJsonBody(req, 2_000_000);
  const incomingConfig = body?.config as SiteConfigDocument | undefined;
  if (
    !incomingConfig ||
    typeof incomingConfig !== "object" ||
    !Array.isArray(incomingConfig.products) ||
    !incomingConfig.theme
  ) {
    return jsonNoStore(
      { error: "Invalid store configuration payload." },
      { status: 400 }
    );
  }

  const deliveryError = deliverySettingsError(
    incomingConfig.checkoutPayment?.deliveryArea
  );
  if (deliveryError) {
    return jsonNoStore({ error: deliveryError }, { status: 400 });
  }

  try {
    const current = await getSiteConfigEntry();
    const expectedRev = incomingConfig.inventoryRevision;
    if (
      typeof expectedRev === "number" &&
      Number.isFinite(expectedRev) &&
      expectedRev < current.inventoryRevision
    ) {
      return jsonNoStore(
        {
          error:
            "Store data was updated (for example, by a recent order). Refresh the admin panel before saving.",
          code: "STALE_CONFIG",
          inventoryRevision: current.inventoryRevision,
        },
        { status: 409 }
      );
    }
    const saved = await saveSiteConfigDocument({
      ...incomingConfig,
      inventoryRevision: current.inventoryRevision,
    });
    console.info("[AUDIT] site_config_updated", {
      inventoryRevision: saved.inventoryRevision,
    });
    return jsonNoStore({ config: saved });
  } catch (err) {
    console.error("[PUT /api/site-config]", err);
    return jsonNoStore(
      { error: "Failed to publish store configuration." },
      { status: 500 }
    );
  }
}
