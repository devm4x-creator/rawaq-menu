import { isAuthed } from "../../lib/auth.js";
import { route, send } from "../../lib/http.js";

export default route(["GET"], async (req, res) => send(res, 200, { authed: isAuthed(req) }));
