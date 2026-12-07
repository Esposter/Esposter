# Stall watch

## Intent

A session is told once when a background agent or command it started has gone ten minutes with no new output, so a stalled run is noticed instead of found hours later.

## What changes

- A new Genshin mods mod, `stall`, on the plugin's own switch pattern: on by default, turned off with `/stall off`.
- The mod follows each background agent the Agent tool starts and each shell command the shell moves to the background, until it ends.
- Once a followed run has been silent for ten minutes, the session is sent one prompt naming it, how long it has been silent, and the three steps: inspect what it waits on, stop it, restart it narrower.
- The mod stops and changes nothing itself.

Capability: `infra/claude-interface/genshin-mods/stall` (new). Nothing is BREAKING: the pulse mod's Settled line, "nothing wakes a session on idle", stays as written, since a stall is not idle (see the design).
