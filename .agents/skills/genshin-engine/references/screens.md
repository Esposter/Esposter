# Screens over the world

Read when a screen opens over the world, or a fixed-step loop or clock must stand still while one is open.

The one-line rule is in `SKILL.md`; this page is its reasoning.

- **A screen over the world is a `ScreenKind`.** Its `ScreenKindBehaviourMap` row controls the world and its `InputActionScreenKindMap` entry gives its shortcut. The session draws the kinds in `ScreenKindOpenerMap` directly. For a menu or shortcut destination, fill the `MenuScreen` slot named by its kind. Only these destinations get a placeholder when the slot is missing. The world's fixed-step loops and clock stand still while the open screen's `isHeld` is true (`openspec/specs/genshin/screens/design.md`).
