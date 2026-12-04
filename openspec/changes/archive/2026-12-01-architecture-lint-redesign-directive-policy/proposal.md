# Directive policy

## Why

Once the [rule fixes](../2026-12-05-architecture-lint-redesign-rule-fixes/design.md), the [loop rule](../2026-12-05-architecture-lint-redesign-loop-dependency/design.md) and the [trim](../2026-12-05-architecture-lint-redesign-config-trim/design.md) have landed, every remaining directive argues for the code and not against a rule. Nothing keeps it that way. A reason is free text, so a new directive that really means "the rule is wrong" reads exactly like one that means "the host forces this", and the next rule bug starts collecting sites again. The only reason form checked today is the loop rule's named shape.

## What Changes

A directive's reason opens with the kind of constraint that forces it: the runtime or host, an upstream defect (with its issue), a ban's designed exception, or a limit of the type system. The existing reason check gains that requirement, for script directives and for the template directives a workspace test already reads. A loop directive's named shape counts as an exception. The specs and skills are rewritten around one admission test, a capability design for the directive kinds is written as built, and the plugin decision tree gains the gate that a repeated reason opens a rule fix.

**BREAKING** for contributors: a directive whose reason opens with no kind fails lint, and the existing reasons are rewritten in the same change.

## Capabilities

- `architecture/lint-directives`: the four kinds, and the check that holds them.

## Out of scope

- A ceiling or baseline of directive counts, which the program rejects.
- Judging whether a given reason is true. The check holds the kind's form, and review reads whether the reason argues what it claims.
- vize's own directive format, which is unchanged apart from the kind its reason opens with.
