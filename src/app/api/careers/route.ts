import crypto from "node:crypto";
import {
  ensureDb,
  pgQuery,
  type StoredCareerApplicationRow,
} from "@/lib/server/db";
import {
  allowRateLimit,
  clientIpFromRequest,
  isSameOriginRequest,
  jsonNoStore,
  parseJsonBody,
  verifyAdminSession,
} from "@/lib/server/http";

export async function GET(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please use the Farminix website to view applications." },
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
      const res = await pgQuery<StoredCareerApplicationRow>(
        `SELECT id, full_name, email, phone, role, address, experience, description, created_at
         FROM career_applications
         ORDER BY created_at DESC
         LIMIT 500`
      );
      return jsonNoStore({
        applications: res.rows,
        total: res.rowCount,
      });
    }

    const list = Array.from(fallback.careerApplications.values())
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 500);
    return jsonNoStore({
      applications: list,
      total: fallback.careerApplications.size,
    });
  } catch (err) {
    console.error("[GET /api/careers]", err);
    return jsonNoStore(
      { error: "Failed to retrieve career applications." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return jsonNoStore(
      { error: "Please apply through the Farminix website." },
      { status: 403 }
    );
  }
  if (!allowRateLimit("careers", clientIpFromRequest(req), 10, 600_000)) {
    return jsonNoStore(
      { error: "Too many applications submitted. Please wait and try again." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  if (!body) {
    return jsonNoStore({ error: "Invalid application payload." }, { status: 400 });
  }

  const rawRequestId =
    typeof body.requestId === "string" && body.requestId.trim()
      ? body.requestId.trim()
      : crypto.randomUUID();
  if (rawRequestId.length > 100) {
    return jsonNoStore({ error: "Invalid request reference." }, { status: 400 });
  }

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const phoneDigits = rawPhone.replace(/\D/g, "");
  const role = typeof body.role === "string" ? body.role.trim() : "";
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const experience =
    typeof body.experience === "string" ? body.experience.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";

  if (fullName.length < 2 || fullName.length > 255) {
    return jsonNoStore(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }
  if (
    !email ||
    email.length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    return jsonNoStore(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return jsonNoStore(
      { error: "Please enter a valid 10 to 15 digit phone number." },
      { status: 400 }
    );
  }
  if (role.length < 2 || role.length > 150) {
    return jsonNoStore(
      { error: "Please select the role you are applying for." },
      { status: 400 }
    );
  }
  if (address.length < 5 || address.length > 1000) {
    return jsonNoStore(
      { error: "Please enter your current address." },
      { status: 400 }
    );
  }
  if (experience.length > 3000 || description.length > 3000) {
    return jsonNoStore(
      { error: "Experience and notes must be under 3,000 characters each." },
      { status: 400 }
    );
  }

  try {
    const { usePostgres, fallback } = await ensureDb();
    if (usePostgres) {
      const existing = await pgQuery<{ id: string }>(
        "SELECT id FROM career_applications WHERE request_id = $1 LIMIT 1",
        [rawRequestId]
      );
      if (existing.rows[0]) {
        return jsonNoStore({ ok: true, id: existing.rows[0].id });
      }

      const id = `car-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
      await pgQuery(
        `INSERT INTO career_applications (id, request_id, full_name, email, phone, role, address, experience, description, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
        [
          id,
          rawRequestId,
          fullName,
          email,
          phoneDigits,
          role,
          address,
          experience,
          description,
        ]
      );
      return jsonNoStore({ ok: true, id }, { status: 201 });
    }

    const existingFallback = fallback.careerApplications.get(rawRequestId);
    if (existingFallback) {
      return jsonNoStore({ ok: true, id: existingFallback.id });
    }

    const id = `car-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
    const stored: StoredCareerApplicationRow = {
      id,
      full_name: fullName,
      email,
      phone: phoneDigits,
      role,
      address,
      experience,
      description,
      created_at: new Date().toISOString(),
    };
    fallback.careerApplications.set(rawRequestId, stored);
    return jsonNoStore({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/careers]", err);
    return jsonNoStore(
      { error: "Unable to submit your application right now. Please try again." },
      { status: 500 }
    );
  }
}
