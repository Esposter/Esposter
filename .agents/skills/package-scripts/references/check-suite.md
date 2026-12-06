# The Check Suite

Read when a change's tests are owed: from which directory, and which paths they take.

A session's one local check is **the tests of what the change touched**, run once after all the edits going out together; typecheck, lint, format and the tests the push reaches are CI's on the push (the `running-checks` skill).

Tests for what the change touched are passed as package-relative paths from `apps/web/` — root `pnpm test` is the whole suite and resolves a path against the repo root, so an `app/`-relative path matches nothing there: `pnpm test app/services/message/emoji app/components/Styled/EmojiPicker --run`. `--run` forces a single non-watch run; `-u` joins it only when a snapshot is being refreshed on purpose. Never the whole suite — the ban, and how the paths are scoped, are the `testing` skill's ("Never run the full suite locally"). A test-only edit runs the test file(s) it touched. Only a prose-only edit skips the step, and not one under `openspec/`, `.agents/` or a README: from `scripts/` it runs `src/workspace`, whose suites read its links, diagram labels, citations and names against the tree and every other page.

When CI goes red and a session is answering it, the failed check is reproduced as CI runs it, and the commands and the scope each runs at are the `running-checks` skill's ("A check CI owns, run locally"), with the `oxlint` skill's "Running lint" section owning the lanes.
