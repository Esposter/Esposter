---
name: ai-native-tooling
description: Apply when adding, changing or finding any debug, profiling, diagnostic or developer tool, or tempted to build a panel, overlay, slider, chart or developer console.
---

# AI-native tooling

Every development tool in this repository is read and driven by an agent. Why, and where the tools are, is `openspec/specs/architecture/ai-native-tooling/design.md`. A product's own interface is not tooling.

## Settled — do not re-propose

- **A developer panel, console, stats overlay or tuning sliders.** They are built to be looked at, cost code and frame time, and hold nothing an agent cannot read as data.
- **Tuning a look by hand at run time.** A look value is a constant changed in code and judged by a render.

## Rules

- **A tool answers with data**: one command, one line of compact JSON, holding only what the question needs.
- **A tool runs with no person**: headless, ending on its own, with its failure in the same JSON.
- **A control of a running app is a typed command**, never a widget.
- **Human-facing tooling found in passing is removed** with its tests and spec text, or recorded as a follow-up.
- **The engine's GPU cost is read with `pnpm ai:engine:probe`**, on its own test scene. Use `--tier all` to measure every tier in sequence. Inspect each report even on a nonzero exit. Use `--compare-outlines` for the paired cost measurement and check both differences for drift.
