# Who alerts a tRPC rejection

Read when wiring the error path of a tRPC call — deciding whether the caller alerts, the link already did, or neither should. This page holds the whole rule; the chain shapes the alert hangs off are `references/result-chains.md`.

`errorLink` owns the codes `ALERTED_ERROR_CODES` lists (`apps/web/app/services/trpc/constants.ts`), `FORBIDDEN` among them — it alerts them itself, so a caller stays the owner only of what it alone can see (a blob PUT, a local guard). Alerting again puts two identical toasts on screen for one failure. It owns `UNAUTHORIZED` too, which is a caller with no session: the link sends that caller to login with no toast, since the sign-in page says it all, and a background operation alerts instead, because it is no caller's own navigation.

**A caller never writes that check itself** — `createErrorAlert` is the one way a caller alerts a rejection, and it asks `checkIsAnsweredByErrorLink` before reaching the alert store. Spelled out per site, the guard is a line every caller can forget, and each one that does ships a double toast nothing catches. `error-alert/no-raw-error-alert` fails the line that writes `createAlert(<expr>.message, …)`, so the only shape left to get wrong is one inside a Vue template's inline handler, which oxlint hands no JS plugin. A sentence the caller composed — a validation message, a template literal — is not a rejection and stays on `createAlert`.

```ts
createErrorAlert(error);
```

Where a surface reports through the notification store instead — the resource areas do — `createErrorNotification(error)` is the same constructor wearing that store's shape, and a caller spelling out `createNotification({ severity: NotificationSeverity.Error, title: error.message })` is restating it.

- **That ownership is unconditional, and must stay that way.** The predicate is read off the error code alone, so any operation the link quietly declines to alert is an operation _nobody_ alerts — silence on both sides. `op.context.isBackground` therefore suppresses only the **login redirect**, never the alert: a background read failing is still a failure the user's own action caused, while a background `UNAUTHORIZED` (a background operation whose session has lapsed) must never move them. A `FORBIDDEN` moves nobody and is alerted like the other codes: it refuses a caller on the procedure's own terms, a survey respondent's link token among them, and signing in would not change the answer.
- **The redirect follows the code alone.** `UNAUTHORIZED` is a caller with no session, by the rule in `references/server-guards.md`, so the link navigates without probing the session. A permission refusal shares no code with it: a signed-in caller refused is `FORBIDDEN`.
- **One cause, one toast — the alert store coalesces, so nothing upstream has to.** A single rejection cause routinely rejects several operations at once (an attachment batch's file and thumbnail reads, every chunk of a paged sweep), and each arrives at `createAlert` separately. An identical alert (same text, same severity) still on screen has its dismissal refreshed instead of a second copy stacked behind it. So the fix for duplicate toasts is never to silence one of the operations — that trades a duplicate for the silence-on-both-sides failure that the "ownership is unconditional" bullet on this page rules out.
