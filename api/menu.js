// Public menu: groups → categories → available items.
import { db } from "../lib/db.js";
import { route, send } from "../lib/http.js";

export default route(["GET"], async (req, res) => {
  const d = db();
  const [groups, categories, items] = await Promise.all([d.groups(), d.categories(), d.items()]);
  const byCat = {};
  for (const it of items) (byCat[it.category_id] ||= []).push({ id: it.id, name: it.name, price: it.price, description: it.description, tag: it.tag });
  const menu = groups.map(g => ({
    id: g.id, title: g.title, title_ar: g.title_ar,
    categories: categories.filter(c => c.group_id === g.id).map(c => ({
      id: c.id, title: c.title, chip: c.chip, title_ar: c.title_ar, style: c.style, note: c.note, items: byCat[c.id] || []
    }))
  }));
  // Browsers always revalidate (owner edits show immediately on reload); only Vercel's CDN
  // keeps a copy for 10 s, and may serve it a little longer if Supabase is slow.
  send(res, 200, { groups: menu }, {
    "Cache-Control": "no-cache",
    "Vercel-CDN-Cache-Control": "max-age=10, stale-while-revalidate=60"
  });
});
