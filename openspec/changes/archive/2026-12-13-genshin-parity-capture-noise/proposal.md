# Parity capture noise

## Why

The `WorldScreen` parity capture differs from a repeat of the same code by about a tenth of its bound between runs, so a real regression of that size cannot be seen by `genshin:parity scenes compare`. Its source is not yet pinned.

## What changes

- Find the source of the run-to-run difference of the `WorldScreen` capture and pin it in the parity harness, never in the scene.
- Re-derive the `WorldScreen` bound from the pinned runs, and rewrite its baseline only if the pin moves the still.

## Capabilities

- "compare": a scene's parity capture repeats within a tenth of its bound across runs of unchanged code.

## Impact

No scene's code changes. The harness and the `WorldScreen` baseline may change; `LoginScreen` and `PropsFixture` hold exact in every run.
