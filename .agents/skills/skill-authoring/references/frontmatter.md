# Frontmatter

Read when writing a new skill's `description`, or when a body edit changes the trigger a skill is selected on. The rule itself is in `SKILL.md`; this page is the description's shape and what it is not.

The `description` is the **only** thing read when deciding whether to load a skill — the body is invisible until it's selected — and Claude Code shows a fixed prefix of it in the listing and nothing past that (the cap is `MAX_DESCRIPTION_CHARACTERS` in `scripts/src/services/sweeps/skillDocs/constants.ts`, and `pnpm ai:sweep:skill-docs` reports a description over it). So a description is the trigger and nothing else:

1. **The trigger, as the opening: `Apply when …`.** The concrete situation — a file glob, a task type, a symbol, a tool name, a user phrase — in the terms someone would think in. A truncated listing keeps the front, so the trigger is the part that must survive.
2. **Nothing after it that is not a trigger word.** The domain sentence is the body's first paragraph's job, and the rules that decide selection live in the body too, unless the reader would type one of them (a rule name like `prefer-named-capture-group`, a primitive like `useMutation`) — then it is a trigger word, and it stays in the trigger.

What a description is **not** is a summary of the body or an index of it. The headings already are one, the body loads whole once selected, and a description that restates every section is edited on every section edit, and drifts from the body between them.

- **Never advertise a rule the body doesn't contain**, and never omit a trigger word a reader would select the skill for. A description that drifts from the body wins selection and then fails to deliver, or loses selection and the rule never lands.
- **A body edit that changes the trigger is a description edit.** One that adds or moves a section is not.
- `when_to_use` is not used here: it is appended to the description in the listing and counts against the same cap, so anything it would say belongs in the trigger.
- Model a new skill on the `responsive` and `git` skills — a trigger and nothing else.
