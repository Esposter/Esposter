## Purpose

The game's bag of nine tabs and its currencies as pure state, with stacking, room, sorting, destruction and food use as the game has them.

## Requirements

### Requirement: The bag has the game's nine tabs in the game's order

The bag SHALL hold everything the player carries in nine tabs, in the game's order, each named in the reader's language.

#### Scenario: The nine tabs appear in the game's order

- **GIVEN** the bag screen is open
- **WHEN** its tabs are listed
- **THEN** the nine tabs appear in the game's order, each with the game's own name

#### Scenario: The bag opens on the weapons tab

- **GIVEN** the player presses B
- **WHEN** the bag screen opens
- **THEN** the weapons tab is open
- **AND** its weapons are sorted by level from the highest

### Requirement: The bag opens while item actions load

The bag SHALL show the player's items immediately and offer each action once its own data is available.

#### Scenario: The player inspects a weapon while recipes load

- **GIVEN** the player has a weapon and the recipe list is still loading
- **WHEN** the player opens the bag
- **THEN** the player can inspect the weapon and leave the bag
- **AND** an item that needs the missing recipe list offers no Use action yet

#### Scenario: A failed recipe read leaves the bag open and retries on the next visit

- **GIVEN** the player has the bag open
- **WHEN** a recipe list fails to load
- **THEN** the player can keep browsing
- **AND** reopening the bag retries the missing list and keeps the lists already loaded

### Requirement: Stacks fill to their item's own limit and weapons and artifacts never stack

An item SHALL stack up to its own stack limit and each weapon or artifact SHALL be an entry of its own.

#### Scenario: A pick up fills an existing stack first

- **GIVEN** the bag holds a stack of an item below its stack limit
- **WHEN** more of that item is picked up
- **THEN** the stack fills up to its limit before a new stack is opened

#### Scenario: A weapon is an entry of its own

- **GIVEN** the player picks up a weapon
- **WHEN** it is added to the bag
- **THEN** it becomes an entry of its own at level one, in its first phase, with no EXP toward the next level and at refinement rank one

#### Scenario: A save holding a stack past the maximum is refused

- **GIVEN** a stack holds more of an item than the maximum quantity allows
- **WHEN** the save is read
- **THEN** the save is refused

### Requirement: A pick up with no room is left over and stays where it lay

When a pick up does not fit the bag's room in its tab, the part that does not fit SHALL be left over and stay where it lay.

#### Scenario: A full tab leaves the weapon behind

- **GIVEN** the weapons tab has no room left
- **WHEN** a weapon is picked up
- **THEN** the weapon is left over where it lay

#### Scenario: The full-bag hint appears on a pick up the bag cannot take

- **GIVEN** a pick up leaves something on the ground because the bag has no room
- **WHEN** the pick up is made
- **THEN** the game's full-bag hint is shown over the world
- **AND** the next pick up clears the hint

### Requirement: Each tab sorts as the game sorts it

Each tab SHALL sort its entries in the order the game shows them, with the equipment tabs sorted by level or quality in the chosen direction.

#### Scenario: Enhanced artifacts sort by their own level

- **GIVEN** two artifacts of equal quality with different enhancement levels
- **WHEN** the player sorts by descending level or descending quality
- **THEN** the higher level appears first and each caption shows its enhancement level, including +0

#### Scenario: Weapons sort by level in the chosen direction

- **GIVEN** the weapons tab is open with a sort by level
- **WHEN** the order is toggled
- **THEN** the weapons run from the highest level to the lowest, or the reverse

#### Scenario: Furnishings run from the first obtained

- **GIVEN** the furnishings tab is open
- **WHEN** its entries are listed
- **THEN** they run from the first obtained

#### Scenario: A tie falls to rank and then to the order obtained

- **GIVEN** two entries tie on the tab's sort key
- **WHEN** the tab is sorted
- **THEN** the tie is broken by rank and then by the order obtained

### Requirement: The wallet holds the game's currencies outside the stacks

The wallet SHALL count Mora, Primogems, Genesis Crystals, the Intertwined and Acquaint Fates, the Masterless Starglitter, Stardust and Stella Fortuna, and Original Resin, each by its own name.

