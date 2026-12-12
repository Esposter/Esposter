# Constellations

The table, the activation, the talent levels the third and fifth add, and the Stella Fortuna a wish brings are built, as the [constellations](../../specs/genshin/constellations/design.md) page records. What is left is the Constellation tab's press, which the drawn tab is ready for; each constellation's effect, which waits on the [character kits](../../specs/genshin/kits/README.md) for the characters with no module yet; the table's numbers, which the modules built so far type from the wiki and gcsim until the world's gate hands the kits the constellation table; and the Traveler's element sets, which wait on their sources.

## Decisions

- **Each constellation's effect is written in its character's kit module.** A switch is a small module over the kit's shared effects, reading its numbers from the table's `paramList`, as a character's own module reads its talents. Each is written from its constellation's description and the wiki's notes on it, the same as the module it joins.
- **The Traveler's sets come by element.** The statue a Traveler resonates with picks the set, and each set's source unlocks it. The sources are Archon Quests, Souvenir Shops, Adventure Rank rewards, the Statue of The Seven levels and Natlan's tribe reputation, and which of them unlocks which element is left to each source's page, as the next decision says. Each source comes with the page that builds it.
- **A source reports its element; the chooser does not map sources.** `getTravelerConstellations` takes the set of elements whose source is done, and returns the set of the element a statue gave only when that element is in it. The table names no element for a set, so the element comes from the skill set the same id names, its burst's element. Which source unlocks which element is left to each source's page: the wiki's Constellation page, where the spec names the mapping, is not yet read, and the spec's list gives seven elements but names Geo and Souvenir Shops without a pairing.
- **The Constellation tab activates from the character screen.** It lists the six with their state and presses the activation. Its look is the character screen's.
- **The tab asks before it presses.** As the Talents tab does, one function names why the next constellation cannot be activated now (all six active, or no Stella Fortuna held), and `activateConstellation` throws on that same answer, so no refusal is ever caught. The alternative, pressing and catching the throw, is rejected: a refusal would come back as an error the tab must tell apart from a fault, while the pre-check hands the reason over as a value the tab can show.
- **The wish hands its Stella Fortuna over where it adds new characters.** `Wish/Screen` already appends a wish's new characters; the same step adds `stellaFortunaCountMap`'s counts to the characters they belong to, so a duplicate's Stella Fortuna reaches its character the moment it is drawn.
- **Only a character with one set is read before a statue gives the Traveler its element.** `World/Session` reads the constellation table into a map by character id, and takes a character's set only where its table entry holds exactly one. The Traveler's several sets wait on the element a statue gives, so until then the Traveler has no set to press, and its Activate is refused with none.
- **A result card names the Stella Fortuna its draw brings.** A duplicate among its character's first six copies brings that character's own, shown as `"<Name>'s Stella Fortuna"` with its count. A five-star past six brings the Masterless one, shown with its count. Each set's kit records the item it spends, as [constellations](../../specs/genshin/constellations/design.md) gives it, so the name comes through the name records like every other. `makeWishes` reads each draw's Stella Fortuna onto its result, since the wallet's count alone would not reach the card.
- **A shield tells its owner the health it lost.** `strikePartyMember` returns a `ShieldAbsorbed` event for each live shield that took part of an enemy's strike on a party member, with its owner's character id, the party member the strike was on, and the health it lost. The step sends it with the other events, so the owner's kit reads it in `onKitEvent`, as Zhongli's Chrysos needs. Read into the shield effect, the owner is already on it; the event is what reaches the owner's kit, as every other event does.
- **A cooldown can be cut or reset while it runs.** `changeKitCooldown` adds seconds to a cooldown the character has running, a negative number cutting it short and the step ending it at zero, and it leaves one that is not running alone. Navia's Shrapnel cut, Alhaitham's and Candace's shorter holds and Ningguang's reset use it; a cooldown that is not started yet is still a number the record sets.
- **A strike's CRIT roll can be raised per enemy.** `getStrikeCriticalRateBonus` adds CRIT Rate to a kit's own strike as its CRIT roll is made against each enemy it lands on, given the strike and the enemy as it stands, so a bonus against enemies under half their HP, as Yanfei's Charged Attacks have, reads the enemy the hit meets. It is read where the strike's damage bonus is, and passed to `strikeEnemy` as a parameter rather than added to the striker's attributes, because it differs per enemy.
- **A constellation can add a charge to a skill.** `getSkillChargeBonus` adds charges to the kit's own elemental skill as its combatant stands, and `getSkillReadySeconds` reads the record's count plus that bonus where a press checks readiness and where the party's cooldown shows. The count stays the record's, so a constellation that adds a charge is one switch, not a rewrite of the kit built at the join.
- **A kit's own normal attacks can be sped up by a constellation.** `getNormalAttackSpeedBonus` adds Normal ATK SPD to the kit's normal attacks, on top of the infusion's bonus `stepKit` already reads, as the kit stands. Cyno's and Xinyan's first constellations need it, as their speed is not an infusion's.
- **A normal attack can add a hit after one of its hits.** `getNormalAttackExtraHit` gives the hit a kit's normal attack adds after each of its hits that lands, given that hit, the normal attack's place in the kit's chain and the combat state, and `stepKit` lands it in the same step. Bennett's Unexpected Odyssey, a follow-up to the Normal Attack that follows Passion Overload's first charge, reads that state.
- **A constellation can cut a skill's running cooldown.** `changeKitSkillCooldown` changes the skill cooldown a party member has running, which the party member carries rather than a status, so a cut is written to the member and ends at zero. Alhaitham's first constellation uses it; a hold's cooldown, Navia's Shrapnel included, is a status and takes `changeKitCooldown`.
- **Xiao's Constellation 6 counts one Plunge Attack's hits, never two plunges' together**, as [Xiao's kit design](../../specs/genshin/kits/xiao/design.md) decides, with its test scenarios in that kit's [spec](../../specs/genshin/kits/xiao/spec.md).
- **A collision is marked on its hit, and an infusion keeps the mark.** `infuseKitHit` returns a copy of the hit it infuses, so a guard comparing the hit to the kit's collision never matches under Bane of All Evil, and each collision during a fall counted toward Constellation 6. `createKitRecordResolver` sets `isPlungeCollision` on the kit's collision, the copy keeps it, and the guard reads the flag. Rejected: `infuseKitHit` changing the hit in place, which would write one infusion's element and reach into the kit's shared record for every later reader.

