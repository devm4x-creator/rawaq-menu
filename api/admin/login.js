import { checkPassword, setSession } from "../../lib/auth.js";
import { route, send } from "../../lib/http.js";

export default route(["POST"], async (req, res) => {
  if (req.headers["x-rawaq"] !== "1") return send(res, 403, { error: "Requête refusée" });
  if (!checkPassword(req.body.password)) {
    await new Promise(r => setTimeout(r, 800)); // slow down guessing
    return send(res, 401, { error: "Mot de passe incorrect" });
  }
  setSession(req, res);
  send(res, 200, { ok: true });
});
