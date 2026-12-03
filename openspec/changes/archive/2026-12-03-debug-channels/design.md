# Debug channels

Debug mode is a set of named channels, each declared once, switched at runtime, and drawn by code that exists only to draw it. Gameplay code never asks whether it is a debug build.

## What engines do

The engines agree on four things, whatever their names for them.

| Engine | The registry                                    | The toggle                                   | The release gate                            |
| :----- | :---------------------------------------------- | :------------------------------------------- | :------------------------------------------ |
| Unreal | console variables, each named, typed, defaulted | the console and `show` and `stat` commands   | shipping builds compile the draw calls out  |
| Unity  | gizmo and debug-draw calls, one per component   | the Gizmos menu and per-component checkboxes | `[Conditional]` calls under a define symbol |
| Godot  | the Debug menu's visible-shapes switches        | a runtime menu and a command-line flag       | `OS.is_debug_build()` and export templates  |
| Phaser | `debug` in the physics config                   | the config, edited per run                   | the author removes it by hand               |

1. **A registry of named channels.** One place lists what can be switched, with a type and a default, so a panel and a command line are derived from the list rather than kept beside it.
2. **A runtime toggle.** A channel is switched without a rebuild, because the question is usually asked while looking at a bug.
3. **Two gates, kept apart.** Whether debugging exists in this build is one gate. Whether a channel is on is another. Release builds close the first.
4. **Drawing is separate code.** A debug draw is a component or a pass that reads a channel. Production code does not branch on debug; it exposes the data and the draw reads it.

## How it works

```mermaid
flowchart LR
  M["DebugChannelMap<br/>title, default per channel"] --> S["Debug store<br/>which channels are on"]
  Q["?debug= query"] --> S
  P["Debug panel"] --> S
  L[("localStorage")] <--> S
  G["Build gate<br/>production answers nothing"] --> S
  S --> V["Visualiser components<br/>one per channel"]
  V --> W["Layers, overlays, labels"]
```

The map is the one declaration: a channel is added as one entry, and the store, the query parser and the panel read it, so none of them is edited. The store reads `IS_NUXT_DEVELOPMENT` in one place and answers an empty set in a build that Nuxt does not run in development, whatever a stored choice says. A visualiser is mounted once at the scene root and reads its channel reactively; the collision and encounter layers are created as data layers that are never drawn, and their visualiser is what draws them.

## Decisions

- **Channels, not one `isDebug`.** A single master switch draws everything or nothing, and a person looking at collision does not want the encounter layer on top of it. Alternative: one boolean. Rejected: it is the coarse switch every engine moved off.
- **The store is the toggle, not the environment.** Alternative: keep reading `IS_PRODUCTION` where a debug draw lives. Rejected: that is the scatter this change removes, and it cannot be switched without a rebuild.
- **Visualisers are components, not branches.** Alternative: an `if (debug)` inside the code that owns the thing. Rejected: gameplay code then knows about drawing, and each new overlay edits it.
- **The build gate stays as a second gate.** Alternative: runtime state alone. Rejected: a stored `on` must not light a production build, and the gate is what lets the bundler drop the panel.
- **The debug store lives outside the game's folders.** It is `apps/web/app/store/debug.ts`, not under `store/dungeons`, so the one read of `IS_NUXT_DEVELOPMENT` is the store's own and the selector ban over the game's components, services and stores does not flag it. Alternative: put the store in the game's stores and exempt it by path. Rejected: an exemption is a second place to keep in step with the ban, and a store that reads the environment is shared infrastructure, not game code.
- **Settings and logging are not channels.** Skipping animations is a player's choice and lives in `Settings`; a log level is a sink's concern.

## Enforcement by rung

| Rung         | What holds                                                                                          | Where                                         |
| :----------- | :-------------------------------------------------------------------------------------------------- | :-------------------------------------------- |
| Construction | a channel is a key of the map, so a call naming an undeclared channel is a type error               | the channel map and the store's argument type |
| Structural   | the store is the only reader of `IS_NUXT_DEVELOPMENT` for debugging                                 | the debug store                               |
| Lint         | the production constant is refused in the game's components, services and stores                    | a selector ban over the game's folders        |
| Test         | every channel defaults off, and a production build answers no channel whatever the stored choice is | the store's test                              |

## Key files

| File                                                              | Role                                                         |
| :---------------------------------------------------------------- | :----------------------------------------------------------- |
| `apps/web/app/services/dungeons/tilemap/createTilemapMetadata.ts` | the debug branch this change removes                         |
| `apps/web/shared/util/environment/constants.ts`                   | `IS_NUXT_DEVELOPMENT`, read by the store and Genshin's world |
| `openspec/specs/architecture/store-owned-ui-state/design.md`      | the rule the store and its visualisers follow                |
