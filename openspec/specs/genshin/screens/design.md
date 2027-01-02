# Screens

In the game, a key or the Paimon menu opens a screen over the world: the map, the character screen, the inventory, the wish and the rest. The world screen does the same. What is open is a `ScreenKind`, either `World`, the world in play with nothing over it, or one of the screens the game opens from it. The world screen keeps it, reads the frame's pressed actions into it once a frame, and draws the open screen over the canvas (`packages/genshin-world/src/components/World/Session/Index.vue`, `packages/genshin-world/src/models/screen/ScreenKind.ts`).

## Moving between screens

```mermaid
stateDiagram-v2
  World --> PaimonMenu: Escape, a pad's Start, or the pointer's lock lost
  World --> Screen: its shortcut
  PaimonMenu --> Screen: an enabled entry
  PaimonMenu --> World: Back, Escape or Start
  Screen --> World: its own shortcut, Escape, Start, a pad's cancel, or its way back
  Screen --> ChildScreen: an entry it opens, as Inventory opens a weapon
  ChildScreen --> Screen: Escape, Start, a pad's cancel, or its way back
  World --> Talk: F on a resident
  Talk --> World: its end, the only key that closes it
  PaimonMenu --> QuitPrompt: Quit Game
  QuitPrompt --> PaimonMenu: Cancel
  QuitPrompt --> [*]: Confirm, to the app's home
```

`getNextScreenKind` is the rule, a pure function of what is open and the frame's pressed actions:

- **From the world, a shortcut opens its screen.** `InputActionScreenKindMap` names the screen each opening action opens (`packages/genshin-world/src/services/screen/InputActionScreenKindMap.ts`); `Escape` and a pad's `Start` open the Paimon menu, as the game's controls bind them ([controls](../controls/design.md)). Each key is the one `packages/genshin-engine/src/input/InputActionBindingMap.ts` binds in its `InputAction.OpenAdventurerHandbook` through `InputAction.OpenWish` entries, and the Menus rows of "Page_Controls.json" give every screen the same key (B, C, Escape, M, F1 to F5, J, L, O and Enter).
- **Over a screen, the way back is to its parent.** `Escape`, `Start` and a pad's cancel close any screen, and a screen's own shortcut closes it again, as `M` closes the map it opened (`packages/genshin-world/src/services/screen/getNextScreenKind.ts`). A screen `ScreenKindParentMap` lists closes to the parent it names, as weapon details close to Inventory, and every other screen closes to the world (`packages/genshin-world/src/services/screen/ScreenKindParentMap.ts`).
- **One screen at a time.** Over a screen, every other screen's shortcut waits (`packages/genshin-world/src/services/screen/getNextScreenKind.ts`). Another screen opens only from what the open one offers, and it replaces that screen: an entry of the Paimon menu opens the screen chosen, and a weapon's details open from Inventory (`packages/genshin-world/src/store/session/bag.ts`).
- **A talk stays open.** Over a talk, every key waits, Escape and a pad's Start among them; only the talk's own end sets the world back (`packages/genshin-world/src/services/screen/getNextScreenKind.ts`). A talk is begun from the world by F on a resident, as the [dialogue](../dialogue/design.md) page describes.

The rule is read only while the world is shown (`packages/genshin-world/src/store/session/screen.ts`, whose step the frame runs only while the world is not paused), so nothing opens under the opening that covers it.

Back follows the current screen's parent. For example, closing weapon details returns to Inventory. Session teardown calls the screen store's `stop` instead and resets directly to the world from any depth. A new mount on the same Pinia starts in the world even if the last session ended on a child screen.

The quest store computes the menu lock when the active steps change. The session passes the same value to the HUD button and the shortcut handler. The screen store can then handle input without importing the quest store, whose journal reads already depend on the current screen.

## One way in for each screen kind

Every screen kind has one way the player opens it, declared where the game's list of it already is rather than restated beside it. The way is one of the `ScreenKindOpener` values (`packages/genshin-world/src/models/screen/ScreenKindOpener.ts`):

- **The Paimon menu**, when its contents or its side bar list the kind (`PAIMON_MENU_CONTENTS` and `PAIMON_MENU_SIDE_BAR` in `packages/genshin-world/src/services/menu/constants.ts`).
- **A shortcut**, when an input action (`InputActionScreenKindMap`) or a wheel entry (`ShortcutWheelDirectionCountScreenKindsMap`) opens it and the menu does not.
- **An interaction**, when the world opens it from an NPC, a world object, a statue, a domain's entrance or the party falling outside a domain; or **the world itself**. The interaction dispatch opens these in its own branches and no table lists them, so `ScreenKindOpenerMap` (`packages/genshin-world/src/services/screen/ScreenKindOpenerMap.ts`) is the one list of them. It is typed to name only those two ways, so a menu entry or a shortcut cannot be claimed there.

The world session browser suite checks Crafting, Forge, Cooking and Processing at their recorded positions. It selects each prompt by its accessible name, waits for the corresponding dialog and saves the session.

A kind that both a menu entry and a shortcut open is the menu's.

