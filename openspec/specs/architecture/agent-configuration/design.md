# Agent configuration

Coding agents read a tree of repo-specific configuration: skills that state conventions, workflow scripts, sweep ledgers, and the permission allowlist. That tree is stored **once**, at `.agents/`, under a vendor-neutral name. `.claude` is a symlink pointing at it, so Claude Code — the agent this repo is driven by day to day — resolves `.claude/skills` and `.claude/settings.local.json` without a second copy of anything. The instruction file is vendor-neutral too: `AGENTS.md`, which Claude Code loads wherever a project has no `CLAUDE.md`, so no vendor's name is needed for it at all.

The direction matters. The vendor-neutral path owns the bytes and every tool configuration is written against it; the vendor path is the alias. Adding a second agent means adding a second symlink, never moving files or teaching the toolchain a new root.

## Every tool reads the real path

Globbers follow directory symlinks. A repo-wide walk that treated `.claude` as an ordinary directory would therefore enumerate the entire agent tree a second time under a second name — and, worse, would do so through the worktrees directory, where each entry is a full copy of the monorepo. So each tool that walks through a symlink ignores the alias, and the real path is what tools are pointed at.

```mermaid
flowchart LR
  Agent[Claude Code] --> Alias[".claude (symlink)"]
  Alias -->|resolves to| Tree[".agents — skills, workflows, ledgers, settings"]
  Tree --> Worktrees[".agents/worktrees — a full repo copy per live agent"]

  subgraph Tooling
    Vitest[vitest.config.ts]
    Oxlint[oxlint.config.ts]
    Oxfmt["@esposter/configuration/oxfmt"]
  end

  Tooling -->|include and lint| Tree
  Tooling -. ignored where walked .-> Alias
  Tooling -. ignored .-> Worktrees
```

`AGENT_DIRECTORY`, `AGENT_ALIAS_DIRECTORY` and `AGENT_WORKTREES_DIRECTORY` in `@esposter/configuration` are the single source for all three paths, so anything that can import interpolates them instead of repeating a literal. The formatter's configuration lives in the package and imports the worktrees one, and the root oxlint config imports both. The one copy that cannot import is `.gitignore`, which has no imports, so it repeats the literal and `scripts/src/workspace/agents/agentDirectories.test.ts` pins it to its constant. A copy can be silently un-excluded by an unrelated edit that widens a glob, and nothing else would notice.

Which literal a tool needs follows from how far it walks, so the two exclusions are not interchangeable:

| Exclusion           | Needed by          | Not needed by                                                                                                                                        |
| ------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude` alias     | oxlint             | oxfmt and VS Code search, neither of which follows a directory symlink; git, which stores it                                                         |
| `.agents/worktrees` | oxlint, oxfmt, git | Vitest, whose globs are rooted at the workspace members; the root TypeScript program, which compiles the root config files and descends into nothing |

Only the agent harness's machine-local `.git/info/exclude` hides live worktrees from git on the machine that made them. No clone, CI runner, or non-git tool ever reads that file, which is why `.gitignore` carries the exclusion too and each tool states it in its own configuration.

One vendor path sits beside the tree rather than inside it: `.claude-plugin/marketplace.json`, which makes the repository a Claude Code plugin marketplace. The tool reads that file at that exact root path and no other, so it cannot be moved under `.agents/` or aliased; it names the plugins the repository ships, each a workspace package ([persona plugin](../../infra/claude-interface/persona-plugin/README.md)), and holds nothing an agent reads.

The plugin commands write `.agents/settings.json` rather than a local sibling, because that is where the enable they are toggling lives: `claude plugin disable` flips the checked-in `true` to `false` and `enable` flips it back, so either leaves a tracked file modified and a session that commits by pathspec without reading `git status` ships it to every clone. There is no untracked escape hatch — `.agents/settings.local.json` is checked in too, holding permissions and nothing else (the `claude-permissions` skill).

## An agent's programs live in `scripts/`, not in `.agents/`

A recipe pasted into a skill page or a ledger rots silently, for the reasons `.agents/skills/skill-authoring/references/embedded-recipes.md` gives. So a recipe that is more than one command has its entrypoint at `scripts/src/<domain>/<verb>/index.ts` and its functions under `scripts/src/services/<domain>/<verb>/` with a colocated test, where the repository's own toolchain already reaches it: no runner, project or config entry is added to make that work.

The tree stays free of executables for one reason — it is the rules an agent reads, and a path inside it should never have to be asked whether it is a rule or a tool. A check **about** the agent tree is an ordinary `scripts` test, which is why `scripts/src/workspace/agents/agentDirectories.test.ts` sits with the other workspace invariants rather than beside the thing it checks.

```mermaid
flowchart LR
  Recipe["A recipe in a skill or ledger"] --> Gate{"One command, logic in its pattern"}
  Gate -->|yes| Fence["Stays in its fence"]
  Gate -->|no| Script["scripts/src/domain/verb/ + colocated test"]
  Fence -->|needs a fix| Script
  Script --> Name["pnpm ai:domain:verb"]
  Name --> Page["The page keeps the one line and the why"]
