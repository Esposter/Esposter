# Directive census

The census is the measuring half of the [lint redesign program](../2026-12-05-architecture-lint-redesign-program/design.md): one command that turns the tree's directives and the configuration's entries into the lists the later parts decide from.

## How it works

Oxlint offers no flag that ignores inline directives, so the census builds the finding set the directives hide. It exports the committed tree into a disposable copy, neutralises the directive keywords in the copy so they stop being directives, makes the existing dependency folders reachable from it, and runs the repository's own lint configuration over it with machine-readable output. Every finding in that run is a site a directive was suppressing, or a site some rule reports for want of a directive. The census tallies them by rule code, and for the selector-ban rule by the message of the entry that reported, which maps back to its list and selector.

```mermaid
flowchart TD
  HEAD["committed tree"] --> COPY["disposable copy, directive keywords neutralised"]
  COPY --> LINT["the real lint configuration, machine-readable output"]
  LINT --> RULES["findings by rule code"]
  LINT --> ENTRIES["selector-ban findings by entry message"]
  HEAD --> COMMENTS["every comment read by a parser"]
  COMMENTS --> DIRECTIVES["directives by rule and scope, reasons ranked"]
  COPY --> PROBE["a second run with each off entry switched on"]
  PROBE --> OFF["findings per off rule"]
```

The copy is built from the commit and never from the working tree, so a half-finished edit from another session in the same checkout cannot reach it, and the report names the commit it read. The checkout is never written to, and the copy is deleted on exit, success or failure. A copy whose lint backend cannot start fails the whole run with the step named; partial counts would read as a verdict.

The static directive count reads comments through a parser rather than a text search, so a directive quoted inside a lint-rule fixture is not counted. Reasons are compared with whitespace collapsed, since a long reason wraps across the lines of a block comment and the same reason would otherwise differ by its line breaks.

The probe reuses the copy. It turns each `off` rule on as an error with a command-line flag, which overrides the configuration's setting without editing the configuration, and counts what reports. An entry with findings is a deliberate suppression and its count says how deliberate. An entry with none is a candidate for deletion that a planted violation must still confirm, because a stale rule name also reports nothing.

## Decisions

**The census is a sweep scan under `scripts/src/sweeps/`, not a lint rule.** What it answers needs the whole tree and a lint run, which a plugin that sees one file cannot do, and the plugin page already sends whole-repo questions to a tested script. Rejected: a rule that counts directives, which would report on every file for a question about the set.

**The copy is the mechanism until oxlint ships a flag.** A request to the oxlint project for an inline-directive-ignoring option is the way the copy retires. Rejected: patching oxlint, and parsing the neutralised output to infer suppressed findings without a lint run, which would repeat the lint's own rule logic.

## Key files

| File                                      | Role                                                                                    |
| :---------------------------------------- | :-------------------------------------------------------------------------------------- |
| `oxlint.config.ts`                        | the configuration the copy is linted with and the source of the `off` entries probed    |
| `package.json`                            | gains the root `ai:sweep:directives` script beside the other scans                      |
| `scripts/package.json`                    | holds the scan's own script                                                             |
| `.agents/skills/package-scripts/SKILL.md` | lists the scan in the `ai:*` catalogue                                                  |
| `scripts/src/oxlint/comments.ts`          | the plugin whose directive reading the census agrees with on what counts as a directive |

The scan itself is new:

```text
scripts/src/sweeps/directives/
  index.ts              the entry the script runs
  buildCopy.ts          export, neutralise, link dependencies, clean up
  tallyFindings.ts      findings by rule and by selector entry
  readDirectives.ts     parser-read comments, grouped by rule and scope
  rankReasons.ts        whitespace-collapsed reasons, most repeated first
  probeOffEntries.ts    the second run over the off entries
```

## Notes

- The neutralised copy changes the text of the lint plugins' own sources, which mention the directive keywords. That is harmless to the count because the directive reading and the neutralising agree on what they replace, and the report ignores findings from the comment rules, which read the neutralised text.
- A template directive is neutralised in the copy too, but oxlint does not read templates, so it adds no finding. The template directives stay counted by the workspace test over their reasons.
