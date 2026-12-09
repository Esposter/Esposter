# Anti-forgery token on state-changing requests

A double submit cookie for the app's state-changing requests: a safe request receives a random token in a cookie, and a state-changing request is refused unless its anti-forgery header repeats that token, the form the [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) describes. The [upstream audit](../../../specs/nuxt-security-module/upstream/design.md) recorded it as a requirement of the module.

**Why not:** The app keeps the module's CSRF off, and the module has no such middleware. The session cookie is the guard for cookie-authenticated mutations: better-auth's `SameSite=Lax` withholds it from a cross-site POST, and a JSON tRPC mutation needs a CORS preflight the allowlist refuses. The module's middleware, helpers and option were dropped in `368c6e8668`, with no caller left to keep them.
