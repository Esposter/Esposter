# Map and Travel

How a player finds a place, opens it and comes back to it, the same way in every region. What is built already is on [map](../../specs/genshin/map/design.md), [map unlocking](../../specs/genshin/map-unlocking/design.md) and [exploring](../../specs/genshin/exploring/design.md); this page holds what changes.

## How it works

```mermaid
flowchart TD
  SET["RegionId: the closed set of regions"] -->|"keys, every region or no typecheck,"| TAB["The tables with a row for each region"]
  TAB --> FIT["One writer: the official map's points paired with the scene's"]
  FIT --> DATA["Each region's waypoints and statues, their ids naming region, kind and point"]
  DATA --> LM["Every region's landmarks, read once"]
  SAVE["The unlocked ids in the save"] --> STATE{"Is the area lit? Is the landmark unlocked?"}
  LM --> STATE
  STATE -->|"unlit area"| DARK["Drawn dark: its outline and its statue"]
  STATE -->|"lit area, locked landmark"| LOCK["A locked mark, which says what it is"]
  STATE -->|"unlocked"| OPEN["A mark that offers Teleport"]
  GROUND["Each region's published ground"] -->|"baked to a small picture"| LAND["The land under the lit areas"]
  LAND --> MAP["The one drawing, for the map and the minimap"]
  DARK --> MAP
  LOCK --> MAP
  OPEN --> MAP
```

- **A region is a member of one set.** `RegionId` holds all eight, the catalogue's schema accepts no other, and a table with a row for each region is a `Record<RegionId, …>`. A region a table has nothing for says so in its row, so an absence is written down and never forgotten.
- **One writer, and the region is a row.** The waypoints command walks the per-region table that already names each region's area on the official map. The table's row also names the kind its statues are, which is the one thing that differs: Nod-Krai's are of the New Moon. A region whose fit is over its bar writes nothing, as now.
- **The id is the record.** `<region>-<kind>-<point>` is what the writer already gives a waypoint. Statues take the same form, and `parsePointLandmarkId` reads the region, the kind and the scene point back, so resonance, rewards, worship and expeditions need no table and no loaded region.
- **The map says what is there before it says what is yours.** An area is dark until a landmark in it is unlocked, as now, but dark is drawn: its outline and its statue, with no name. A lit area shows its locked waypoints as locked. A chosen locked landmark names itself and offers no Teleport.
- **The land is our own.** The game's painted map is its art and is not drawn. Each region's published ground already holds its heights, and a small picture of it, lit from the north-west, is published for the map. Its colours are a few for each area, fitted to what the game's map shows over our ground at each height, since most regions' own paint is not fitted yet and the game's map is not coloured as its ground is. The browser draws one picture for each region and reads no ground for it.
- **Marks are placed by the frame, not turned by it.** The land and the outlines are turned into the map's frame. A mark's place is projected and the mark itself is drawn upright.
- **A pin is known by its place.** The save holds each pin as its kind, its name and its place to the metre, and one placed where another stands takes its place, so nothing gives a pin an id of its own. The game's words give the most a player holds (`UI_MAP_CUSTOMDESC` is its count over that number), and its seven icons are redrawn by hand as paths. A press on open land offers a pin there, already drawn even while the domains switch hides the placed ones, and offers none past the furthest place the save holds a pin. The panel's layout is provisional, since no captured map shows a pin being placed.
- **A name goes with its area's light.** The game names nothing on land it has not lit, so a subarea is named only where the area under it is lit.
- **A landmark stands where the world can hold it.** The game stands its waypoints on streets, terraces and rock models. The world builds the first two in some places and few of the last, so each height is written as the floor the world has there, and nothing hangs in the air or lies buried. The waypoint's own place and the place a jump lands are two places of the game's one point.
- **A jump lands at the game's height.** The arrival's height comes with its point, so a jump to a city's street lands on the street, and the ground's height is used only where nothing is built.

## Decisions

- **A closed set over a string checked at run time.** The catalogue already parses, and that says a region is misspelt; it cannot say a table lacks one. The type can, at no cost at run time.
- **`undefined` in a row over a partial table.** A partial table reads the same whether a region has nothing or was forgotten, which is how six regions had no waypoints.
- **The id over fields on the landmark.** The save holds ids alone, and is read before any region is. Fields would need every region loaded before a statue could be told from a waypoint.
- **A baked picture over the ground itself.** The map shows the whole continent, and its ground is many megabytes.
- **A picture of our ground over the game's map tiles.** The tiles are the game's art, which does not ship ([derived assets](../../specs/genshin/derived-assets/design.md)). A blurred copy of them would be the same art at a lower size, so the colours are fitted as a ramp by height for each area, never sampled place by place.

## Key files

| File                                                              | Role                                          |
| :---------------------------------------------------------------- | :-------------------------------------------- |
| `packages/genshin-world/src/models/shared/RegionId.ts`            | The closed set of regions                     |
| `scripts/src/services/genshinAssets/fit/fitRegionWaypoints.ts`    | The one writer of waypoints and statues       |
| `packages/genshin-world/src/services/map/computeFilledAreaIds.ts` | Which areas are lit                           |
| `packages/genshin-world/src/components/Map/Drawing/Index.vue`     | The one drawing of the map                    |
| `packages/genshin-world/src/store/world/map.ts`                   | The landmarks, what is unlocked, and the jump |
| `packages/genshin-world/src/store/world/statues.ts`               | Each region's resonance, Oculi and levels     |

## Open

- [ ] **Whether the game marks an undiscovered statue on a dark area** — no source yet: the wiki's statue page says a statue lights its area and reveals its waypoints, and nothing of its own mark before that. Drawn here, so a new player has somewhere to go.
