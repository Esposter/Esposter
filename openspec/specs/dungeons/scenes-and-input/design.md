# Scenes and Input

Every Phaser scene is a Vue component registered in `SceneComponentMap` and rendered inside vue-phaserjs's `<Game>` on `pages/dungeons.vue`. The mobile joystick, the volume slider and the menus' click outside are vue-phaserjs's [input helpers](../../vue-phaserjs/input/design.md), so the game registers no Phaser plugin. Tile movement is the headless grid engine, held by the world's store and stepped by the world scene each frame.

## How it works

The Preloader scene downloads every object of the dungeons lock that the browser's cache lacks, from the hosted origin, and shows the share held on its bar. Once every object is held, one loader per kind (`services/dungeons/loader/`: images, spritesheets, tilesets, tilemaps, sounds, fonts) loads each file by its absolute url from the generated key map, and the Title scene starts on Phaser's `complete`. A failed download leaves the Preloader on its bar, so the game never starts. Title offers New Game / Continue / Settings; both game options land in the World scene, and battles swap World for Battle. `fadeSwitchToScene` on the dungeons store wraps every transition in a camera fade through `fadeOutThen`, which the door and the NPC scene fade use too: it runs its action when the fade-out completes and logs the action's rejection, so a switch that fails leaves a line on the console rather than a screen faded out with nothing behind it.

The game holds pixel art beside painted art, so filtering is chosen per texture rather than by Phaser's global `pixelArt`, which would turn smoothing off for every texture at once. `PixelArtTextureKeys` names the textures drawn on a pixel grid, each picked by looking at the sheet enlarged: every tileset and spritesheet, the world's foregrounds, the cosmo ball and the monster party's grid. The Preloader filters those nearest once loading completes. The monsters, the painted backgrounds, the title art and Kenney's UI keep linear filtering. A world character rounds its vertices to whole pixels (`fullAuto`), because the world camera's zoom scales every sprite and the default rounding skips a scaled one.

```mermaid
flowchart LR
  pre[Preloader<br/>hosted download] --> title[Title]
  title -->|New Game / Continue| world[World]
  title -->|Settings| settings[Settings]
  world -->|encounter| battle[Battle]
  battle -->|finished| world
  world -->|menu| inv[Inventory] & party[MonsterParty]
  party --> details[MonsterDetails]
  joystick[MobileJoystick<br/>parallel scene] -.->|controls| world & battle
```

**Input** — scenes poll a `Controls` abstraction: `KeyboardControls` (cursor keys + enter/shift/etc.) on desktop, `JoystickControls` on mobile, chosen by `initializeControls` via `checkIsMobile`, which also launches the MobileJoystick parallel scene (rendered above the active scene; multi-touch enabled for move + confirm simultaneously). Both produce the same `PlayerInput` union (a `Direction` or a `PlayerSpecialInput` like Confirm/Cancel), so scene logic never branches on device. Movement is four-direction by design — [diagonal movement](../../../rejected/dungeons/diagonal-movement/design.md) is rejected.

**Input resolvers** — scenes with layered UI (world menu vs movement vs dialog; monster party menu vs move mode) route input through ordered `AInputResolver` chains: each scene exposes `getActiveInputResolvers`, and the first resolver whose `handleInput` returns `true` consumes the input. Adding a UI layer means adding a resolver class, not another `if` ladder.

**Frame order** — the scene's update event runs `useResolveInput`'s chain and then the world's engine update, and nothing awaits the chain. It reads the frame's input once, and every resolver after the first runs after an `await`, so after the engine update of the same frame. A step that commits in that update can start a fade (a wild encounter's) which pauses input, and a resolver that then acted on the input read before it would ask the move that carries the player one tile past the encounter. The chain is the one place that guards this: it ends when input paused after it was read, so no resolver checks for itself. A frame that read input already paused, such as a fade-in's, still runs the whole chain, because the world resolver ticks its NPCs on every frame.

```mermaid
sequenceDiagram
  participant F as Frame
  participant C as Input chain
  participant E as Engine update
  F->>C: read input once, offer it to the first resolver
  C-->>F: await, so the frame goes on
  F->>E: step commits, the encounter starts a fade, input pauses
  C->>C: the next resolver would act on the old read
  Note over C: input paused after the read, so the chain ends
```

**Menus** — every menu (title options, battle actions, settings rows, party panels) is an option **grid** model (`Grid`) navigated by direction inputs, with per-scene option-grid services defining the cells and wrap behavior.

## Key files

Paths relative to `apps/web/app`.

| File                                              | Role                                              |
| ------------------------------------------------- | ------------------------------------------------- |
| `pages/dungeons.vue`                              | `<Game>` configuration                            |
| `services/dungeons/scene/SceneComponentMap.ts`    | scene key → async Vue component                   |
| `services/dungeons/scene/initializeControls.ts`   | keyboard vs joystick selection                    |
| `models/dungeons/input/`                          | `Controls` implementations                        |
| `composables/dungeons/scene/useResolveInput.ts`   | reads the frame's input once and runs the chain   |
| `models/resolvers/dungeons/AInputResolver.ts`     | resolver base; scene folders hold concrete chains |
| `models/dungeons/Grid.ts`                         | menu option grid                                  |
| `store/dungeons/index.ts`                         | `fadeSwitchToScene`, save root                    |
| `services/dungeons/scene/fadeOutThen.ts`          | fade out, then run an action that logs a failure  |
| `components/Dungeons/Preloader/Scene.vue`         | the download bar, then the Phaser pass            |
| `services/dungeons/loader/loadDungeonsFiles.ts`   | one loader per kind, each file by its hosted url  |
| `services/dungeons/loader/PixelArtTextureKeys.ts` | the textures filtered nearest                     |

## Notes

- Texture filtering governs scaling inside the fixed 1024×576 stage: an attack drawn at four times its size, the world camera's zoom. Fitting the stage to the window is the canvas's CSS size, which the browser scales smoothly whatever a texture's filter is.
- The MobileJoystick scene is first in `prioritizedParallelSceneKeys` so it always renders on top.
- Text everywhere uses the Kenney Future Narrow font set as the vue-phaserjs default text style, with per-scene style constants under `assets/dungeons/scene/*/styles/`.
