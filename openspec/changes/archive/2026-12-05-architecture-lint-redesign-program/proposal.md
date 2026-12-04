# Lint redesign

## Why

The lint configuration has grown by accretion. Categories are on wholesale, many rules are switched off by hand, a family of selector-ban lists and a set of local plugins add the repository's own conventions, and the tree answers with several hundred disable directives spread over hundreds of files. Nobody has read those directives as one set, so nothing says which of them are the lint doing its job and which are the lint being wrong.

Read once, they split cleanly. A large share sit under four rules. About a quarter belong to rules that are wrong about the repository's own code: a rule that forbids an annotation the compiler's settings demand, a style rule that the hooks bundler contradicts, a rule that cannot tell a worker from a window, a typing defect upstream. Those are not exceptions to a convention. They are bugs in the rule set that the tree pays for at every site, and each new site makes the next one look normal.

## What Changes

The goal is a rule set whose directives are rare and never mean "the rule is wrong". The work runs in five parts, in this order:

1. **A census** that counts every directive and every configured rule entry by rule, by selector entry and by repeated reason, so the rest of the work argues from data and a repeated reason shows up as the signal it is.
2. **Rule fixes** for the rules that are wrong about the code: each gets an option, a scope for the construct it misreads, or a rule of our own, and its directives are deleted.
3. **A loop rule that sees dependency itself**, so a loop whose next iteration reads the last await's result needs no directive to say so.
4. **A configuration trim**: dead entries deleted, selector bans a native rule now expresses removed, every selector anchored on a node type, each local plugin re-read against the plugin gates, and the costliest rules found and fixed.
5. **A directive policy**: a closed set of four reasons a directive may carry, opened by a check, written into the specs and skills as one admission test.

**BREAKING** for contributors only in the last part: a directive whose reason opens with no kind fails lint.

## Capabilities

- `architecture/lint-toolchain`: its rules stop reporting code the toolchain demands, its loop rule reads dependency, its configuration carries no dead entry (parts 2 to 4).
- `architecture/lint-directives` (new): the census, and the four kinds of reason (parts 1 and 5).

## Out of scope

- A type-aware rule of our own, which the lint-toolchain design settles against, and a roster of paths or helper names in a rule, which the plugin gates refuse. A directive that only those could remove stays, with its reason naming the limit.
- Code that avoids a cast or a loop by being written differently. That is a sweep over the code, not a change to the rules.
- Replacing the six wholesale categories with an allowlist of rules.
- Template rules in vize. The census counts template directives, and part 5 holds them to the same reasons, but vize's rule set is not reworked here.
