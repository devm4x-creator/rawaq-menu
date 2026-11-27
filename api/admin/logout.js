import { clearSession } from "../../lib/auth.js";
import { route, send } from "../../lib/http.js";

export default route(["POST"], async (req, res) => {
  clearSession(req, res);
  send(res, 200, { ok: true });
});