#### Scenario: Wish currencies are counted apart from the bag's kinds

- **GIVEN** the bag holds a wish currency
- **WHEN** the bag's kinds are counted
- **THEN** the wish currency is not counted among them
- **AND** it is shown in the wallet

#### Scenario: Original Resin regenerates from when it last changed

- **GIVEN** the wallet holds Original Resin
- **WHEN** time passes after it last changed
- **THEN** the Original Resin regenerates from that moment

### Requirement: Nothing in the bag is bought with money

The bag SHALL NOT offer any purchase with money, so the wallet's Genesis Crystals stay at none.

#### Scenario: Genesis Crystals stay at none

- **GIVEN** a player opens the wallet
- **WHEN** its Genesis Crystals are read
- **THEN** the count is none

### Requirement: The bag shows the selected artifact's own stats

The artifact panel SHALL show the selected entry's slot, main stat at its current level, rolled substats and lock action. The Details button SHALL appear only for entries with a separate page.

#### Scenario: Two copies have different rolls and locks

- **GIVEN** the bag holds two copies of a piece with different levels, substats and lock states
- **WHEN** the player selects the other copy
- **THEN** its stats and lock action replace the previous copy's
- **AND** the bag offers no separate Details button for the artifact

### Requirement: Only an entry whose game rule returns materials can be destroyed

An entry SHALL be destroyable only when the game's destroy rule for it returns materials, and a destruction SHALL return exactly the materials the game's table names.

#### Scenario: A one to three star weapon with a destroy rule is destroyable

- **GIVEN** a weapon of one to three stars whose row carries a destroy rule
- **WHEN** it is chosen for destruction
- **THEN** it is destroyed
- **AND** it returns its enhancement ore times its rarity

#### Scenario: A four or five star weapon is not destroyable

- **GIVEN** a weapon of four or five stars
- **WHEN** it is chosen for destruction
- **THEN** it cannot be destroyed

#### Scenario: A material whose row carries a destroy rule is destroyable and returns nothing

- **GIVEN** a material whose row carries a destroy rule that returns materials
- **WHEN** it is chosen for destruction
- **THEN** it is destroyed
- **AND** it returns no material, as the game's table names none for it

#### Scenario: A lock protects an artifact with a material return rule

- **GIVEN** a locked artifact whose definition allows destruction
- **WHEN** the player selects its rarity for destruction
- **THEN** the lock excludes that piece from selection
- **AND** a request that includes its entry id refuses the entire destruction

#### Scenario: A selection holding an entry that cannot be destroyed is refused

- **GIVEN** a selection includes an entry that may not be destroyed
- **WHEN** the destruction is confirmed
- **THEN** the whole destruction is refused and nothing is destroyed

### Requirement: The destroy mode selects and confirms destruction of entries

The destroy mode SHALL tick the entries the player picks, offer quick selects by rarity, and destroy the ticked entries only after the player confirms.

#### Scenario: A quick select ticks every entry of one rarity

- **GIVEN** the destroy mode is open on a tab
- **WHEN** the player chooses a quick select for a rarity
- **THEN** every destroyable entry of that rarity on the open tab is ticked

#### Scenario: OK stays off until an entry is ticked

- **GIVEN** the destroy mode is open and no entry is ticked
- **WHEN** the player looks at the Destroy button
- **THEN** the button is off

#### Scenario: The confirm lists the entries and what they return

- **GIVEN** the player chooses Destroy with entries ticked
- **WHEN** the confirm opens
- **THEN** it lists the chosen entries
- **AND** it lists the materials they return under the game's Recovered line
- **AND** it warns that the action cannot be undone

#### Scenario: Leaving the destroy mode drops the ticks

- **GIVEN** entries are ticked in the destroy mode
- **WHEN** the player leaves the destroy mode
- **THEN** no entry remains ticked

### Requirement: A destruction whose returns do not fit is refused

A destruction whose returned materials have no room in the bag SHALL be refused, and nothing SHALL be destroyed.

#### Scenario: Returns with no room refuse the whole destruction

