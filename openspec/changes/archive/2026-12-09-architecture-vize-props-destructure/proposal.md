# Destructure component props by what the script reads

A component's script binds the props it reads by destructuring them from `defineProps`, and does not bind its whole props
object to a name. Each prop the script reads is then visible at the top of the script, and a prop only the template reads
stays unbound, as the `vue` skill's props page states.

## What changes

Lint rejects a component script that binds the props object of `defineProps` or `withDefaults` to a name. The components
that bind it are destructured to the props they read. One component forwards its whole props object to a native element,
and keeps its binding under a disable directive that names the pass-through.

## Capabilities

The `lint-toolchain` capability gains one requirement, the rule's behaviour: the lint holds a component's props object
unbound.

## Not breaking

The props each component takes do not change, so no caller changes.
