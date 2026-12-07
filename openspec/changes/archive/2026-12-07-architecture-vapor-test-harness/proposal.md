# Vapor Test Harness

## Why

The component tests are the largest piece of the repo that depends on the virtual-DOM instance model. Several hundred files mount a component, and a few dozen of them reach into the mounted instance's proxy: they emit from a child's instance to fake a user action, await its next tick, or read state the component never exposed. Vue gives a component compiled without a virtual DOM no instance proxy, so none of those calls has a form there. A test that clicks the child's own element or reads the rendered DOM works in both modes and tests what a user sees.

## What changes

- The instance-proxy reads in component tests are rewritten, largest file first, to click the child's element, read the DOM, or await the tick directly.
- The shared helpers for the moves a test makes (set a field, choose an option, pick a file, submit a form, and compose a composable) land with the first files that need them, and the lint ban that finds the reads lands with the last rewritten file, so the rewrite cannot regress.

## Capabilities

- "instance-free-component-tests": how a component test drives and reads a component, and what keeps it from reaching into an instance.

## Impact

BREAKING for the style of every component test that reads an instance, with no change to what the suite covers. Tests move first and run green in the virtual DOM, so the flip to Vapor fails only for Vapor reasons. The repo builds no test infrastructure of its own for Vapor mounting, and takes the test utilities' mount when it ships.