`findScreenKindOpenerIssues` (`packages/genshin-world/src/services/screen/findScreenKindOpenerIssues.ts`) is the check that no kind goes unopened and that no kind the map declares is also opened by a menu entry or a shortcut. It names each kind that no table and no map opens (unopened), and each kind the map declares that a menu entry or a shortcut also opens (double claimed). A kind that both a menu entry and a shortcut open passes, since the menu's is the one way in. A new kind in `ScreenKind` is covered by one declaration at its source, a menu entry, an input action, a wheel entry or a line in the map, and until it has one the check names it. The test runs the check over the real tables, and it names no kind.

## What a screen does to the world

`ScreenKindBehaviourMap` answers for each kind (`packages/genshin-world/src/services/screen/ScreenKindBehaviourMap.ts`):

| Field               | When true                                                                             |
| :------------------ | :------------------------------------------------------------------------------------ |
| `isHeld`            | the world's fixed-step loops and its clock stand still, while the world keeps drawing |
| `isHudHidden`       | the heads-up display is hidden                                                        |
| `isPointerReleased` | the pointer's lock is let go, for the screen's own cursor                             |

Every menu answers true to all three (`packages/genshin-world/src/services/screen/constants.ts`, `MENU_SCREEN_BEHAVIOUR`), as the game's single-player menus pause its simulation and its time; whether their music and particles carry on is open (see Open). The fishing point holds the world alone, keeping its HUD and its pointer (`packages/genshin-world/src/services/screen/ScreenKindBehaviourMap.ts`). Photo mode and a talk do not stand the world still: their clock runs with the HUD hidden, photo mode's camera orbits the character and its pointer still turns it, while a talk lets the pointer go for its replies. The world in play answers false to all three.

- **Held.** Under a menu and the fishing point, the character on the field and its body neither step, and the world's fixed-step loops and its clock stand still; under a menu, Windrise's clock and its clouds stand still too. Photo mode and a talk hold the character: it neither steps nor takes input, while the follow camera still looks, orbiting it in photo mode. Drawing goes on, so the world stays behind the screen (`packages/genshin-world/src/services/screen/ScreenKindBehaviourMap.ts`). This is a different thing from the world screen's `isPaused`, which stops drawing altogether while the opening covers the world.
- **Pointer.** A screen that lets the pointer go releases the lock when it opens. Closing it does not take the lock back, since the browser grants one only to a click; a click on the world takes it, as it did the first time (`packages/genshin-world/src/composables/world/session/useWorldScreenBehaviour.ts`, the pointer release a screen asks for).
- **A press that closes a screen is spent.** When the screen returns to the world, the world reads the input once more, so the key or click that closed it never reaches the world in play as an interact, a jump or an attack (`packages/genshin-world/src/composables/world/session/useWorldScreenBehaviour.ts`).
- **A lock lost in play opens the menu.** The browser keeps `Escape` for itself while the pointer is locked, so a lock lost with the world in play opens the Paimon menu as the key would have (`packages/genshin-world/src/composables/world/session/useWorldScreenBehaviour.ts`, the `pointerlockchange` listener).

## Drawing the open screen

The session draws the screens in `ScreenKindOpenerMap` directly. A shop, a statue or a weapon page owns its dialog and Back button. The menu would otherwise draw a second dialog for a screen with no menu slot.

While required records or a weapon's shape are pending, the session shows a loading mark and a focused Back button. Back follows the same parent as the finished screen, so leaving a loading weapon returns to the bag. Reads can finish in the background and populate the session cache without reopening a screen.

`ScreenKindRecordKeysMap` lists the reads each visit starts. The [inventory](../inventory/design.md) can already show its entries, so its reads only enable individual actions. Other screens wait for their listed records. A failed read closes a screen only if the screen currently open needs that record to appear. The next visit retries missing records. The [expedition board](../expeditions/design.md) uses this path for its places, rank limits and talents.

Quests, Mail, Achievements and the unlocked Archive have menu slots as soon as they are available to the player. Each feature registers its reads with `world/records` and owns the results. The journal starts both reads at session start so objectives can advance independently of the text. The mailbox starts loading when the world is ready and the Archive starts at quest completion. Achievements loads its localized screen data on entry. Opening a screen joins an unfinished read, shows the loading dialog and lets the player go back. A successful read removes only its own registration. A failed one remains for the next visit. Stopping the session clears the registrations.

`MenuScreen` handles the remaining kinds over the canvas:

- the [Paimon menu](../paimon-menu/design.md);
- a built menu or shortcut screen in the slot named by its kind, filled by the world session with what that screen needs;
- or, for a screen nobody has built yet, a placeholder: its title in the game's words (`ScreenKindGameTextKeyMap`) over a veil, and a way back (`packages/genshin-world/src/components/Menu/Placeholder/Index.vue`). Every shortcut therefore opens something, and closes it again, before its screen exists.

The Paimon menu and a placeholder are dialogs that take focus as they open, so the keyboard reaches them without a pointer (`packages/genshin-world/src/components/Menu/Paimon/Index.vue`, which focuses the Back button in `packages/genshin-world/src/components/Menu/Paimon/Back/Index.vue`, and `packages/genshin-world/src/components/Menu/Placeholder/Index.vue`).

