# Configuration trim

## Why

The lint configuration is large and has only ever grown. Many rules are switched off by hand, and a bare rule name can silently void a prefixed entry above it, so an entry can look in force while doing nothing. The selector-ban lists hold many entries, and oxlint has shipped native rules since many were written. Every selector runs once per node of its subject's type, and one with no type runs on every node. Each local plugin earned a place when it landed, and none has been re-read against the plugin gates since. All of this runs on every lint, so the cost is paid by every session and CI job.

## What Changes

The configuration is trimmed to what changes behaviour. Every `off` entry is probed and the dead ones deleted. Every selector entry is checked against the native rules the pinned oxlint ships, and the ones a native rule now expresses are removed. A test over every selector list fails an entry whose subject has no node type, and the entries it finds are anchored. The timings table is read and the costliest rules fixed. Each local plugin is re-read against the plugin gates, and a plugin that fails them is retired to a review rule or merged with the plugin that already holds its convention.

## Capabilities

- `architecture/lint-toolchain`: its configuration holds no dead entry, no selector duplicates a native rule, and every selector names a node type.

## Out of scope

- Replacing the wholesale categories with an allowlist, which the program rejects.
- Adding a rule. A new ban is its own change.
- The type-aware pass's own backend and its switches.
