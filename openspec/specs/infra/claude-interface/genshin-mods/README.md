# Genshin mods

Claude Code loads **mods**: plugins whose hooks are a TypeScript module the engine runs in-process, so a plugin can draw a band above the prompt, show toasts, register commands, ask a question, rewrite a tool call before it runs and read the session's usage. `genshin-mods` carries these, each one answering something this repository's sessions do every day: several sessions share one checkout, long turns work through task lists, the context of a long session is what costs, and a run of lookups belongs to a subagent. How any mod is written here, and the engine rules that shape every file of this one, is the [Claude Code mods](../../../architecture/claude-mods/design.md) standard.

| Mod                                        | What it does                                                                                                                            |
| :----------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| [Waypoints](waypoints/design.md)           | After each answer, up to three next steps the session suggests, one press each                                                          |
| [Resin](resin/design.md)                   | The cache's countdown, the context, the limits and the cost, with warm, compact and a one-click handoff                                 |
| [Veil](veil/design.md)                     | Recording mode: emails, amounts, phone numbers and secrets shown as placeholders while the model reads them                             |
| [Commission](commission/design.md)         | A goal's task list, how far it is and how long it has run                                                                               |
| [Ward](ward/design.md)                     | A question before editing a file another session changed in the last half hour                                                          |
| [Pulse](pulse/design.md)                   | Keeps the machine watcher running from any session with the plugin                                                                      |
| [Sins](sins/design.md)                     | Scores each prompt against seven sins with TypeSafe, drawn as bars in a pane, off until switched on                                     |
| [Stall](stall/design.md)                   | Tells the session once a background agent or command has been silent for ten minutes, and touches nothing itself                        |
| [Delegation guard](delegation/design.md)   | Refuses a subagent or a workflow's agent not on haiku, and after every third lookup in a row, a note to hand the chain to a haiku agent |
| [Disk-scan guard](disk-scan/design.md)     | Refuses a Bash `find`, `du`, `grep -r` or `ls -R` that starts at a root or a home folder, naming where to look                          |
| [Whole-index guard](whole-index/design.md) | Refuses a git command over the whole index (`git add .`, `git stash`, `git clean`) while another session shares the checkout            |

## How to use it

A checkout enables the plugin at project scope through `.agents/settings.json`, beside the persona, so a clone opened in Claude Code has it once the person trusts the repository. Anyone else installs it from the repository's marketplace, which [persona-plugin](../persona-plugin/README.md) adds:

```bash
claude plugin install genshin-mods@esposter
```

Eight mods are switched by their own command, `/waypoints`, `/resin`, `/veil`, `/commission`, `/ward`, `/pulse`, `/sins` or `/stall`: bare, it flips the mod; with `on` or `off`, it sets it. The setting is kept in the plugin's store, so it holds for every later session. Veil and sins start off and the other six start on. The delegation and disk-scan guards have no command and run in every session; the whole-index guard follows `/ward`. The band above the prompt draws one row per mod with something to say and steps aside for the engine's own surveys; it is focused with a click or `ctrl+x tab`, where every button has a key that presses it. A click lands only where the terminal reports clicks, the fullscreen interface in a terminal attached directly, so the keys are the path that always works.

## Decisions

- **One plugin, one module, one band.** The engine gives each plugin one band above the prompt and takes one unmatched hook per event, so the mods register from one module, the session's events are hooked once for all of them, and the band composes a row from the state of each mod that draws one. The delegation guard draws no row.
- **Themed by the session character.** Labels use the game's own word only where it already means the thing: resin for capacity that refills on a clock, a waypoint for where to go next, a commission for a task given out, a ward for protection. The accent is the colour the [persona plugin](../persona-plugin/README.md) publishes for the session's character, already readable on a dark terminal and typed by the persona's own state contract, which the mods include rather than copy, and the game's interface gold where the persona is not installed.
- **A mod stands alone.** Every mod works with the others switched off, and none needs the persona except for its colour. So the manifest names no plugin dependency: one would make installing the mods install the persona too, game data and output style with it, and the colour read already falls back to gold on its own.
- **Nothing beyond the session's own account.** A mod that calls the model asks through a fork of the session — a request of its own that reads the session's prefix from the prompt cache, so it costs that cache read plus its own new input and reply, counted against the same plan as any turn. No mod adds a service or a key except [sins](sins/design.md), which calls TypeSafe with the person's own key once per prompt; the earlier direction, that no mod holds a key, was rejected for it.

```mermaid
flowchart LR
  subgraph Engine[Claude Code]
    Events[Session, turn, prompt and tool events] --> Lifecycle{Lifecycle hooks, once each}
    Events --> Matched{A mod's own hooks: a tool, a command, a component}
  end
  Lifecycle --> State[(Session state)]
  Matched --> State
  Persona[genshin-persona's character] -->|accent| Band
  State --> Band[The band<br/>one row for each mod that draws one]
  Band -->|a press| Actions[The button's action]
```

## Key files

| File                                                      | Role                                                                   |
| :-------------------------------------------------------- | :--------------------------------------------------------------------- |
| `packages/genshin-mods/src/register.ts`                   | The module the engine loads, calling each register file once           |
| `packages/genshin-mods/src/services/registerLifecycle.ts` | The session's events for every mod, and the commands that switch them  |
| `packages/genshin-mods/src/services/band/registerBand.ts` | The band, its rows and its buttons' actions, in the character's colour |
| `packages/genshin-mods/src/services/InitialState.ts`      | Every state value's initial, the switches' defaults among them         |
| `packages/genshin-mods/src/services/ModDescriptionMap.ts` | Each mod's command and the line the menu shows                         |
| `packages/genshin-mods/types/index.d.ts`                  | The state contract the engine validates every key against              |
| `packages/genshin-mods/.claude-plugin/plugin.json`        | The manifest, naming the state contract                                |

## Notes

- The mods API is labelled early access and moves between releases; `claude plugin validate` on the plugin after every engine update is where a change shows first.

## Sources

- [Claude Code Mods Are Game Changers. Set Up These 5 NOW.](https://www.youtube.com/watch?v=9hetShMMp2s) (Nate Herk): the five mods, what each shows and how each is switched. The names here are our own.
- [cache-keeper](https://github.com/etding/cache-keeper): a published build of the cache mod, taken for its row of figures and its warning before the cache goes cold.
