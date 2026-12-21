import crypto from "node:crypto";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const results = [];

function record(group, name, pass, detail) {
  results.push({ group, name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} | [${group}] ${name} — ${detail}`);
}

async function req(path, opts = {}) {
  const headers = {
    "Content-Type": "application/json",
    Origin: BASE,
    ...(opts.headers || {}),
  };
  if (opts.noOrigin) delete headers.Origin;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // non-JSON response
  }
  return { status: res.status, headers: res.headers, json, text };
}

async function main() {
  const h = await req("/api/health");
  record(
    "Health",
    "GET /api/health returns 200",
    h.status === 200 && h.json?.status === "ok",
    `status=${h.status} db=${h.json?.database} rzp=${h.json?.razorpayConfigured}`
  );

  const home = await fetch(`${BASE}/`);
  const requiredSecHeaders = [
    "x-content-type-options",
    "x-frame-options",
    "x-xss-protection",
    "referrer-policy",
    "content-security-policy",
    "strict-transport-security",
    "permissions-policy",
    "cross-origin-opener-policy",
    "cross-origin-resource-policy",
    "x-dns-prefetch-control",
  ];
  const missingSec = requiredSecHeaders.filter((k) => !home.headers.get(k));
  const poweredBy = home.headers.get("x-powered-by");
  record(
    "Security",
    "All required security headers present on GET / & X-Powered-By hidden",
    missingSec.length === 0 && !poweredBy,
    missingSec.length === 0 && !poweredBy
      ? `all ${requiredSecHeaders.length} present, x-powered-by hidden`
      : `missing=[${missingSec.join(", ")}] x-powered-by=${poweredBy}`
  );
  record(
    "Security",
    "API responses set X-Robots-Tag noindex",
    (h.headers.get("x-robots-tag") || "").includes("noindex"),
    `x-robots-tag="${h.headers.get("x-robots-tag") || ""}"`
  );

  for (const p of ["/robots.txt", "/sitemap.xml"]) {
    const r = await fetch(`${BASE}${p}`);
    record("SEO", `GET ${p} returns 200`, r.status === 200, `status=${r.status}`);
  }

  const cfgRes = await req("/api/site-config");
  const cc = cfgRes.headers.get("cache-control") || "";
  const etag = cfgRes.headers.get("etag") || "";
  record(
    "API",
    "GET /api/site-config returns products & ETag revalidation",
    cfgRes.status === 200 &&
      Array.isArray(cfgRes.json?.config?.products) &&
      (cc.includes("no-cache") || cc.includes("no-store")) &&
      Boolean(etag),
    `status=${cfgRes.status} products=${cfgRes.json?.config?.products?.length} etag=${etag ? "present" : "missing"}`
  );
  if (etag) {
    const cfg304 = await fetch(`${BASE}/api/site-config`, {
      headers: { Origin: BASE, "If-None-Match": etag },
    });
    record(
      "API",
      "GET /api/site-config returns 304 Not Modified on matching ETag",
      cfg304.status === 304,
      `status=${cfg304.status}`
    );
  }

  const products = cfgRes.json?.config?.products || [];
  const rice =
    products.find(
      (p) => p.id === "r1" || p.name?.toLowerCase().includes("family choice")
    ) || products[0];

  for (const [m, p] of [
    ["POST", "/api/newsletter"],
    ["POST", "/api/customer-auth"],
  ]) {
    const evil = await req(p, {
      method: m,
      headers: { Origin: "https://evil.example.com" },
      body: JSON.stringify({}),
    });
    record(
      "Security",
      `Cross-origin ${m} ${p} blocked (403)`,
      evil.status === 403,
      `status=${evil.status}`
    );
  }

  const fetchSiteEvil = await req("/api/newsletter", {
    method: "POST",
    noOrigin: true,
    headers: { "Sec-Fetch-Site": "cross-site" },
    body: JSON.stringify({ contact: "evil@example.com", channel: "email", source: "footer" }),
  });
  record(
    "Security",
    "Sec-Fetch-Site cross-site POST /api/newsletter blocked (403)",
    fetchSiteEvil.status === 403,
    `status=${fetchSiteEvil.status}`
  );

  const oversized = await req("/api/newsletter", {
    method: "POST",
    headers: { Connection: "close" },
    body: JSON.stringify({ contact: "a@b.com", channel: "email", pad: "x".repeat(300_000) }),
  });
  record(
    "Security",
    "Oversized JSON body (>256KB) rejected (400)",
    oversized.status === 400,
    `status=${oversized.status}`
  );

  for (const [m, p, body] of [
    ["GET", "/api/site-config/orders"],
    ["GET", "/api/site-config/users"],
    ["GET", "/api/site-config/queries?page=0&trash=0"],
    ["GET", "/api/newsletter"],
    ["GET", "/api/careers"],
    ["PUT", "/api/site-config", { config: { theme: {}, products: [] } }],
  ]) {
    const r = await req(p, {
      method: m,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    record(
      "Auth/RBAC",
      `Unauth ${m} ${p} returns 401`,
      r.status === 401,
      `status=${r.status}`
    );
  }

  for (const [path, payload] of [
    [
      "/api/payment/verify-signature",
      { razorpay_order_id: "o1", razorpay_payment_id: "p1", razorpay_signature: "bad" },
    ],
    ["/api/payment/webhook", { event: "payment.captured" }],
    ["/api/razorpay-webhook", { event: "payment.captured" }],
  ]) {
    const r = await req(path, {
      method: "POST",
      headers: { "x-razorpay-signature": "invalid" },
      body: JSON.stringify(payload),
    });
    record(
      "Payment",
      `POST ${path} fails closed (400/401/503)`,
      [400, 401, 503].includes(r.status),
      `status=${r.status}`
    );
  }

  const ts = Date.now();
  const qaEmail = `qa-${ts}@example.com`;
  const qaPhone = `98${String(ts).slice(-8)}`;
  const qaPass = "QaPass!2026";

  const reg = await req("/api/customer-auth", {
    method: "POST",
    body: JSON.stringify({
      action: "register",
      name: "QA Smoke",
      email: qaEmail,
      phone: qaPhone,
      password: qaPass,
    }),
  });
  const cookieHeader = (reg.headers.get("set-cookie") || "").split(";")[0];
  record(
    "Customer Auth",
    "Register customer + HttpOnly session cookie",
    [200, 201].includes(reg.status) && Boolean(cookieHeader),
    `status=${reg.status}`
  );

  if (rice) {
    const badWeight = await req("/api/site-config/orders", {
      method: "POST",
      headers: { Cookie: cookieHeader },
      body: JSON.stringify({
        requestId: crypto.randomUUID(),
        items: [{ productId: rice.id, quantity: 1, selectedWeight: "250 g" }],
        address: {
          name: "QA Smoke",
          phone: qaPhone,
          street: "123 QA Lane",
          city: "Guntur",
          state: "Andhra Pradesh",
          pincode: "522034",
        },
        payment: { method: "COD" },
        expectedAmount: 1,
      }),
    });
    const allowedHas250 = [rice.weight, ...(rice.weightOptions || [])].includes("250 g");
    record(
      "Orders",
      "Spoofed pack weight rejected (400)",
      allowedHas250 || badWeight.status === 400,
      `status=${badWeight.status}`
    );
  }

  const enqId = crypto.randomUUID();
  const enqBody = {
    requestId: enqId,
    source: "enquiry",
    name: "QA Smoke",
    mobile: "9876543210",
    email: qaEmail,
    kind: "query",
    message: "Automated smoke test enquiry.",
  };
  const enq1 = await req("/api/site-config/queries", {
    method: "POST",
    body: JSON.stringify(enqBody),
  });
  const enq2 = await req("/api/site-config/queries", {
    method: "POST",
    body: JSON.stringify(enqBody),
  });
  record(
    "Enquiries",
    "UUID enquiry create + idempotent replay",
    [200, 201].includes(enq1.status) && enq1.json?.id === enq2.json?.id,
    `s1=${enq1.status} s2=${enq2.status}`
  );

  const news1 = await req("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({
      contact: `qa-${ts}@example.com`,
      channel: "email",
      source: "footer",
    }),
  });
  record(
    "Newsletter",
    "Valid email subscription succeeds",
    [200, 201].includes(news1.status),
    `status=${news1.status}`
  );

  const car1 = await req("/api/careers", {
    method: "POST",
    body: JSON.stringify({
      requestId: crypto.randomUUID(),
      fullName: "QA Candidate",
      email: `cand-${ts}@example.com`,
      phone: "9876543210",
      role: "Sales Executive",
      address: "Gorantla, Guntur 522034",
    }),
  });
  record(
    "Careers",
    "Valid career application succeeds",
    car1.status === 201 && Boolean(car1.json?.id),
    `status=${car1.status}`
  );

  const homeHtml = await home.text();
  record(
    "Frontend",
    "View Page Source contains no private secrets/keys",
    !/ADMIN_PASSWORD|ADMIN_SESSION_SECRET|RAZORPAY_KEY_SECRET|DATABASE_URL|password_hash|scrypt:/i.test(homeHtml),
    `htmlBytes=${homeHtml.length}`
  );

  const mapProbe = await fetch(`${BASE}/_next/static/chunks/main.js.map`);
  record(
    "Source Maps",
    "Source map probe returns 404 (not exposed)",
    mapProbe.status === 404,
    `status=${mapProbe.status}`
  );

  const badAdminLogout = await req("/api/site-config", {
    method: "DELETE",
    headers: { Origin: "https://evil.example.com" },
  });
  record(
    "Security",
    "Cross-origin admin logout blocked (403)",
    badAdminLogout.status === 403,
    `status=${badAdminLogout.status}`
  );

  const nf = await fetch(`${BASE}/does-not-exist-smoke-check`);
  record("Routing", "Unknown route returns HTTP 404", nf.status === 404, `status=${nf.status}`);

  // Cross-account IDOR isolation test (User B must not see User A's orders or enquiries)
  const tsB = ts + 1;
  const regB = await req("/api/customer-auth", {
    method: "POST",
    body: JSON.stringify({
      action: "register",
      name: "QA User B",
      email: `qa-b-${tsB}@example.com`,
      phone: `97${String(tsB).slice(-8)}`,
      password: qaPass,
    }),
  });
  const cookieB = (regB.headers.get("set-cookie") || "").split(";")[0];
  const cfgSnap = cfgRes.json?.config;
  const thresh = Number(cfgSnap?.cart?.freeDeliveryThreshold ?? 500);
  let orderAId = "";
  if (rice) {
    const dFee = rice.price >= thresh ? 0 : Number(cfgSnap?.cart?.deliveryFee ?? 40);
    const hFee = Number(cfgSnap?.cart?.handlingFee ?? 0);
    const ordA = await req("/api/site-config/orders", {
      method: "POST",
      headers: { Cookie: cookieHeader },
      body: JSON.stringify({
        requestId: crypto.randomUUID(),
        items: [{ productId: rice.id, quantity: 1, selectedWeight: rice.weight }],
        address: {
          name: "QA Smoke A",
          phone: qaPhone,
          street: "123 QA Lane",
          city: "Guntur",
          state: "Andhra Pradesh",
          pincode: "522034",
        },
        payment: { method: "COD" },
        expectedAmount: rice.price + dFee + hFee,
      }),
    });
    orderAId = ordA.json?.order?.id || "";
    const ordersB = await req("/api/customer-orders", { headers: { Cookie: cookieB } });
    const leakedOrder = (ordersB.json?.orders || []).some((o) => o.id === orderAId);
    record(
      "IDOR/Isolation",
      "User B cannot view User A's orders",
      ordersB.status === 200 && !leakedOrder && Boolean(orderAId),
      `orderA=${orderAId} leakedToB=${leakedOrder}`
    );

    const hijackEnq = await req("/api/site-config/queries", {
      method: "POST",
      headers: { Cookie: cookieB },
      body: JSON.stringify({
        requestId: crypto.randomUUID(),
        source: "support",
        name: "QA User B",
        mobile: `97${String(tsB).slice(-8)}`,
        kind: "complaint",
        orderId: orderAId,
        message: "Attempting to link User A order.",
      }),
    });
    record(
      "IDOR/Isolation",
      "User B cannot attach support ticket to User A's order (400)",
      hijackEnq.status === 400,
      `status=${hijackEnq.status}`
    );
  }

  await req("/api/customer-auth", {
    method: "POST",
    headers: { Cookie: cookieB },
    body: JSON.stringify({ action: "logout" }),
  });

  await req("/api/customer-auth", {
    method: "POST",
    headers: { Cookie: cookieHeader },
    body: JSON.stringify({ action: "logout" }),
  });

  const failed = results.filter((r) => !r.pass);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} passed.`);
  if (failed.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error("SMOKE TEST ERROR:", err);
  process.exit(1);
});
