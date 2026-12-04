# Directive census

## Why

The lint redesign [program](../2026-12-05-architecture-lint-redesign-program/design.md) argues from what the directives say, and today nothing reads them as one set. A text search counts comment lines, which miscounts quoted fixtures and cannot say which selector entry a directive silences, since every entry shares one plugin rule name. A directive is also only evidence about one site, while the question the redesign asks is which rule keeps being wrong, which a repeated reason answers and a count does not.

## What Changes

A scan, `pnpm ai:sweep:directives`, joins the repository's other sweep scans. It reads the committed tree and reports four things: every disable directive by the rule it names and its scope, what each rule finds once its directives are removed (by selector entry for the selector-ban rule), the reasons that repeat, and what every rule the configuration turns off would report if it were on. Its figures are printed to the session and written nowhere.

## Capabilities

- `architecture/lint-directives` (new): the census requirements.

## Out of scope

- Any change to a rule, a directive or the configuration. The census only reads.
- A committed baseline or ceiling of counts, which the program rejects.
- Template directives, which vize reports and a workspace test checks. The census counts script directives, and a template directive appears only as the comment it is.