```

Those scripts are named **`ai:<domain>:`**`<verb>`, and the prefix is decided by audience rather than by what the script does: `ai:sweep:*` carries the sweep scans, `ai:review` the review run, while `graph:gen`, `outdated:dependencies` and `update:node` — what a person runs by hand — keep their plain names. The prefix guards nothing; it tells whoever opens the manifest which entries were not written for them.

## Configuration there, documentation in public

Documentation is **public by default**. Everything explanatory lives in `openspec/`, which GitHub renders, diagrams included — it is written for a person in a browser, and hiding it in a dotfolder is what stops it being read.

`.agents/` holds only what a machine consumes:

| Lives in `.agents/`                                  | Lives in `openspec/`                               |
| ---------------------------------------------------- | -------------------------------------------------- |
| Skills — conventions written as agent instructions   | The decision a convention encodes, and its why     |
| The `ai:`-prefixed scripts' invocations              | What a script is for and when to reach for it      |
| Sweep ledgers — each question's notes, keyed by path | The convention a sweep is carrying across the repo |
| Harness settings and the permission allowlist        | Nothing — it is pure tool configuration            |
| Issue tracker, triage label, and domain-doc pointers | Nothing — command recipes for one toolchain        |

The test is whether a human would ever want to read it on GitHub. If the answer is yes, it is documentation and belongs under `openspec/`; a skill then links to that page instead of restating it, so one topic keeps one owner.

## Sweep coverage

A table row marked **the rest** covers the files below its directory after excluding the files and subtrees named in other rows. A change confined to those exclusions leaves the sampled remainder alone. A note on the remainder becomes stale when no files remain. File-based questions still count each tracked file once, independently of the notes table.

A folder sweep dates the files that existed in the sweep's Git tree and still belong to the question. An ordinary trailer identifies that tree by its recording commit. A carried trailer supplies the original author's day, so coverage uses the newest first-parent commit whose author date is on or before that day. An exact file trailer can carry a verdict to a renamed path. A folder reopen reaches the currently tracked files in scope.

```mermaid
flowchart LR
  TRAILER["Sweep or reopen trailer"] --> PATH{"How is coverage named?"}
  PATH -->|"Folder sweep"| TREE["Historical Git tree"]
  TREE --> SCOPE["Currently tracked files in scope"]
  PATH -->|"Exact file or folder reopen"| SCOPE
  SCOPE --> CELLS["File coverage"]
