// Data access. In production this talks to Supabase's REST API with the service role key
// (server-side only — the key never reaches the browser). The local dev server can inject
// an in-memory implementation through globalThis.__RAWAQ_DB__.

function env(name) {
  const v = process.env[name];
  if (!v) throw Object.assign(new Error(`Missing environment variable ${name}`), { status: 500, expose: false });
  return v;
}

async function rest(path, { method = "GET", body, prefer } = {}) {
  const base = env("SUPABASE_URL").replace(/\/+$/, "");
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(`${base}/rest/v1/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) {
    const text = await r.text().catch(() => "");
    throw Object.assign(new Error(`Supabase ${method} ${path.split("?")[0]} failed (${r.status}): ${text.slice(0, 300)}`), { status: 502 });
  }
  return r.status === 204 ? null : r.json();
}

const supabaseDb = {
  async groups() { return rest("menu_groups?select=id,title,title_ar,position&order=position.asc"); },
  async categories() { return rest("menu_categories?select=id,group_id,title,chip,title_ar,style,note,position&order=position.asc"); },
  async items({ includeUnavailable = false } = {}) {
    const filter = includeUnavailable ? "" : "&available=eq.true";
    return rest(`menu_items?select=id,category_id,name,price,description,tag,available,position,updated_at${filter}&order=position.asc,name.asc`);
  },
  async createItem(row) { return (await rest("menu_items", { method: "POST", body: row, prefer: "return=representation" }))[0]; },
  async updateItem(id, patch) {
    const rows = await rest(`menu_items?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: patch, prefer: "return=representation" });
    return rows[0] || null;
  },
  async deleteItem(id) {
    const rows = await rest(`menu_items?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", prefer: "return=representation" });
    return rows.length > 0;
  }
};

export function db() { return globalThis.__RAWAQ_DB__ || supabaseDb; }
