# Holding a dependency

Read when a bump has to be stopped — at a major, inside one, behind a dist-tag, or altogether — or when `pnpm outdated:dependencies` lists a package as held and the question is what pairs with the rule. `SKILL.md` keeps the one line that a hold is a `packageRules` entry whose `description` is the reason; this page is which catalog range goes beside each kind of rule.

A hold is a `packageRules` entry naming the packages exactly (`matchPackageNames`; the report throws on a glob or regex, because it matches names and nothing else) and carrying the reason as its `description` and nowhere else — the report prints it. The catalog range beside it says what **pnpm** may resolve, and the two are one cap in two dialects:

- **A cap at a major needs only the rule** — the caret already stops a re-resolve, in the catalog and `overrides:` alike, and the rule's `allowedVersions` names the next major as the ceiling.
- **A cap inside a major needs the rule and a tilde** — a caret would float `pnpm refresh:lockfile` straight into it — and the rule's `allowedVersions` names the next minor. A family whose packages pin each other to their own exact version is one rule over all of them; the rule and the tilde widen back together.
- **A dedicated pass is `enabled: false`** beside an exact pin. A package aliased under `overrides:` is matched by its resolved name, so the rule names the alias target beside the alias.
- **An exact pin on a prerelease line is `followTag`** — no `^`, since a caret would float it across the per-commit builds a publisher ships under a dist-tag per branch. The report follows the same tag: `pnpm outdated:dependencies` asks the registry for it rather than `latest` for a followed package.

**A hold follows the read of the tool's own options.** A change that breaks us may be deliberate, with a switch that adopts it: the release notes, the pull request and the installed source say. A hold or workaround is written only once there is no such switch, or its only one is marked internal or costs more than the hold, and its `description` says which.

**A hold stops a line, never the package.** A held major or minor is the version the rule forbids; every release inside the line it allows (a patch under a tilde, a minor under a caret) is an ordinary bump and is taken like any other. The report lists the newest version the rule allows as a bump row and the held latest apart, and a hold's `description` and the catalog's `@TODO` name the line in words ("the next minor", "the next major") and never a version number, so neither goes stale when the line moves.
