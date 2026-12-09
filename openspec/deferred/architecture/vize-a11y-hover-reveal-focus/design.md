# Vize rule: mouse events have key events

Enabling vize's `a11y/mouse-events-have-key-events`, which asks each `mouseover` or `mouseout` handler to have a focus counterpart, so a control revealed on hover is also revealed on keyboard focus.

It is a few-hits rule. Each hit is a hover reveal, a control that appears only under the pointer, which a keyboard user never sees. The fix is to reveal it on focus as well, which changes what the control does for a pointer user too, so it is a design decision about each reveal rather than an attribute.

## Why deferred

The probe left the rule off because a hover reveal has to be designed to reveal on focus, and the list's comment in `vite/vueOptions.ts` names the rule among the accessibility rules that wait on a design. A handler added only to satisfy the rule would show the control on focus without the reveal being a deliberate part of the widget.

## Revisit when

A hover-revealed control is designed, as a change in `openspec/changes/`, to reveal on focus too, or a new hover reveal is added to the app. The rule is then named in the rollout of that control, after its sites pass `pnpm exec vize lint "**/*.vue"`.
