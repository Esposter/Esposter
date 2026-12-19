# Lint Directives

A disable directive is an exception the repository records in the code, so each one has to say what forces it. This page owns the kinds a reason opens with, the admission test a directive passes before it is written, and the exemption shapes that take a whole file or a whole class of files out of a rule without a directive in each line. The lint check that holds the form is in the `comments` plugin, and the template half is a workspace test. Where a rule's ban is written is the [enforcement ladder](../enforcement-ladder/design.md); the spellings a directive takes per pass are in [the lint toolchain](../lint-toolchain/design.md).

**Status.** The kind check is on for the whole tree in `oxlint.config.ts`, and every script and template directive opens with a kind. The directives that fitted none were each a rule that misread the code or a fixable cause, and were settled that way: a `void` query is a signal the verb rule skips, a harness failure throws the repository's own operation error, a game's published numbers are not math constants for `genshin-world`'s tests, and a vote's press is one store action so no template calls a delete.

## The admission test

A directive is written only when three things hold together. The rule is right about the code it fires on, so the finding is real and not a misread. The code cannot change to satisfy the rule, because the constraint sits outside the file: the host it runs in, a defect in a tool, the designed way out of a ban, or what the type system cannot express. And the reason names that constraint first.

A reason that fits none of the four kinds is not a fifth kind. It is either a rule that misreads this code, which is fixed at the rule by the cheapest of an existing option, a narrower scope, or a rule of our own, or a fixable cause in the code, which is fixed there.

## The four kinds

| Kind        | What forces the code                                | Lifetime                  |
| :---------- | :-------------------------------------------------- | :------------------------ |
| `runtime`   | the host or environment the code runs in            | as long as the host       |
| `upstream`  | a defect in a tool or a library, named by its issue | until a release fixes it  |
| `exception` | a ban's designed way out, one of its named forms    | as long as the ban        |
| `limit`     | what the compiler cannot express                    | until the type system can |

A `no-await-in-loop` directive is the one exception to the kind prefix. Its reason opens with the shape the [sequential loops](../../../../.agents/skills/runtime-efficiency/references/sequential-loops.md) page names, which the loop rule reads.

The check holds the form only. It reads that a reason opens with a kind and that an `upstream` reason names its tracker reference, and it cannot tell a true `runtime` reason from a false one. That reading stays with the reviewer, and the census's ranked reasons are where a repeated one shows up.

```mermaid
flowchart TD
  DIRECTIVE["a directive"] --> RULE{"the rule is the loop rule?"}
  RULE -->|yes| SHAPE{"reason opens with a shape the sequential-loops page names?"}
  SHAPE -->|yes| OK["accepted as an exception"]
  SHAPE -->|no| REPORT["reported"]
  RULE -->|no| KIND{"reason opens with one of the four kinds?"}
  KIND -->|no| REPORT
  KIND -->|upstream| ISSUE{"names its tracker reference?"}
  ISSUE -->|no| REPORT
  ISSUE -->|yes| OK2["accepted"]
  KIND -->|other kinds| OK2
```

Template directives take the same form. Vize's tree carries no comment a linter can read, so the workspace test over template directive reasons checks the kind as it checks the reason.

## Exemption shapes

A whole-file exemption takes a rule off in a configuration entry with a one-line comment describing the files. The first three shapes live in `oxlint.config.ts`. Renderless templates are the fourth shape and live in `vite/vueOptions.ts`, where Vize reads template rules.

- **The one definition.** A file that is the single place a rule protects, such as the route-path table that spells each route once or the constant that spells the site name. The override names those files with the rule off.
- **The fixture class.** A test suite whose subject is the text a rule reads, so its fixtures must spell the violation the rule reports. The override names the suites and the rules their fixtures spell.
- **The vendored declaration.** A third-party declaration file kept verbatim so it diffs against its upstream, whose names are the upstream's own. The override names that one file and the rule its names would break.
- **The renderless template.** A component runs its controller or creates scene objects in script and leaves its inline template empty. Vize's `vue/valid-template-root` stays enabled by default, and the override lists each exempt file by path. A workspace test compares the list with the tracked components that have empty inline templates. Whitespace and comments leave a template empty, and a `src` attribute identifies an external template.