```

The status and sample commands read historical trees only for folder sweeps. Trailers that reach the same revision share one listing within the command.

## Vendored skills

A third-party skill the repository depends on — Vuetify 0's, for the [UI library](../ui-library/design.md) — is copied into `.agents/skills/` by the skills installer and committed, so every checkout and every cloud session has it without an install step. The installer records what it copied in `skills-lock.json` at the repository root: the source, the path, the commit the copy came from and a `computedHash` of the copied folder. `pnpm dlx skills update <name> -p -y` refreshes a copy from its publisher and rewrites that record in the same run, so the copy and its hash always agree.

A vendored skill is a dependency, not ours, and it is never hand-edited: its frontmatter, prose and citations are its publisher's, and its copy is the publisher's bytes. `scripts/src/workspace/agents/vendoredSkills.test.ts` holds each copy to the `computedHash` its lock records, so a hand edit fails the suite, and the root `oxfmt.config.ts` leaves each folder the lock names out of the formatter, so a commit never rewrites a copy. So every scan over the agent tree — the skill-docs checks, the citation and stale-name tests, the prose sweeps and the skills ledger — reads the lock file and leaves the skills it names out, the way it leaves `node_modules` out. The exclusion is derived from the installer's own record, so installing or removing a skill needs no edit anywhere else. A correction the repository needs to a vendored skill's advice lives in the repository's own skill, which names the vendored skill and says which wins, as the `ui-library` skill does.

A vendored copy's generated sections are the publisher's too. Vuetify 0's skill marks its counts, component list and API sections with a notice naming "scripts/generate-skill.ts", a script in the publisher's repository, where it runs as the package's "skill" script and rebuilds the sections from the package's own source, barrels and maturity file. The repository holds no copy of that script and regenerates nothing in a copy; a section that drifts is regenerated in the publisher's repository and reaches this one through an update of the copy.

A dependency's own skill is the other kind: pnpm detects `.agents/skills/` on install and links skills from packages granted `skills: true` in `pnpm-workspace.yaml`. Each symlink is named after the skill (some with a `pnpm-` prefix, such as `pnpm-drizzle-kit-drizzle`) and points into the package's `node_modules` copy. pnpm writes `.agents/skills/.gitignore` beside the links to keep them out of git. That ignore file lists only what the install that wrote it linked, so a worktree installed for a few packages writes a shorter one. The root `.gitignore` ignores it in turn, so each checkout keeps its own.

## The engineering skills look for `docs/agents/`

The installed Matt Pocock engineering skills — `triage`, `to-tickets`, `to-spec`, `wayfinder`, `grill-with-docs`,
`improve-codebase-architecture` — were scaffolded to read their configuration from `docs/agents/*.md`, and several
say so literally: one of them tells the user to re-run `/setup-matt-pocock-skills` when `docs/agents/issue-tracker.md`
is missing. **It is not missing; it is at `.agents/issue-tracker.md`**, because this repo has no root `docs/` folder
at all — the specs live in `openspec/`, and a second root-level `docs/` would read as a rival to it.

`AGENTS.md` names the real paths, so a skill that reads the instruction file first finds them. Re-running the setup
skill is what to avoid: it writes a fresh copy under `docs/agents/`, leaving two sources of truth and creating the
root `docs/` folder this layout exists to avoid. Point the skill at `.agents/` instead.

## Key files

| Path                                                                        | Role                                                                                                                                                                                                           |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.agents`                                                                   | The agent tree — skills, workflows, ledgers, harness settings                                                                                                                                                  |
| `.agents/settings.json`                                                     | Checked-in harness settings — the marketplace a checkout declares for itself, the plugins it enables, the auto-update that re-pins them, the persona's status line, and the context size a session compacts at |
| `scripts/src/services/sweeps/readVendoredSkillNames.ts`                     | Reads the lock file's skill names, which `readSweepFilePaths` and the skills ledger leave out                                                                                                                  |
| `scripts/src/services/sweeps/ledgerCoverage/expandLedgerEvents.ts`          | Resolves coverage trailers to the files they reach                                                                                                                                                             |
| `scripts/src/services/sweeps/ledgerCoverage/createLedgerSweepFileReader.ts` | Looks up the historical Git trees for folder sweeps                                                                                                                                                            |
| `skills-lock.json`                                                          | The skills installer's record of the vendored skills, which every agent-tree scan leaves out                                                                                                                   |
| `oxfmt.config.ts`                                                           | The root formatter config, which leaves each vendored skill's folder out, derived from the same lock                                                                                                           |
| `scripts/src/workspace/agents/vendoredSkills.test.ts`                       | Holds each vendored copy to the `computedHash` its lock records                                                                                                                                                |
| `.claude`                                                                   | Symlink alias to `.agents` so Claude Code resolves its own paths                                                                                                                                               |
| `.claude-plugin/marketplace.json`                                           | The repository as a Claude Code plugin marketplace — the one vendor path the tool fixes at root                                                                                                                |
| `AGENTS.md`                                                                 | Repo instruction file, the only one: Claude Code loads it where no `CLAUDE.md` exists                                                                                                                          |
| `packages/configuration/src/services/constants.ts`                          | `AGENT_DIRECTORY`, `AGENT_ALIAS_DIRECTORY` and `AGENT_WORKTREES_DIRECTORY`                                                                                                                                     |
| `scripts/src/workspace/agents/agentDirectories.test.ts`                     | Pins the worktrees exclusion in `.gitignore`, which cannot import it                                                                                                                                           |
| `scripts/src/workspace/docs/citations.test.ts`                              | Fails on a cited repo path or skill name in the specs, the tree, a README or a source comment that resolves nowhere                                                                                            |
| `scripts/src/workspace/docs/skillDocs.test.ts`                              | Fails on every `ai:sweep:skill-docs` finding but the budget                                                                                                                                                    |
| `scripts/src/workspace/docs/staleNames.test.ts`                             | Fails on a backticked code name in the same trees, or in a source file's comment, that neither the code nor a dependency holds                                                                                 |

## Sources

- [vuetifyjs/0](https://github.com/vuetifyjs/0) — Vuetify's repository, which holds the generator the vendored skill's notice names and the copy this design describes.
