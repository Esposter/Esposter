# Vize rule: no static element interactions

Enabling vize's `a11y/no-static-element-interactions`, which rejects a non-interactive element that carries an event handler, so a `div` with a click handler must become a control or take a role and a keyboard pattern.

It is a dozens-of-hits rule and shares its cause with [the click-events rule](../vize-a11y-click-key-events/design.md): the hits are the same clickable non-controls. The fix is the widget's role and its keyboard pattern, which is a design per widget, so the rule has no markup-only fix.

## Why deferred

The probe left the rule off for the same reason as its sibling: each hit needs a keyboard pattern the app does not yet define. The list's comment in `vite/vueOptions.ts` names it among the accessibility rules that wait on a design.

## Revisit when

The keyboard pattern for the widgets that take pointer input on a non-control element is designed, through the trigger the [click-events page](../vize-a11y-click-key-events/design.md) names. The rule is then named in the rollout of those widgets, once their sites pass `pnpm exec vize lint "**/*.vue"`.