A talk is none of these: `MenuScreen` draws nothing for it, and the world screen mounts the talk's host over the world while the talk is open ([dialogue](../dialogue/design.md)).

- **The world runs on behind a talk, as a best estimate.** The clock, the sky and the residents go on behind the speaker until a recording shows the game holding them still.

## Key files

| File                                                                                             | Its role                                                                                                                                                       |
| :----------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/models/screen/ScreenKind.ts`                                         | the world and every screen opened over it                                                                                                                      |
| `packages/genshin-world/src/services/screen/ScreenKindBehaviourMap.ts`                           | what each screen does to the world under it                                                                                                                    |
| `packages/genshin-world/src/services/screen/InputActionScreenKindMap.ts`                         | the screen each shortcut opens                                                                                                                                 |
| `packages/genshin-world/src/services/shortcutWheel/ShortcutWheelDirectionCountScreenKindsMap.ts` | the screen each wheel direction opens                                                                                                                          |
| `packages/genshin-world/src/services/menu/constants.ts`                                          | the Paimon menu's contents and side bar, the way in for each screen kind they list                                                                             |
| `packages/genshin-world/src/models/screen/ScreenKindOpener.ts`                                   | the ways the world opens a screen kind                                                                                                                         |
| `packages/genshin-world/src/services/screen/ScreenKindOpenerMap.ts`                              | the screens an interaction opens, and the world itself                                                                                                         |
| `packages/genshin-world/src/services/screen/findScreenKindOpenerIssues.ts`                       | the check that each screen kind has one way in, against the menu, the input actions, the wheel and the map                                                     |
| `packages/genshin-world/src/services/screen/getNextScreenKind.ts`                                | the rule moving between screens on a frame's pressed actions                                                                                                   |
| `packages/genshin-world/src/services/screen/ScreenKindGameTextKeyMap.ts`                         | each screen's title in the game's words                                                                                                                        |
| `packages/genshin-world/src/components/World/Session/Index.vue`                                  | keeps what is open, holds the world, wires its screen behaviour, and mounts the overlays, the HUD, menu, game-over, shop, statue and domain screens among them |
| `packages/genshin-world/src/composables/world/session/useWorldScreenBehaviour.ts`                | the open screen's pointer, the press that closes it, and a lock lost in play, read off its behaviour                                                           |
| `packages/genshin-world/src/store/session/screen.ts`                                             | the step that picks the screen the input moves to, each frame, unless the world is paused                                                                      |
| `packages/genshin-world/src/components/Menu/Screen/Index.vue`                                    | draws the open screen: the Paimon menu, a built screen's slot or a placeholder                                                                                 |
| `packages/genshin-world/src/components/Menu/Settings/Index.vue`                                  | the settings: their tabs and the Graphics and Audio tabs' rows, held until the world opens them                                                                |
| `packages/genshin-world/src/components/Menu/Settings/Tabs/Index.vue`                             | the settings' tabs, each named in the game's words                                                                                                             |
| `packages/genshin-world/src/components/Menu/Settings/Row/Index.vue`                              | one settings row: its label, the slider or choice it draws, and its options list when open                                                                     |
| `packages/genshin-world/src/components/Menu/Placeholder/Index.vue`                               | the loading mark or a missing screen's title, with a focused Back button                                                                                       |
| `packages/genshin-world/src/store/session/records.ts`                                            | loads and caches screen records and reports when the active screen needs to wait                                                                               |
| `packages/genshin-world/src/services/screen/ScreenKindRecordKeysMap.ts`                          | the records requested by each screen                                                                                                                           |

## Sources

- [Controls](https://genshin-impact.fandom.com/wiki/Controls), Genshin Impact Wiki: the shortcut of each screen.
- [Time](https://genshin-impact.fandom.com/wiki/Time), Genshin Impact Wiki: the clock paused in the menu and running in photo mode.

## Open

- [ ] **The menus pause the world's simulation while their music and particles run on** — no source yet: the "Time" wiki page (cached as "Page_Time.json", section "Pausing Time") pauses the in-game clock under the Paimon Menu and its screens in single player, except Photo Mode, while gadget cooldowns and bounty clocks keep ticking; it names no music or particle, so a recording of a menu with its music and particles would settle it.
- [ ] **The shortcut wheel's default entries have no source on this machine** — no source yet: no `ExcelBinOutput` table holds a wheel's default screens (its SHORTCUT, WHEEL and QUICK_USE tokens name UI strings, tutorials and gadgets only), and the wiki's Shortcut Wheel page is not in the `genshin-wiki` cache. `ShortcutWheelDirectionCountScreenKindsMap.ts` keeps the wiki's entries: Wish, Adventurer's Handbook, Inventory, Character, Map, Quests and Events for eight directions, and Wish, Inventory, Map and Events for four.
- [ ] **Windrise's clock and clouds stand still under a menu and run on under a talk and in photo mode** — no source yet: a recording of Windrise's clock under each screen; `{data-root}/genshin-parity/captures/` lists no Windrise recording.
