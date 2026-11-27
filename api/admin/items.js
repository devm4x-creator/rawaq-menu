// Owner API: list / create / update / delete menu items. Requires the admin session cookie.
//   GET                      → { categories, items }   (includes unavailable items)
//   POST   { category_id, name, price, description, tag }
//   PATCH  ?id=…  { any of name, price, description, tag, available, position }
//   DELETE ?id=…
import { db } from "../../lib/db.js";
import { route, send, bad } from "../../lib/http.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(v, field, max, { required = false } = {}) {
  if (v === undefined) return undefined;
  if (v === null || (typeof v === "string" && v.trim() === "")) {
    if (required) throw bad(`${field} est obligatoire`);
    return null;
  }
  if (typeof v !== "string") throw bad(`${field} invalide`);
  const t = v.trim().replace(/\s+/g, " ");
  if (t.length > max) throw bad(`${field} : ${max} caractères maximum`);
  return t;
}
function price(v) {
  if (v === undefined) return undefined;
  if (v === null || v === "") return null;
  const n = typeof v === "string" ? Number(v.replace(/\s/g, "")) : v;
  if (!Number.isInteger(n) || n < 0 || n > 1000000) throw bad("Prix invalide (nombre entier en DA)");
  return n;
}
function clean(body, { creating }) {
  const out = {};
  const name = text(body.name, "Le nom", 80, { required: creating || body.name !== undefined });
  if (name !== undefined) out.name = name;
  const p = price(body.price); if (p !== undefined) out.price = p;
  const d = text(body.description, "La description", 200); if (d !== undefined) out.description = d;
  const t = text(body.tag, "Le badge", 20); if (t !== undefined) out.tag = t;
  if (body.available !== undefined) { if (typeof body.available !== "boolean") throw bad("Disponibilité invalide"); out.available = body.available; }
  if (body.position !== undefined) { if (!Number.isInteger(body.position) || body.position < 0 || body.position > 10000) throw bad("Position invalide"); out.position = body.position; }
  return out;
}

export default route(["GET", "POST", "PATCH", "DELETE"], async (req, res) => {
  const d = db();
  const id = req.query?.id;

  if (req.method === "GET") {
    const [categories, items] = await Promise.all([d.categories(), d.items({ includeUnavailable: true })]);
    return send(res, 200, { categories, items });
  }

  if (req.method === "POST") {
    const categories = await d.categories();
    const cat = categories.find(c => c.id === req.body.category_id);
    if (!cat) throw bad("Catégorie inconnue");
    const row = clean(req.body, { creating: true });
    if (cat.style === "list" && (row.price === null || row.price === undefined)) throw bad("Le prix est obligatoire");
    const existing = (await d.items({ includeUnavailable: true })).filter(i => i.category_id === cat.id);
    row.category_id = cat.id;
    row.position = existing.reduce((m, i) => Math.max(m, i.position + 1), 0);
    row.available = true;
    return send(res, 201, { item: await d.createItem(row) });
  }

  if (!id || !UUID.test(id)) throw bad("Identifiant manquant");

  if (req.method === "PATCH") {
    const patch = clean(req.body, { creating: false });
    if (!Object.keys(patch).length) throw bad("Rien à modifier");
    if (patch.price === null) {
      const item = (await d.items({ includeUnavailable: true })).find(i => i.id === id);
      const cat = item && (await d.categories()).find(c => c.id === item.category_id);
      if (cat?.style === "list") throw bad("Le prix est obligatoire");
    }
    const item = await d.updateItem(id, patch);
    if (!item) return send(res, 404, { error: "Produit introuvable" });
    return send(res, 200, { item });
  }

  if (req.method === "DELETE") {
    const ok = await d.deleteItem(id);
    return ok ? send(res, 200, { ok: true }) : send(res, 404, { error: "Produit introuvable" });
  }
}, { admin: true });
