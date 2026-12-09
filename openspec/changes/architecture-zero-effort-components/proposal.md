# Zero-Effort Components

A shared component or a headless package takes what differs between its consumers and reads the rest from the declaration or the provider that already holds it, so a consumer declares its case once and the wiring around it is no longer written by hand.

## Why

Consumers of our own packages and shared components repeat the same wiring around them. The survey's node kinds are declared in five maps that each list every kind, so a new kind is five entries. Five editors pass the same five props to the editor shell and each builds the same context. Seven parts of the PDF viewer take the viewer's state as a prop that the viewer passes down, and five dashboard components pass the grid's layout options down the same way. Each repetition is a place to forget a step, and each is code a reader has to learn once per consumer.

The owner's goal is components whose users get their full power without effort, with less code and better quality. This change plans that for four repetitions found by a survey of every headless package's consumers: two are phased so each ships alone, and the other two, the PDF viewer's and the dashboard's grid options, are rejected in the design.

## What changes

- Two phases, smallest high-value first: the survey's node kinds declared once, and the editor shell taking one declaration per editor. The PDF viewer's parts and the dashboard's grid options were weighed for the same change and rejected, as the design records.
- Each phase changes the component or package and redesigns its consumers in the same change. The consumers are not swapped call for call: where a consumer finds the new shape awkward, the awkwardness is recorded in the phase and fed back into the component before the phase closes.
- The scene and TresJS work is excluded and owned by `architecture-scene-components`. Its pilot scene is the first instance of this pattern and is not repeated here.
- A candidate with fewer than two real consumers, or with no repeated wiring, is dropped. The design lists each one with its reason.

## Capabilities

- "zero-effort-components": how a shared component reads what its consumers repeat from one declaration or provider, and what a consumer no longer writes by hand.

## Impact

Not BREAKING for any published package: no phase changes one. The app's own component props and maps change in the phase that changes them, and each old prop, map or binding is deleted in that phase rather than kept beside its replacement, as the no-compatibility-debt rule requires. Parity captures are untouched: no phase changes a rendered scene, and the editors and the dashboard are checked by their suites and one driven-browser look.
