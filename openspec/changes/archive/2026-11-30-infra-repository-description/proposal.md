# Repository description from the shared site description

## Why

`apps/web/configuration/constants.ts` declares `SITE_DESCRIPTION` as the one sentence the site describes itself by, and `apps/web` reads it for its manifest, its site config and its page heads. It sits in the web app because a `packages/shared` export needs two packages naming it. `apps/infra` still writes its own sentence into the GitHub repository's `description`, in `apps/infra/src/github/repository.ts`, so the product's description lives in two places and they already differ.

The two strings are not the same:

- GitHub: "A nice and casual place for posting random things."
- `SITE_DESCRIPTION`: "Esposter is a nice and casual place for posting random things."

Making the GitHub description read `SITE_DESCRIPTION` would move the constant into `@esposter/shared`, which `apps/infra` already depends on, and import it there. It would also change the live repository description on the next Pulumi apply, so which wording the repository shows is the owner's call, not the code's.

## What changes

- The owner decides which sentence the repository shows: the shared one, or the shorter one GitHub shows today with the description kept as its own literal.
- The decided wording is then written in one place, and `apps/infra` either imports `SITE_DESCRIPTION` or keeps its literal with a comment saying why it is kept apart.

## Out of scope

- Any other repository setting. Only `description` is in question.
- The naming lint for `apps/infra`, which is off there on purpose: a deployed resource keeps the name its provider shows it by.