## Switches waiting on a primitive

A switch its kit's engine cannot express is skipped, and the primitive it needs is named here. A primitive is built only once four or more switches need the same one. Each entry is the kit module's own comment on the constellation.

| Kit               | Constellation | Primitive the engine lacks                                                                                                                                                                  |
| :---------------- | :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `amberKit.ts`     | 2             | A charged attack that reports the Bunny it lands on (`ChargedAttackLanded` names none)                                                                                                      |
| `chevreuseKit.ts` | 1             | The Coordinated Tactics status applied to other members                                                                                                                                     |
| `mikaKit.ts`      | 6             | A strike's CRIT DMG hook (one switch so far, below the four that build one)                                                                                                                 |
| `kiraraKit.ts`    | 4             | The energy or shield a shield-protected member's hit gives                                                                                                                                  |
| `ineffaKit.ts`    | 6             | The Lunar-Charged reaction's own attack, which the kit does not hear                                                                                                                        |
| `kachinaKit.ts`   | 1, 2, 4, 6    | A Turbo Twirly mount or dismount, for Constellation 1's shard absorb; the Nightsoul points hook; the Turbo Drill Field's opponent count; a shield replaced or destroyed, and an AoE Geo hit |
| `illugaKit.ts`    | 1             | The Lunar-Crystallize enhancement                                                                                                                                                           |
| `mavuikaKit.ts`   | 2, 4, 6       | The Nightsoul effect (2); the Kiongozi talent (4); the All-Fire Armaments of The Named Moment (6)                                                                                           |

## How it works

```mermaid
flowchart LR
  TAB["Constellation tab: press the next"] --> ACT["activateConstellation: one Stella Fortuna spent"]
  ACT --> ACTIVE["Constellation active"]
  ACTIVE -->|"a switch"| KIT["The character's kit module reads it"]
  ACTIVE -->|"third or fifth"| ADD["Its talent's additions, already read"]
  STATUE["Statue resonated"] -->|"picks the element's set"| ACT
```

## Scope and order

**Today:** what is built is on the [constellations](../../specs/genshin/constellations/design.md) page. The kit modules read the switches built so far, and the Traveler has no set chosen.

**This adds, in order:**

```text
packages/genshin-world/src/services/character/getConstellationActivationRefusal.ts
```

