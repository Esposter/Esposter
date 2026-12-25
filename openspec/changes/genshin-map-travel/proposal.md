# Map and Travel

## Why

The map cannot be used to cross the world. Two of the eight regions hold Teleport Waypoints and one statue stands in all of them, so six regions can only be walked to, and Snezhnaya not at all. The official map's points are matched to the game's own in every region already; the writer reads a list by hand that names two. A new player's map is empty, since it draws only what is unlocked. What it does draw is one flat colour, with its pins on their sides and a band cut off along two edges.

The cause is one shape repeated: a region is a plain string, and each feature keeps a partial table of the regions it knows. Nothing says which regions a table lacks.

## What Changes

- The regions are one closed set. Every table with a row for each region is keyed by it, so a region added to the set fails the typecheck until each table has its row.
- One writer places every region's Teleport Waypoints and statues, with no list of regions.
- A landmark's id names its region, its kind and its scene point, and one reader takes them back out, in place of three tables that each knew one statue.
- The map draws the land, the areas not yet lit, and the locked waypoints of the lit ones, and its marks stand upright.
- The map moves to a region the player chooses, shows domains alone when asked, and offers each landmark where several stand together.
- A jump lands on the floor the game lands on, in a city as on open ground.

## Capabilities

- **genshin/map** (modified)
- **genshin/exploring** (modified)

## Waiting on

- The teleport's loading screen and the zoom's ends wait on the recordings the [map](../../specs/genshin/map/design.md) lists.
- The underground layers wait on terrain of their own ([world map](../../specs/genshin/world-map/design.md)).

## Impact

The region data of six regions gains its waypoints and statues. Two region lists and three statue tables go. A save's Windrise statue takes the id every other statue has.