- **GIVEN** the materials a destruction returns have no room in the bag
- **WHEN** the destruction is confirmed
- **THEN** nothing is destroyed
- **AND** the OK button is held off under the game's bag-full line

### Requirement: A take the bag cannot cover is refused

Taking items out of the bag SHALL be refused when the bag does not hold enough of them, and a stack emptied by a take SHALL be removed.

#### Scenario: A take the bag cannot cover is refused

- **GIVEN** the bag holds fewer of an item than a take asks for
- **WHEN** the take is made
- **THEN** the take is refused and the bag is unchanged

#### Scenario: An emptied stack is removed

- **GIVEN** a take empties a stack
- **WHEN** the take is made
- **THEN** that stack is removed from the bag

### Requirement: Materials are named by the game's own table in the reader's language

Each material SHALL be read from the game's material table and named in the reader's language, and each weapon in the saved bag SHALL be rebuilt from the game's weapon table when the save loads.

#### Scenario: A picked up material shows its name in the reader's language

- **GIVEN** the reader's language is set
- **WHEN** a material is picked up
- **THEN** its name is shown in that language

#### Scenario: A saved weapon is rebuilt on load

- **GIVEN** the save holds a weapon's entry with its kind, its item id and its state
- **WHEN** the save loads
- **THEN** the weapon is rebuilt from the weapon table with its name and rarity

### Requirement: Using a food heals its own target

Using a food SHALL take the chosen amount of that food from the bag, one where none is chosen and never more than the bag holds, and apply its heal to the target the food names for each one taken, never raising a character's health past full.

#### Scenario: A revival item can target a fallen teammate without switching the active character

- **GIVEN** a standing character is on the field and a teammate has fallen
- **WHEN** the player selects a revival item in the bag
- **THEN** the player can choose the fallen teammate and cannot choose the standing member
- **AND** Use requires a choice and clears it after feeding the teammate
- **AND** the character on the field stays the same

#### Scenario: A party-wide dish needs no individual choice

- **GIVEN** the player has a dish that applies to the entire party
- **WHEN** the player selects the dish
- **THEN** Use is available without a recipient

#### Scenario: Using a recovery dish heals the selected character

- **GIVEN** the bag holds a recovery dish and the selected character is below full health
- **WHEN** the player uses the dish
- **THEN** one of the dish is taken from the bag
- **AND** the selected character's health rises by the dish's heal

#### Scenario: Using a party dish heals every party member

- **GIVEN** the bag holds a dish that heals the whole party and members are below full health
- **WHEN** the player uses the dish
- **THEN** one of the dish is taken from the bag
- **AND** every party member's health rises by the dish's heal

#### Scenario: A heal stops at full health

- **GIVEN** the selected character is within a dish's heal of full health
- **WHEN** the player uses the dish
- **THEN** the character's health is full
- **AND** the health does not rise past full

#### Scenario: Using a food takes the chosen amount, never more than the bag holds

- **GIVEN** the bag holds two of a recovery dish
- **WHEN** the player uses three of the dish on the selected character
- **THEN** both of the dish are taken from the bag
- **AND** the selected character's health rises by two dishes' heal

#### Scenario: A food with none in the bag cannot be used

- **GIVEN** the bag holds none of a food
- **WHEN** the player tries to use that food
- **THEN** the food is not used
- **AND** no health changes

## Open

