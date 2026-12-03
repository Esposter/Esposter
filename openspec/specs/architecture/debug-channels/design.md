# Debug channels

Debug drawing in the game is switched by named channels, each declared once and read through one store. A visualiser draws what a channel names, and gameplay code never asks the build whether debugging is on.

## How it works

```mermaid
flowchart LR
  S["DebugChannel set<br/>the one declaration"] --> P["parseDebugChannels<br/>declared names only"]
  Q["?debug= on the address"] --> PL["Client plugin"]
  PL --> P
  P --> ST["Debug store<br/>enabled channels"]
  L[("localStorage")] <--> ST
  G["Nuxt development gate<br/>read in the store alone"] --> ST
  ST --> V["Layer visualisers<br/>one per declared layer"]
  V --> TL["Tilemap layers<br/>created hidden"]
```

The set is the declaration: a channel is a member of `DebugChannel`, and the parser keeps only names that are members, whether they come from the address or from storage. A client plugin reads `?debug=` once at start and replaces the enabled channels with the names it holds, so an empty value switches everything off and an absent one leaves what is stored. The store keeps the enabled names in localStorage and answers an empty list in any build that is not Nuxt's development, whatever is stored, and `setChannels` does nothing there.

The collision and encounter layers hold gameplay data, so the tilemap creates them hidden. `DEBUG_LAYERS` pairs each channel with its layer, and one visualiser per pair sits at the world scene root. It watches its layer and its channel and shows the layer at a fixed alpha while the channel is on, which also covers a tilemap rebuilt after a door. Nothing in the tilemap code mentions debugging.

## Decisions

- **The gate is Nuxt's development flag, read in the store alone.** The bundle drops what that flag guards, and it is the answer the dev-only routes already use. Alternative: the production flag the draw used before. Rejected: it left a preview build drawing the layers, and the question was asked beside the thing drawn.
- **A channel's name is its member of the set, with no title and no default.** Every channel starts off and nothing reads a title yet, so neither field has a reader. They arrive with the first channel that defaults on and the first panel.
- **The address replaces the enabled set.** Alternative: only add the named channels. Rejected: nothing then switches one off short of clearing storage by hand.
- **One component serves every layer channel.** Alternative: a component per channel. Rejected: the two differ only in the layer name, and the next layer channel is one `DEBUG_LAYERS` entry.
- **The visualiser reads the layer as it appears.** The layers are built after the scene mounts and again for each tilemap, so a watch on the layer map keeps a rebuilt tilemap in step with the channel.
- **Dev fixtures are not channels yet.** The starter party and the muted volume in the shared data models read the build themselves, and the server shares them, so they wait for a way to apply a client-side seed (`openspec/deferred/architecture/debug-panel/design.md`).

## Enforcement by rung

| Rung         | What holds                                                                                 | Where                                                                         |
| :----------- | :----------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Construction | a channel is a member of the set, and the parser drops any other name                      | `apps/web/app/models/debug/DebugChannel.ts`                                   |
| Structural   | the store is the one reader of the build for debugging                                     | `apps/web/app/store/debug.ts`                                                 |
| Lint         | the build constants are refused in the game's components, services, stores and models      | `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedDebugSyntaxes.ts` |
| Test         | the store answers nothing outside development, keeps a choice, and drops a removed channel | `apps/web/app/store/debug.test.ts`                                            |

The shared data models under `apps/web/shared` are outside the lint scope, which is why the two dev fixtures there stand.

## Key files

| File                                                              | Role                                                |
| :---------------------------------------------------------------- | :-------------------------------------------------- |
| `apps/web/app/models/debug/DebugChannel.ts`                       | the set of channels and its schema                  |
| `apps/web/app/services/debug/parseDebugChannels.ts`               | keeps the declared names among some names           |
| `apps/web/app/store/debug.ts`                                     | enabled channels, persistence and the build gate    |
| `apps/web/app/plugins/08.debug.client.ts`                         | reads `?debug=` once at start                       |
| `apps/web/app/services/dungeons/debug/constants.ts`               | the layer channels, their alpha and the data layers |
| `apps/web/app/components/Dungeons/World/Debug/Layer.vue`          | the visualiser of one layer channel                 |
| `apps/web/app/services/dungeons/tilemap/createTilemapMetadata.ts` | creates the data layers hidden                      |
