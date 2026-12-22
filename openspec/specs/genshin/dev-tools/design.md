# Developer tools

The commands an agent drives the game with, whose requirements are in [the spec](spec.md).

## Flow

```mermaid
flowchart LR
  AGENT["Agent: window.__dev.run(line)"] --> REGISTRY["Command registry<br/>parse, validate, run, report"]
  OWNERS["Session, save and terrain owners"] -->|register and remove| REGISTRY
  REGISTRY --> GAME["The running game"]
```

## Decisions

- **The tools are for agents, so there is no interface.** Every command answers with a small record an agent reads. Rejected: a console, a panel, a stats overlay and tuning sliders, which were built for a person to look at, cost code and frame time, and told an agent nothing it could not read as data. A look value is a region's constant, changed in code.
- **Handles are registered by whoever owns the state, and removed with it.** A command exists exactly when the thing it changes does, and a call to one that is not mounted answers "not available here". Rejected: a global object everything reaches into, which makes the registry know the session.
- **Development only, stripped from the template by Nuxt.** `apps/web/app/components/Genshin/Dev/Index.vue` is rendered in a `DevOnly` block of `World.vue`, which a production build overwrites with nothing. The world waits for the registry it hands up, since the world's parts take it as they set up. Rejected: a flag with a dynamic import, which leaves the chunk in the output, and a URL parameter, which ships the code to players.
- **Save commands apply on reload**, since a running world reads its save once.

## Key files

| File                                                                         | Role                                                           |
| :--------------------------------------------------------------------------- | :------------------------------------------------------------- |
| `packages/genshin-world/src/services/dev/createDevRegistry.ts`               | Registers handles, parses a line, runs it, reports             |
| `packages/genshin-world/src/composables/world/session/useWorldDevHandles.ts` | Registers the world's commands while the session mounts        |
| `apps/web/app/components/Genshin/Dev/Index.vue`                              | Makes the registry and the save commands and puts it on window |

## Notes

- `weather` waits on a writable weather state, `god` on an invulnerability state, and `noclip` on a way to move the body through the ground.
- `hold <control> <seconds>` sends a control's key or button on the window the input reads and lets it go by the frames the session steps, so a hold lasts game frames rather than wall clock.