1. **The Constellation tab's activation, and the wish's Stella Fortuna handed over.** The tab is drawn already, so this is its press and its supply.
   - **The rules.** A new `getConstellationActivationRefusal.ts` returns a `ConstellationActivationRefusal` (`models/character/ConstellationActivationRefusal.ts`: `AllActive`, `NoStellaFortuna`) or `undefined`, and `activateConstellation` throws on that refusal rather than checking for itself. A new `addStellaFortuna.ts` beside it takes the characters and a wish's `stellaFortunaCountMap` and returns the characters with each count added to its own. `getConstellationActivationRefusal.test.ts` asserts both refusals and none, and `addStellaFortuna.test.ts` that only the characters the map names gain, by their counts.
   - **The supply.** `Wish/Screen` applies `addStellaFortuna` where it appends the new characters, so `v-model:characters` carries both.
   - **The tab.** `World/Session` loads `readConstellationTables()` and hands `CharacterScreen` the chosen character's set. `CharacterMenuConstellation` (`packages/genshin-interface/src/components/CharacterMenu/Constellation/Index.vue`) gains `isActivateDisabled` and emits `activate` from an Activate button under the rings, its label the `GameTextKey` that `genshin:text find "^Activate$"` returns. `Character/Screen` disables it on a refusal and on `activate` emits the character `activateConstellation` returns through `v-model:characters`, wired in `World/Session` as `WishScreen`'s is. The button's place is provisional, to be scored against `character-constellation` by `compare`.
2. **Each constellation's effect**, written in its character's kit module as each module is built on the [character kits](../../specs/genshin/kits/README.md) page, the unit the other machine holds.
3. **The Traveler's sets**, each unlocked by its source, with the element a statue gives picking the set the Traveler's kit reads, each with the page that builds its source.
4. **The wish screen's showing** of the Stella Fortuna and Masterless Stella Fortuna a draw brings, on its results' cards.

## Data and measures

- **Read from the game's tables:** each effect's numbers are the table's `paramList`, already written.
- **Measured:** nothing; the Constellation tab's look is the character screen's.

## Key files

Each character's constellation effect is a module of its own under the kit folder, which this change creates. The files below are the ones the change already touches, through the activation, the Stella Fortuna and the kit hooks the effects read:

| File                                                                                 | Role after the change                                                                                                           |
| :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `packages/genshin-world/src/services/character/activateConstellation.ts`             | Activates a character's next constellation and spends one Stella Fortuna, throwing on a refusal                                 |
| `packages/genshin-world/src/services/character/getConstellationActivationRefusal.ts` | Names why the next constellation cannot be activated now, or none                                                               |
| `packages/genshin-world/src/services/character/addStellaFortuna.ts`                  | Adds a wish's Stella Fortuna counts to the characters they belong to                                                            |
| `packages/genshin-world/src/services/character/getTravelerConstellations.ts`         | The Traveler's constellations for the set its statue's element picks, once that set's source is done                            |
| `packages/genshin-world/src/services/character/readConstellationTables.ts`           | Reads the constellation table from the hosted game data                                                                         |
| `packages/genshin-world/src/store/progression/constellations.ts`                     | Holds the constellation table as the world starts, by character id                                                              |
| `packages/genshin-world/src/components/World/Session/Index.vue`                      | Loads the constellation table through `useWorldConstellationsStore` and passes each character's set to the screens that read it |
| `packages/genshin-world/src/components/Character/Screen/Index.vue`                   | Disables Activate on a refusal and replaces the character with the one activation returns                                       |
| `packages/genshin-interface/src/components/CharacterMenu/Constellation/Index.vue`    | The Constellation tab: its six constellations and the Activate button                                                           |
| `packages/genshin-world/src/components/Wish/Screen/Index.vue`                        | Adds each wish's Stella Fortuna to the characters as the draw lands                                                             |
| `packages/genshin-world/src/services/wish/makeWishes.ts`                             | Counts each draw's Stella Fortuna onto its result                                                                               |
| `packages/genshin-world/src/services/kit/strikePartyMember.ts`                       | Returns a `ShieldAbsorbed` event for each shield that takes part of a strike                                                    |
| `packages/genshin-world/src/services/kit/effects/changeKitCooldown.ts`               | Cuts or lengthens a cooldown a character has running                                                                            |
| `packages/genshin-world/src/services/kit/effects/changeKitSkillCooldown.ts`          | Cuts a party member's running skill cooldown                                                                                    |
| `packages/genshin-world/src/services/kit/getSkillReadySeconds.ts`                    | A skill's seconds until ready, with a constellation's added charge                                                              |
| `packages/genshin-world/src/services/kit/stepKit.ts`                                 | Lands a normal attack's extra hit and reads its speed bonus                                                                     |
| `packages/genshin-world/src/services/kit/startNextKitAction.ts`                      | A skill's hold cooldown, given a constellation's hook in place of the hold's                                                    |
| `packages/genshin-world/src/models/kit/KitBehaviour.ts`                              | The hooks a character's kit sets for a constellation's charge, speed, extra hit, hold cooldown and CRIT roll                    |

## Sources

- [Constellation](https://genshin-impact.fandom.com/wiki/Constellation), Genshin Impact Wiki: what each constellation changes, and the Traveler's sources by element.
