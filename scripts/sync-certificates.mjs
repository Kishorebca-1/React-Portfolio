import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const envPath = path.join(root, ".env.local");

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error("Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET in .env.local");
  process.exit(1);
}

const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");

function toTitleCase(str) {
  return str
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function parseMeta(publicId, format, secureUrl) {
  const base = publicId.split("/").pop() || publicId;
  const cleanBase = base.replace(/\.(pdf|png|jpe?g|webp)$/i, "");
  const parts = cleanBase.split("-");
  const maybeYear = /^\d{4}$/.test(parts[parts.length - 1]) ? parts.pop() : "2026";
  const issuer = parts.length > 1 ? toTitleCase(parts.shift()) : "Certificate";
  const title = toTitleCase(parts.join("-")) || toTitleCase(cleanBase);
  const type = format === "pdf" ? "pdf" : "image";

  const folder = publicId.includes("/") ? publicId.split("/")[0] : "";
  const category = folder && folder !== "certificates" ? toTitleCase(folder) : "General";

  return {
    id: publicId.replace(/[^a-zA-Z0-9_-]+/g, "-"),
    title,
    issuer,
    category,
    year: maybeYear,
    publicId,
    url: secureUrl,
    type,
  };
}

async function fetchAll() {
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/resources/image?max_results=500`;
  const res = await fetch(url, {
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Cloudinary API error (${res.status}): ${text}`);
  }
  const data = await res.json();
  return (data.resources || []).map((r) => parseMeta(r.public_id, r.format, r.secure_url));
}

const certificates = await fetchAll();
const outPath = path.join(root, "public", "certificates.json");
fs.writeFileSync(
  outPath,
  JSON.stringify({ cloudName, certificates }, null, 2) + "\n",
  "utf8",
);

console.log(`Synced ${certificates.length} certificate(s) to public/certificates.json`);
