# Instance-Free Composables

## Why

A Vapor component has no public instance object, and Vue returns null from the instance getter there on purpose. A handful of places in the repo read the instance: three to hand a lifecycle hook a target after an await, one to read the attributes a parent passed, and one test helper. A composable that reads the instance silently stops registering its hooks in a Vapor component, which is the worst kind of failure, because nothing throws.

## What changes

- The online-subscription context holds the owner's effect scope and a mounted flag, instead of the owner's instance.
- The two data-reading composables register their mount hook before their first await and tear down through the effect scope.
- The Phaser event composable reads the parent's attributes through the attributes API, not through the instance.
- The test that built a subscription from an instance builds it from a scope.

## Capabilities

- "instance-free-composables": how a composable owns its teardown, its mount hook and its parent's attributes without the component instance.

## Impact

BREAKING for the shape of the online-subscription context, whose instance field is removed with no replacement alias, and for nothing a user sees. Every caller of the context passes it along unchanged, so only the model and the two composables that build and read it change.
