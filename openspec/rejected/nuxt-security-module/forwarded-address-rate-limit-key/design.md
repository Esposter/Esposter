# Rate-limit key from a forwarded address

The protection that a forwarded-address or client-IP header written by the client does not change the key a request is rate limited under. The [upstream audit](../../../specs/nuxt-security-module/upstream/design.md) recorded it as a requirement of the module, since a limiter keyed on such a header can be sidestepped by sending a different address.

**Why not:** The module has no rate limiter, since `368c6e8668` dropped it with no caller, so the requirement has no limiter to hold. The app's own limiter ([rate limiting](../../../specs/architecture/rate-limiting/design.md)) already keeps the protection: an anonymous caller is keyed on the address the front end appended, the rightmost entry of `x-forwarded-for`, which a client cannot write (`apps/web/server/services/request/getIpAddress.ts`). A custom client-IP header is not built either, because a client-written header is the spoofing defect #196 names.