A single excused line takes a directive with its kind.

## Decisions

**The kind is a prefix in the reason.** The reason is already required and already the one place a reader looks, and a prefix costs one word per directive. A structured marker beside the reason would add syntax the directive grammar has no slot for.

**The loop rule's shape names stay.** They are the exception kind's vocabulary for that one rule, and a reader scanning loops expects them. Renaming every loop reason to open with the exception kind and then the shape would rewrite the largest set of directives to repeat what the shape already says.

**An upstream reason names its tracker reference.** An upstream directive is the one kind meant to expire, and an expiry with no reference cannot be checked against a release. A free-text note is how a stale workaround outlives its defect.

**The check holds the whole tree.** A rollout stage nobody widens is a stage that never ends, so the check covers every script and template at once, and every existing reason was rewritten in the change that turned it on.

**No count is checked.** A ceiling per kind or per rule would be a committed number that goes stale on the first deleted directive and fails a change for improving things, so the census reports the figures on demand and they stay in the session that ran it. Rejected: a committed ceiling that only ratchets down, and a CI gate on the total.

**The census lints a disposable copy.** Oxlint has no flag that ignores inline directives, so the census copies the committed tree with its directive keywords neutralised, and every suppressed finding surfaces with its rule and message, attributed to the selector entry it hit. Rejected: editing the working tree and restoring it, which collides with the other sessions committing in the same checkout. When oxlint ships such a flag, the copy goes and the flag is the census.

**Order is data, not a directive.** A declaration whose order a consumer depends on keeps that order in an explicit ordered list, and its object keys are alphabetised so the sorting rule applies to them. A directive is not the way to keep a declared order.

**Renderless exemptions use individual paths.** A repository-wide exemption would hide invalid roots in rendered components. A directive in each empty template would repeat the same reason, and a folder glob would include rendered siblings or miss renderless pieces elsewhere. The check matches whitespace and complete comments across the original template so its classification cannot change when text is removed.

## Key files

| File                                                               | Role                                                                                     |
| :----------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `scripts/src/oxlint/comments.ts`                                   | the `comments` plugin, whose `require-directive-kind` holds the kind prefix              |
| `scripts/src/services/oxlint/**`                                   | the rule bodies the plugin loads, including the directive reason and kind checks         |
| `scripts/src/workspace/templates/templateDirectiveReasons.test.ts` | the template half, which checks each template directive's reason and kind                |
| `scripts/src/workspace/templates/renderlessTemplateScope.test.ts`  | checks the enabled default and compares tracked empty templates with the exemption paths |
| `scripts/src/sweeps/directives/index.ts`                           | the census (`pnpm ai:sweep:directives`) that ranks repeated reasons                      |
| `oxlint.config.ts`                                                 | the enabled kind rule and Oxlint's exemption overrides                                   |
| `vite/vueOptions.ts`                                               | Vize's root rule and its renderless exemption paths                                      |
| `.agents/skills/oxlint/SKILL.md`                                   | the directive conventions a session writes from, with the exemption shapes               |
| `.agents/skills/oxlint/references/custom-js-plugins.md`            | the plugin decision tree, whose repeated-reason gate reads the census                    |
| `.agents/skills/oxlint/references/stale-directives.md`             | the stale-directive page, where an expiring `upstream` directive is found                |
| `AGENTS.md`                                                        | the owners table row that points here                                                    |

## Sources

- [Vize's template root rule](https://github.com/ubugeeei-prod/vize/blob/main/docs/content/rules/reference/vue-valid-template-root.md) defines valid root content for single-file components.
- [Vue's fragment guide](https://v3-migration.vuejs.org/new/fragments) documents support for multiple roots. Pages, layouts, and server components have a separate single-root rule in the Vize configuration.
