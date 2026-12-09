# Vize rule: click events have key events

Enabling vize's `a11y/click-events-have-key-events`, which asks every element with a click handler to also take a keyboard event, so a pointer-only control becomes operable from the keyboard.

It is a dozens-of-hits rule, and each hit is a clickable element that is not a control, such as a cell of a list or a canvas surface. The rule's fix is a keyboard pattern per widget, not a key handler per element: a list of clickable cells takes one roving tabindex and its arrow keys, not a tab stop and an Enter handler on each cell. None of the patterns is designed yet, so a per-element fix would add the handler without the pattern that makes it usable.

## Why deferred

The [vize rule probe](../../../changes/archive/2026-12-09-architecture-vize-rule-probe/design.md) left the rule off because its fix is a design, and the list's comment in `vite/vueOptions.ts` says the accessibility rules left off each wait on one. A handler per element would satisfy the rule and leave the widget unusable from the keyboard, which reads as an accessibility fix and is not one.

## Revisit when

A keyboard interaction is designed for a widget that takes pointer input on a non-control element, such as the list of clickable cells or the canvas, as a change in `openspec/changes/`, or an accessibility requirement names keyboard operation for such a widget. The rule is then named in `vite/vueOptions.ts` in the rollout of that widget, after its sites pass `pnpm exec vize lint "**/*.vue"`.
