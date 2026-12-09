# Per-route rate limits in route rules

A route's own rate limit, set in that route's rules, so requests to that route are limited differently from the default. The [upstream audit](../../../specs/nuxt-security-module/upstream/design.md) recorded it as a requirement of the module.

**Why not:** The module has no rate limiter for a route rule to set, since `368c6e8668` dropped it with no caller. The app's own limiter is the one rate-limit mechanism, as the [security posture](../../../specs/architecture/security-posture/design.md) records, and its budgets are the bindings in the [rate limiting](../../../specs/architecture/rate-limiting/design.md) design, not route rules.
