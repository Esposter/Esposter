// The one compatibility date: Nuxt's, the app Worker's, and the date `apps/jobs` and `apps/realtime` restate in their
// `wrangler.jsonc`, which cannot import it. It moves with the score review, never past the installed workerd's own
// Date. From 2026-11-17 workerd defaults to the new module registry, which the dev server's loader does not run on,
// so `nitro.ts` keeps the legacy registry for the dev server alone
export const compatibilityDate = "2026-12-08";
