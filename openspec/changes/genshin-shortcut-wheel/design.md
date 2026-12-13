# Shortcut Wheel

The Shortcut Wheel opens the game's menus from the world without the Paimon menu. Its entries and its direction logic are pure; the drawn wheel is the parity loop's.

## How it works

```mermaid
flowchart LR
  HOLD["Tab or the left bumper held"] --> OPEN["Wheel shown with its entries"]
  OPEN --> POINT["Pointer or stick pushed toward a direction"]
  POINT --> PICK["Nearest direction's entry is picked"]
  PICK --> RELEASE{"Released"}
  RELEASE -->|"on an entry"| SCREEN["That entry's screen opens"]
  RELEASE -->|"at the centre"| NONE["Nothing opens"]
```

The default entries are the wiki's, in the wiki's order, less the Battle Pass, which the world never draws ([Paimon menu](../../specs/genshin/paimon-menu/design.md)).

## Decisions

- **Gadgets are not on the wheel.** The wiki's Shortcut Wheel lists menus only. Gadgets are used from Z, which `genshin-gadgets` builds, so the wheel does not take `quickSwapItemIds`.
- **Customization is deferred, and the wheel ships its defaults.** The wiki gates customizing the entries on Adventure Rank 20, not the wheel, so the wheel is open from the start with its defaults. Customizing waits until the wheel is drawn, then opens its own change: [customization](../../deferred/genshin/shortcut-wheel-customization/design.md).
- **Hold to open, release to choose** is provisional. The wiki gives no hold length, so the wheel opens on a press and the choice is read on release; the same hold rule as the quick swap's is not reused.
- **The eighth direction is left empty.** The wiki's eighth default is the Battle Pass, which the world never draws, and the wheel draws no slot for an unassigned direction, so the eight-direction layout holds seven entries and its eighth direction is empty. Rejected: giving that direction another screen, since the wiki's list gives no other default for it.
- **The wheel's layout is provisional.** The wiki's eight-direction screenshot sits on a CDN that refused the download from this machine, so the wheel is drawn from the wiki's description: eight directions clockwise from the top, seven of them with an entry and the eighth left empty, and four on the other layout. The parity trace of the game's own wheel replaces the drawing (task 3.1). The Tab and bumper hold that opens it is wired (task 2.1): the session passes the held `OpenShortcutWheel` action, bound to Tab and the left bumper, to the wheel's step and mounts the wheel.

## Key files

The session file already exists and changes; the wheel's new files sit in a tree:

| File                                                                          | Role                                                                                                             |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/store/session/shortcutWheel.ts`                   | Holds the wheel's state and its step, which the frame runs while the key is held, and opens the entry on release |
| `packages/genshin-world/src/components/World/Session/ShortcutWheel/Index.vue` | Draws the wheel from the store while it is open                                                                  |
| `packages/genshin-world/src/components/World/Session/Index.vue`               | Starts the wheel's store with the input as the session sets up, and mounts the wheel's child                     |

```text
packages/genshin-world/src/services/shortcutWheel/   ← the entries, the direction and the hold and release step, pure and tested
packages/genshin-world/src/models/shortcutWheel/     ← the direction count, as an enum, and the step between two frames
packages/genshin-world/src/components/Hud/ShortcutWheel/ ← the wheel drawn from the picked direction count, with its browser test
packages/genshin-world/src/store/session/shortcutWheel.ts ← the wheel's state and its step, which the session starts with its other stores and stops as it ends
```

## Notes

- The wheel is an overlay over the world, not a screen in `ScreenKind`, so `getNextScreenKind` does not change: the entry it picks is opened through the same screen path a shortcut takes. A screen that takes the world closes the wheel without opening its entry, so a wheel still held across the change does not open on the world's first frame back.
- The 8- and 4-direction counts come from Settings once customization lands, so the direction count is a parameter here, not a constant the wheel reads.
- The move that picks the entry is the stick's or the keys' move. While the wheel is open the character holds still on it: `WorldCharacter` takes `isMoveHeld`, which steps the body on the still input as a kit action does, and the wheel reads the raw move.
