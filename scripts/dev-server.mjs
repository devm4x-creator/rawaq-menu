// Local development server: serves the static site and runs /api/* handlers like Vercel does.
// Reads .env.local. If SUPABASE_URL is not set, uses an in-memory database seeded from
// supabase/seed-data.mjs (changes are lost on restart).
// Usage: node scripts/dev-server.mjs   (PORT env var, default 3000)
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

if (existsSync(join(root, ".env.local"))) {
  for (const line of readFileSync(join(root, ".env.local"), "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

if (!process.env.SUPABASE_URL) {
  const { GROUPS, CATEGORIES } = await import("../supabase/seed-data.mjs");
  const groups = GROUPS.map((g, i) => ({ ...g, position: i }));
  const categories = CATEGORIES.map(({ items, ...c }, i) => ({ chip: null, note: null, style: "list", ...c, position: i }));
  let items = CATEGORIES.flatMap(c => c.items.map(([name, price = null, description = null, tag = null], i) =>
    ({ id: randomUUID(), category_id: c.id, name, price, description, tag, available: true, position: i, updated_at: new Date().toISOString() })));
  const sorted = list => [...list].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
  globalThis.__RAWAQ_DB__ = {
    async groups() { return groups; },
    async categories() { return categories; },
    async items({ includeUnavailable = false } = {}) { return sorted(items.filter(i => includeUnavailable || i.available)); },
    async createItem(row) { const it = { id: randomUUID(), description: null, tag: null, ...row, updated_at: new Date().toISOString() }; items.push(it); return it; },
    async updateItem(id, patch) { const it = items.find(i => i.id === id); if (!it) return null; Object.assign(it, patch, { updated_at: new Date().toISOString() }); return it; },
    async deleteItem(id) { const n = items.length; items = items.filter(i => i.id !== id); return items.length < n; }
  };
  console.log("Using in-memory database (SUPABASE_URL not set)");
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json", ".ico": "image/x-icon" };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname.startsWith("/api/")) {
    const file = join(root, normalize(url.pathname).replace(/^[\\/]+/, "") + ".js");
    if (!file.startsWith(join(root, "api")) || !existsSync(file)) { res.statusCode = 404; return res.end("Not found"); }
    let body = "";
    for await (const chunk of req) body += chunk;
    req.query = Object.fromEntries(url.searchParams);
    req.body = body;
    const mod = await import(pathToFileURL(file).href + "?t=" + statSync(file).mtimeMs);
    return mod.default(req, res);
  }
  // like Vercel: only files inside public/ are served
  const pub = join(root, "public");
  const p = normalize(decodeURIComponent(url.pathname)).replace(/^[\\/]+/, "");
  let file = join(pub, p);
  if (!file.startsWith(pub)) { res.statusCode = 403; return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  else if (!existsSync(file) && existsSync(file + ".html")) file += ".html";
  if (!existsSync(file)) { res.statusCode = 404; return res.end("Not found"); }
  res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");
  res.setHeader("Cache-Control", "no-store");
  res.end(readFileSync(file));
}).listen(Number(process.env.PORT) || 3000, () => console.log(`Rawaq dev server on http://localhost:${process.env.PORT || 3000}`));
