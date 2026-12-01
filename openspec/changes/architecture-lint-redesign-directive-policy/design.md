# Directive policy

This last part of the [lint redesign](../architecture-lint-redesign-program/design.md) turns the admission test into something the lint holds. Every directive that is left has survived the test, so its reason can be required to say why.

## How it works

The reason check in the `comments` plugin already reports a directive with no reason. It gains one more requirement: the reason opens with a kind and a colon. The kinds are a closed set the plugin owns, in the same way the loop plugin owns its set of shape names.

| Kind        | What forces the code                                | Lifetime                  |
| :---------- | :-------------------------------------------------- | :------------------------ |
| `runtime`   | the host or environment the code runs in            | as long as the host       |
| `upstream`  | a defect in a tool or a library, named by its issue | until a release fixes it  |
| `exception` | a ban's designed way out, one of its named forms    | as long as the ban        |
| `limit`     | what the compiler cannot express                    | until the type system can |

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

The check holds the kind's form only. It cannot tell a true `runtime` reason from a false one, so the admission test stays a reading a reviewer does, and the census's ranked reasons are where a repeated one is noticed. What the check does is make every directive state a kind, so the one kind that is never legitimate, "the rule is wrong", has no spelling and can only be written as one of the four, where review reads it against its claim.

Template directives take the same form. Vize's tree carries no comment for a rule to read, so the workspace test over template directive reasons gains the kind requirement, as it already holds the reason.

The rewrite of the existing reasons is mechanical once classified. The census's repeated reasons collapse the set into a short list of clusters, each cluster gets a kind by reading, and a script written to the scratchpad rewrites every reason of a cluster. The classification is the judgement and goes to the main session. The rewrite across the tree is a delegated, bounded job, with a done definition the lint proves. A cluster that fits no kind is a rule bug the earlier parts missed and goes back to them.

## Decisions

**The kind is a prefix in the reason, not a second comment or a separate marker.** The reason is already required and already one place a reader looks, and a prefix costs one word per directive. Rejected: a structured marker beside the reason, which adds syntax the directive grammar has no slot for.

**The loop rule's shape names stay as they are.** They are the exception kind's vocabulary for that rule and a reader scanning loops expects them. Rejected: renaming every loop reason to open with the exception kind and then the shape, which rewrites the largest set of directives to repeat what the shape name already says.

**An upstream reason names its tracker reference.** An upstream directive is the one kind that is meant to expire, and an expiry with no reference cannot be checked against a release. Rejected: a free-text note, which is how a stale workaround outlives its defect.

**The check lands on the whole tree in the change that adds it.** The plugin page forbids a rollout stage nobody widens, so every existing reason is rewritten in this change. Rejected: scoping the check to new directives, which leaves the old set unclassified and reads as covered.

**No count is checked.** A directive count per kind or per rule would need a committed ceiling, which the program rejects. The census shows the figures on demand.

## Key files

| File                                                               | Role                                                                                        |
| :----------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| `scripts/src/oxlint/comments.ts`                                   | the plugin whose directive-reason rule gains the kind requirement                           |
| `scripts/src/workspace/templates/templateDirectiveReasons.test.ts` | the template half of the reason check, which gains the kind requirement                     |
| `.agents/skills/oxlint/SKILL.md`                                   | the directive conventions rewritten around the admission test and the four kinds            |
| `.agents/skills/oxlint/references/custom-js-plugins.md`            | the plugin decision tree that gains the repeated-reason gate                                |
| `.agents/skills/oxlint/references/stale-directives.md`             | the stale-directive page, which names the kinds an expiring directive can carry             |
| `.agents/skills/formatting/SKILL.md`                               | the comment conventions that mention the directive form                                     |
| `openspec/specs/architecture/lint-toolchain/design.md`             | the directives section, rewritten at archive to point at the capability that owns the kinds |
| `AGENTS.md`                                                        | the owners table, which gains the row naming where the directive kinds live                 |

## Notes

- A directive for a rule in a `.vue` file's script that suppresses nothing is already reported, so the kind check never has to read one that does not apply.
- The `todos` skill's marker for an external workaround is compatible with an upstream reason: the marker names the follow-up, and the reason names the issue the follow-up waits on.
