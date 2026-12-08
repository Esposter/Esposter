# Dahlia

Dahlia's kit is its record and one behaviour module, `createDahliaKitBehaviour`, avatar 10000115 (`{data-root}/genshin-parity/text/ExcelBinOutput/AvatarExcelConfigData.json`): her four strikes, a charged attack, Immersive Ordinance as her skill with its tap and hold, Radiant Psalter as her burst with its shield, and a low, high and collision plunge (`{cache-root}/genshin-wiki/Category_Dahlia_Talents.json`). Her multipliers are read from proud skill groups 11531, 11532 and 11539 (`{data-root}/genshin-parity/text/ExcelBinOutput/ProudSkillExcelConfigData.json`), the burst's shield, Favonian Favor's seconds and its multiplier among them: at level 1 group 11539 holds Favonian Favor's 12 seconds at index 3, the burst's 60 energy at index 4 and its 15-second cooldown at index 5 (gcsim's `{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:67` sets the 15 seconds, and `{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:74` the 12), and group 11531 holds the charged attack's 20 stamina at index 7. The charged attack costs 20 stamina, the skill cools for 9 seconds (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/skill.go:70`, and the wiki's Immersive Ordinance CD of 9s in `{cache-root}/genshin-wiki/Category_Dahlia_Talents.json`), and the burst takes 60 energy and a 15-second cooldown (the wiki's Radiant Psalter energy cost of 60 and CD of 15s in `{cache-root}/genshin-wiki/Category_Dahlia_Talents.json`).

## How it works

The Benison stacks need no hook of their own.

```mermaid
flowchart LR
  A["Normal attack by the member on the field hits an enemy"] --> B["Benison stack gained"]
  B --> C["Shield absorbs a hit and its health reaches zero"]
```

- **Benison stacks are a status of hers, and a broken shield is made again from one.** Her normal attacks gain her stacks during Favonian Favor, four hits to a stack (the wiki's Radiant Psalter text, `{cache-root}/genshin-wiki/Category_Dahlia_Talents.json`), with a 3-frame cooldown after each counted hit (gcsim's stack cooldown, `{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:130`, as the wiki is silent on it), and Constellation 1 returns energy for each. Radiant Psalter's shield is made again from a stack once it breaks, 26 frames after (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:22`), and 31 frames after a stack is gained with none up (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:21`), each only while Favonian Favor has that long left and each spending a stack (gcsim's shield regeneration in `shield.go`). The records do not carry the two delays, so the kit's constants hold them. gcsim keeps the stacks on Dahlia alone, gained and spent inside her own package with no event for any other character (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/dahlia.go:15`, `{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:134`, `{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/shield.go:58`), so they are a status of hers with `stacks`, as Navia's Crystal Shrapnel is: an `EnemyHit` of a normal attack by the member on the field gains them, a `ReactionTriggered` with Frozen gains Ascension 1's two, and a `ShieldAbsorbed` that leaves her shield's `health` at 0 spends one to cast it again.
- **Constellation 1 returns 2.5 Energy for each stack gained.** It is built with `gainPartyMemberEnergy` (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/cons.go:21`).
- **Constellation 2 raises Shield Strength on a shield made from a stack.** Its 25% is a `ShieldStrength` buff on the member on the field, 12 seconds from each shield made from a stack, refreshed by the next (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/cons.go` lines 37 to 39). gcsim applies it only while a shield of hers stands; the kit's buff runs its 12 seconds whatever shield the member's strikes absorb, a difference the kit does not model yet.
- **Constellation 4 lengthens Favonian Favor by three seconds** on the shield the burst places (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/cons.go:51`).
- **Constellation 6 raises the active member's Normal Attack SPD and revives it.** The 10% is a Normal Attack SPD buff on the active member, renewed each step the favour holds, and its revival is a single member's fall revived to 100% HP once every 15 minutes (`packages/genshin-world/src/services/kit/characters/dahliaKit.ts`).

## Not built

- **Ascension 4's attack speed is not built.** gcsim gives the active member up to 20% Normal Attack SPD from Dahlia's Max HP while her Favonian Favor holds (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/asc.go` lines 104 to 105), and the kit does not apply it. Her charged attack takes none.
- **Ascension 1 gives two stacks on Frozen, which waits on the Frozen gain.**
- **Her skill's Hydro particles wait on the particle hook.** Immersive Ordinance gives three Hydro particles on an internal cooldown, so its energy goes ungenerated, as the index says of every particle.

## Decisions

- **The shield is a task's.** gcsim places Radiant Psalter's shield 31 frames in (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:20`, the shield's initial delay, and the task at `{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:88`), so the burst sets a task that runs then; the shield reads her Max HP as it runs, as the table's share of Max HP plus a flat HP (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/shield.go:55`). It lasts the 12 seconds Favonian Favor holds, from its placement (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/burst.go:74`, 12 seconds plus the Constellation 4 bonus).
- **The hold's threshold is provisional, and takes the framework's default.** gcsim takes Immersive Ordinance's hold as its own variant but gives no threshold for it, so the kit takes the framework's default half second (`UNMEASURED_HOLD_SECONDS`), as the kits README's Framework decisions give it.
- **The plunges are borrowed, provisionally.** Dahlia has no gcsim plunge file (the dahlia package holds none, and the wiki's collision, low and high poise rows are 25, 100 and 150, `{cache-root}/genshin-wiki/Category_Dahlia_Talents.json`, Advanced Properties), so her three plunges borrow Mizuki's timings, as [how a kit is read](../README.md#how-a-kit-is-read) gives, and the wiki's poise above is what they take.
- **Normal attacks and the charged attack take the wiki's poise.** gcsim gives her normal attacks and charged attack none (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/`, where no file names a poise), so the kit takes the wiki's rows (`{cache-root}/genshin-wiki/Category_Dahlia_Talents.json`, Advanced Properties): 45.6 for the first strike, 42 for the second, 27.6 for each hit of the third and 68.7 for the fourth, and 60 for each of the charged attack's two hits.
- **Constellation 6's 10% follows the constellation's text, not gcsim's stacking.** gcsim (`{cache-root}/gcsim-v2.47.2/internal/characters/dahlia/asc.go` lines 104 to 105 and `cons.go` lines 54 to 90) gives the 10% only on top of Ascension 4's buff; the constellation's text does not, so the kit gives the 10% on its own.

## Key files

| File                                                              | Role                                                                                                                                                                                                  |
| :---------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/kit/characters/dahliaKit.ts` | `createDahliaKitBehaviour`, Dahlia's four strikes, charged attack, Immersive Ordinance, Radiant Psalter's shield with its regeneration from Benison stacks, plunges, and Constellations 1, 2, 4 and 6 |

## Sources

- [gcsim](https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/dahlia), MIT, at v2.47.2: hitmarks, cancels and reaches for the strikes and the charged attack, the skill's tap and hold, the burst and its shield, and the Benison and attack-speed states the hooks wait on.
- [Hosted game data](../../hosted-game-data/design.md): the proud skill groups 11531, 11532 and 11539 and the skill-kit record.
