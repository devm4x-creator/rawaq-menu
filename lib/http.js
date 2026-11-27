import { isAuthed } from "./auth.js";

export function send(res, status, data, headers = {}) {
  for (const [k, v] of Object.entries({ "Cache-Control": "no-store", ...headers })) res.setHeader(k, v);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

// Wraps a handler: method check, JSON body parsing, error handling, optional auth + CSRF guard.
export function route(methods, handler, { admin = false } = {}) {
  return async (req, res) => {
    try {
      if (!methods.includes(req.method)) return send(res, 405, { error: "Méthode non autorisée" }, { Allow: methods.join(", ") });
      if (admin) {
        if (!isAuthed(req)) return send(res, 401, { error: "Session expirée, reconnectez-vous." });
        // state-changing calls must come from our own page (SameSite cookie + custom header)
        if (req.method !== "GET" && req.headers["x-rawaq"] !== "1") return send(res, 403, { error: "Requête refusée" });
      }
      if (req.method !== "GET" && typeof req.body === "string") {
        try { req.body = JSON.parse(req.body || "{}"); } catch { return send(res, 400, { error: "JSON invalide" }); }
      }
      req.body = req.body || {};
      await handler(req, res);
    } catch (e) {
      console.error(e);
      send(res, e.status && e.status < 500 ? e.status : 500, { error: e.status && e.status < 500 ? e.message : "Erreur serveur, réessayez." });
    }
  };
}

export function bad(message) { return Object.assign(new Error(message), { status: 400 }); }
