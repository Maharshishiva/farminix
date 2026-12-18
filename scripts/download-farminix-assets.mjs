import fs from "node:fs";
import path from "node:path";

const PUBLIC_DIR = path.resolve(process.cwd(), "public/sites/farminix");
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const SOURCE_ASSETS = [
  { url: "https://farminix.in/farminix_logo.png", file: "farminix_logo.png" },
  {
    url: "https://farminix.in/hero_banner_original.jpg",
    file: "hero_banner_original.jpg",
  },
  {
    url: "https://farminix.in/farminix_rice_front.png",
    file: "farminix_rice_front.png",
  },
  {
    url: "https://farminix.in/farminix_rice_back.png",
    file: "farminix_rice_back.png",
  },
  { url: "https://farminix.in/cat_masala.jpg", file: "cat_masala.jpg" },
  { url: "https://farminix.in/cat_snacks.jpg", file: "cat_snacks.jpg" },
  { url: "https://farminix.in/cat_dals.jpg", file: "cat_dals.jpg" },
  { url: "https://farminix.in/cat_oils.jpg", file: "cat_oils.jpg" },
  { url: "https://farminix.in/cat_rice.jpg", file: "cat_rice.jpg" },
  { url: "https://farminix.in/cat_atta.jpg", file: "cat_atta.jpg" },
  { url: "https://farminix.in/cat_household.jpg", file: "cat_household.jpg" },
  { url: "https://farminix.in/home-farm-hero.png", file: "home-farm-hero.png" },
  {
    url: "https://ahbfoods.com/cdn/shop/collections/ChatGPT_Image_Mar_20_2026_03_36_43_PM.png?v=1774083584",
    file: "spices-collection.png",
  },
  {
    url: "https://bynature.co.za/cdn/shop/files/BNBin-MixedNuts-HRS.jpg?v=1687965457",
    file: "dry-fruits-collection.jpg",
  },
  {
    url: "https://organicmandya.com/cdn/shop/collections/Pulses.png?v=1779777460&width=1200",
    file: "pulses-collection.png",
  },
  {
    url: "https://cdn.shopify.com/s/files/1/2598/1404/files/Two_Brothers_Blog_Cover_55_600x600.webp?v=1709711755",
    file: "groundnut-oil.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=85",
    file: "spices-fallback.jpg",
  },
];

function detectFormat(buf) {
  if (buf.length < 12) return "unknown";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47)
    return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)
    return "image/jpeg";
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  )
    return "image/webp";
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    return brand === "avif" || brand === "avis" ? "image/avif" : "video/mp4";
  }
  const head = buf.subarray(0, 200).toString("utf8").trimStart();
  if (head.startsWith("<!doctype") || head.startsWith("<html"))
    return "text/html";
  return "unknown";
}

function getDimensions(buf, fmt) {
  if (fmt === "image/png" && buf.length >= 24) {
    return `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`;
  }
  if (fmt === "image/jpeg") {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc2) {
        return `${buf.readUInt16BE(i + 7)}x${buf.readUInt16BE(i + 5)}`;
      }
      if (marker === 0xd8 || marker === 0xd9) {
        i += 2;
        continue;
      }
      const len = buf.readUInt16BE(i + 2);
      i += 2 + len;
    }
  }
  return "unknown";
}

async function main() {
  const results = [];
  for (const item of SOURCE_ASSETS) {
    try {
      const res = await fetch(item.url, {
        headers: { "User-Agent": "Mozilla/5.0" },
      });
      const ab = await res.arrayBuffer();
      const buf = Buffer.from(ab);
      const contentType = res.headers.get("content-type") || "";
      const detected = detectFormat(buf);
      if (!res.ok || detected === "text/html" || detected === "unknown") {
        results.push({
          ...item,
          status: res.status,
          contentType,
          detected,
          saved: false,
          bytes: buf.length,
        });
        continue;
      }
      const outPath = path.join(PUBLIC_DIR, item.file);
      fs.writeFileSync(outPath, buf);
      results.push({
        ...item,
        status: res.status,
        contentType,
        detected,
        dimensions: getDimensions(buf, detected),
        bytes: buf.length,
        saved: true,
        localPath: `/sites/farminix/${item.file}`,
      });
    } catch (err) {
      results.push({
        ...item,
        saved: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  // Extract inline base64 JPEG from site-config.json if present
  const siteConfigPath =
    "C:/Users/dell/.gemini/antigravity/brain/7f57fb7d-3d82-412a-bc85-3c88344e65c3/scratch/site-config.json";
  if (fs.existsSync(siteConfigPath)) {
    const cfg = JSON.parse(fs.readFileSync(siteConfigPath, "utf8")).config;
    const chilly = cfg.products?.find((p) => p.id === "prod-chilly-powder");
    if (chilly?.image?.startsWith("data:image/jpeg;base64,")) {
      const b64 = chilly.image.slice("data:image/jpeg;base64,".length);
      const buf = Buffer.from(b64, "base64");
      const outPath = path.join(PUBLIC_DIR, "chilly-powder.jpg");
      fs.writeFileSync(outPath, buf);
      results.push({
        url: "data:image/jpeg;base64,... (site-config prod-chilly-powder)",
        file: "chilly-powder.jpg",
        status: 200,
        contentType: "image/jpeg",
        detected: detectFormat(buf),
        dimensions: getDimensions(buf, "image/jpeg"),
        bytes: buf.length,
        saved: true,
        localPath: "/sites/farminix/chilly-powder.jpg",
      });
    }
  }

  console.table(
    results.map((r) => ({
      file: r.file,
      status: r.status,
      detected: r.detected,
      dims: r.dimensions || "-",
      bytes: r.bytes,
      saved: r.saved,
    }))
  );
  fs.writeFileSync(
    path.resolve(process.cwd(), "docs/research/farminix/asset-manifest.json"),
    JSON.stringify(results, null, 2)
  );
}

main();