- [ ] **The bag holds everything in nine tabs, in the game's order, each with the game's own name** — no source yet: the wiki's Inventory page, whose Inventory Categories section lists the nine in this order under their own names, is not on disk, and where the currencies sit is unchecked; the one bag frame read, `{data-root}/genshin-parity/references/inventory-weapons.png`, has a webcam over the start of its tab bar.
- [ ] **The bag opens on the weapons tab, with its weapons sorted by level from the highest** — no source yet: a recording of the bag opened on B with nothing chosen, showing the tab and sort it opens on
- [ ] **A picked up weapon becomes an entry at level one, in its first phase, with no EXP and at refinement rank one** — no source yet: the wiki's Weapon page, for the starting level, phase, EXP and refinement rank, is not in the cache, and the wiki's Refinement Rank page, which says 1- and 2-star weapons cannot be refined, is not on disk either, so no page checked gives the starting state, and the dump's weapon rows and English text hold none either.
- [ ] **A pick up the bag has no room for is left over where it lay** — no source yet for where it lies: the wiki's Inventory page gives each tab's room and the full-bag message (`{cache-root}/genshin-wiki/Page_Inventory.json` lines 8, 26, 36, 44 and 105) but not where the pick up is left, and no recording of a pick up with no room in its tab is on disk.
- [ ] **The game's full-bag hint shows over the world on such a pick up, and the next pick up clears it** — no source yet for the clearing: the wiki's Inventory page has the message pop up on the screen on a pick up at the maximum amount (`{cache-root}/genshin-wiki/Page_Inventory.json` line 26) and says nothing of a next pick up; a recording of a second pick up with the bag full would settle it.
- [ ] **Ties in a tab's sort fall to rank and then to the order obtained** — no source yet: the wiki's Inventory page sorts weapons by Level or Quantity and furnishings from oldest to newest (`{cache-root}/genshin-wiki/Page_Inventory.json` lines 32 and 103) and gives no tie rule, and no recording of two entries tied on the sort key is on disk.
- [ ] **The wallet counts the game's currencies: Mora, Primogems, Genesis Crystals, the Intertwined and Acquaint Fates, Masterless Starglitter, Stardust, Stella Fortuna and Original Resin** — no source yet: the wiki's Genesis Crystal and Inventory pages, which give Genesis Crystals and file the Fates and the Masterless Starglitter and Stardust under Precious Items, are not on disk, and the wiki's Mora, Primogem and Masterless Stella Fortuna pages are not in the cache, and the parity text names each of these items in its material table (`{data-root}/genshin-parity/text/ExcelBinOutput/MaterialExcelConfigData.json`) but gives no list of wallet currencies. Owner decides: whether the Inventory page's 2,300 kinds limit counts Precious Items, the Fates among them, which the wish-currency scenario keeps out of the bag's kinds, is unchecked, since that page is not on disk.
- [ ] **Original Resin regenerates from the moment it last changed** — contradicted by `{cache-root}/genshin-wiki/Page_Original_Resin.json`, wikitext line 45: "The timer will start once the amount drops below the cap."
- [ ] **The destroy mode ticks the entries the player picks, offers quick selects by rarity, and destroys only after confirmation** — no source yet: a recording of the bag's destroy mode in the English PC client, showing the ticks, the quick selects by rarity and the count beside Destroy
- [ ] **The confirm lists the chosen entries and the materials they return under the game's Recovered line, and warns that the action cannot be undone** — no source yet for the list: the confirm's texts are on record (`{data-root}/genshin-parity/text/ManualTextMapConfigData.json` lines 55586 and 55593), but no recording of the destroy confirm with its chosen entries is on disk.
- [ ] **The OK button is held off under the game's bag-full line when the returns have no room** — no source yet: a recording of a destruction whose returns overflow the bag, showing the OK held off under the line, is not on disk; the wiki's bag-full message (`{cache-root}/genshin-wiki/Page_Inventory.json` line 26) is named for a pick up only.
- [ ] **Using a food heals its target once for each one taken, a party-wide dish heals every member, and no heal rises past full health** — no source yet: the wiki's Inventory page says a food is used by "selecting the amount to use and the character" (`{cache-root}/genshin-wiki/Page_Inventory.json` line 52) but not whether each one taken heals, nor whether a party-wide heal reaches every member or a member at full health; a recording of a Use of several of a recovery food, of a Use of a party-healing dish and of a Use on a character at full health would settle them.
- [ ] **The bag's use context is built in one place, which the screen and the bag's Use both read** — owner decides: whether the session builds the context once and hands the screen it as one prop in place of its nine, which the composable reads too, or whether a single builder takes the stores' refs and both call sites use it. Until then a new use-context field is added in two places, the screen's literal in its `displayCells` computed (`packages/genshin-world/src/components/Inventory/Screen/Index.vue`) and the composable's in `useBagEntry` (`packages/genshin-world/src/composables/world/session/useWorldBagUse.ts`), and the two can disagree on whether a Use is offered and what it does.
