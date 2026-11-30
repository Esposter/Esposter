# Repository description from the shared site description

## Decision

The import option, chosen 2026-11-30: one sentence for the product, declared once. The repository's shorter sentence was a second definition that had already drifted from the site's.

## Decision needed

Which sentence the GitHub repository's `description` shows. The code cannot settle it, because the two candidates differ in content, not only in how they are written.

## Options

- **Import the shared description.** `SITE_DESCRIPTION` moves from `apps/web/configuration/constants.ts` back into `@esposter/shared`, which then has two readers, and `apps/infra/src/github/repository.ts` sets `description: SITE_DESCRIPTION` from there, so the repository and the site describe the product with one sentence. Rejected alternative: keeping the literal, which leaves two sentences that already disagree. Chosen if the owner wants "Esposter is …" on GitHub.
- **Keep the GitHub sentence and say so.** The literal stays in `repository.ts`, with a comment that the repository's description is deliberately not `SITE_DESCRIPTION`, so the next review does not flag it again. Chosen if the owner wants GitHub's shorter sentence.

## Cost of each

Either option is a single-file edit. The import option changes the live repository description on the next `pulumi up` of the `prod` stack, through the `github.Repository` resource. The keep option changes nothing live.

## Verification

- Import option: the `pulumi preview` on `ai/queue` shows the `description` diff as the only change on the repository resource.
- Keep option: a comment on the literal names the reason, and no import of `SITE_DESCRIPTION` is added to `apps/infra`.

## Open Questions

- Which sentence the owner wants shown on GitHub.
