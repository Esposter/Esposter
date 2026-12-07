# Vapor Test Harness

## Why

The component tests are the largest piece of the repo that depends on the virtual-DOM instance model. Several hundred files mount a component, and a large share of them reach into the mounted instance: they call a child's emit to fake a user action, read a component's props through the wrapper, read its emitted events, or read its exposed state through the instance proxy. Vue's test utilities have no Vapor mount yet, and in the work-in-progress one the wrapper methods that read an instance throw on a Vapor component. A test that asserts through the DOM works in both modes and keeps testing what a user sees.

## What changes

- A probe proves one component, compiled both ways, passes the same test.
- The instance-reading calls in component tests are rewritten, a unit at a time under a sweep ledger, to drive and read the DOM or to assert through a handler passed as a prop.
- When the ledger is empty, a lint ban makes the instance read a lint error, so the rewrite cannot regress.

## Capabilities

- "vapor-test-harness": how a component test drives and reads a component, and what keeps it from reaching into an instance.

## Impact

BREAKING for the style of every component test that reads an instance, with no change to what the suite covers. Tests move first and run green in the virtual DOM, so the flip to Vapor fails only for Vapor reasons. The repo builds no test infrastructure of its own for Vapor mounting, and takes the test utilities' mount when it ships.
