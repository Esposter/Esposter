# Inazuma

This region is built on [terrain](../../specs/genshin/terrain/design.md) and its [shapes](../../specs/genshin/terrain-shape-height/design.md), [vegetation](../../specs/genshin/vegetation/design.md) and its [trees and scatter](../genshin-trees-and-scatter/design.md), [water](../../specs/genshin/water/design.md) and its [flow](../genshin-flowing-water/design.md), [sky and time](../../specs/genshin/sky-and-time/design.md) and [weather](../genshin-weather/design.md), re-derived by the [scene derivation](../../specs/genshin/scene-derivation/design.md)'s method, each scene in its [recreation passes](../genshin-recreation-passes/design.md). Inazuma is the nation of the Electro Archon, its culture drawn from Edo-period Japan. It is an archipelago: each island has its own character, and they are divided by sea and a storm that closes the nation to outsiders. It is the first region made of separate islands, so the sea between them is as much a part of it as the land.

## Decisions

- **The storm is an area setting, and one control restores it.** Inazuma's permanent thunderstorm, and Yashiori Island's own storm, are weather that each area can switch on or off. In the game they lift when a quest completes. Here they are lifted by default, and one boolean on the Time screen's weather control restores every Inazuma storm together, so the islands can be seen both ways. A dev-only toggle was rejected: a player of the world could not reach it, so the islands would be seen one way only. Deferring the control with the storm lifted was rejected: the lift is built, so nothing would switch the storm back. Whether Yashiori's storm is the Inazuma storm or the Tatarigami stays open, as the weather spec says, and the boolean restores it with the others until that is settled.
- **Each island has its own palette.**
  - Narukami Island: sakura pink, red maple and dark cedar under a violet storm sky
  - Kannazuka: scorched ground and forges
  - Yashiori Island: grey earth and the ribs of a colossal serpent's skeleton, landmark-tier bone meshes
  - Watatsumi Island: pale sand, purple and pink coral, and floating jellyfish lights under a sky tinted like the sea
  - Seirai Island: dark rock under storm
  - Tsurumi Island: grey fog and bare trees
- **The Inazuma building kit.**
  - a raised timber floor on posts or a stone base
  - post-and-beam walls with shoji and plastered panels
  - a hipped or gabled tiled roof with deep eaves, sometimes stacked into towers

  Torii gates, stone lanterns, shrines and pagodas are kit pieces of their own. The Grand Narukami Shrine with its sacred sakura, and Tenshukaku above Inazuma City, are landmark-tier and matched pose by pose.

- **Enkanomiya is a layer with its own sky.** It lies beneath Watatsumi Island, is entered at its gate, and is lit by an artificial sun, Dainichi Mikoshi, rather than by the [sky](../../specs/genshin/sky-and-time/design.md)'s clock. Its white stone ruins are a kit of their own.

## How it works

```mermaid
flowchart TD
  FP[Landmark footprint and parameters] --> FL[Raised timber floor or stone base]
  FL --> WL[Posts and beams, shoji and plaster panels]
  WL --> ST{Storeys}
  ST -->|one| RF[Hipped or gabled roof, deep eaves]
  ST -->|several| TW[Stacked roofs: tower or pagoda]
  AR[Area setting] --> SW{Storm restored by the weather control on the Time screen?}
  SW -->|yes| TS[Thunderstorm weather, violet sky]
  SW -->|no, lifted by default| CL[Clear or regular weather]
```

## Areas

The catalogue holds Inazuma's areas as the game names them: Narukami Island, Kannazuka, Yashiori Island, Watatsumi Island, Seirai Island, Tsurumi Island and Enkanomiya, the Three Realms Gateway Offering being an event area the catalogue leaves out ([world map](../../specs/genshin/world-map/design.md)). Subareas include Inazuma City, Ritou, the Grand Narukami Shrine, Mt. Yougou, Chinju Forest, Byakko Plain, Konda Village, the Kamisato Estate, Tatarasuna, the Kujou Encampment, Nazuchi Beach, Jakotsu Mine, Musoujin Gorge, Sangonomiya Shrine, Bourou Village, Suigetsu Pool, Amakane Island, Asase Shrine, Koseki Village, Moshiri Ceremonial Site, Oina Beach, and Enkanomiya's Dainichi Mikoshi, Evernight Temple, The Serpent's Heart and The Serpent's Bowels.

## Reference checklist

Ritou's harbour, Inazuma City's main street, Tenshukaku from the plaza, the Grand Narukami Shrine and its sakura, a torii line on Mt. Yougou, Tatarasuna's forge, the serpent's ribs on Yashiori, Sangonomiya Shrine, Tsurumi in fog, and Dainichi Mikoshi from Enkanomiya's plaza.

## Key files

| File                                                                      | Role after the change                                                          |
| :------------------------------------------------------------------------ | :----------------------------------------------------------------------------- |
| `packages/genshin-engine/src/noise/createSimplexNoise.ts`                 | The detail noise each island's biome tunes                                     |
| `packages/genshin-world/src/components/Menu/Time/Index.vue`               | The Time screen, which gains the weather control's one boolean                 |
| `packages/genshin-world/src/composables/world/windrise/useAreaWeather.ts` | Passes the control's boolean to the storm's lift in place of its fixed `false` |
| `packages/genshin-world/src/services/world/getAreaWeathers.ts`            | The lift, which the boolean restores for every Inazuma area at once            |

**Still to build, in order:**

1. **The shrine, torii and Enkanomiya ruin generators**, in `packages/genshin-world/src/services/inazuma/`, each fitted against its exports when the passes reach its shape. The torii's pass is the capital's Shape pass (`inazuma-shape` on the [compute queue](../../specs/genshin/compute/inazuma/design.md)): the capital's witness places 32 torii (`Area_Dq_Build_*_Niaoju_01`) in its Buildings family. The shrine is matched on its own meshes once the landmark closure names them, and the ruin has no reference or exports of its own yet, so its passes are queued once Enkanomiya's reference is held.

## Sources

- [Inazuma](https://genshin-impact.fandom.com/wiki/Inazuma) and [Enkanomiya](https://genshin-impact.fandom.com/wiki/Enkanomiya), Genshin Impact Wiki: the nation's areas and subareas, and Enkanomiya beneath Watatsumi Island, entered through a pool beside Sangonomiya Shrine.
- [Weather](https://genshin-impact.fandom.com/wiki/Weather), Genshin Impact Wiki: the permanent thunderstorms over Inazuma and Yashiori Island, each lifted by a quest, and the fog on Tsurumi Island.
- [The setting of Genshin Impact](https://en.wikipedia.org/wiki/Teyvat), Wikipedia: Inazuma drawn from Japan's Edo period, and Enkanomiya's design from ancient Greece.
