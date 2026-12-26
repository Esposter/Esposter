# Wildlife

## Why

The world is lived in by animals: birds that scatter, boars that charge, crystalflies to catch and cats on the roofs. They give the meat, fowl and materials that cooking and crafting spend. The fleeing birds and beasts of Mondstadt are built, but a struck bird or beast gives nothing, the animals sit outside combat, material sources cannot be picked up, boars do not charge and pets are missing.

## What Changes

The world's animals give what the game gives them, and react to the player as the game's do.

- A bird or beast struck down gives its item drops once, where it fell, and vanishes; struck again it gives nothing.
- Animals are struck by the same hits that strike enemies, and a hit on wildlife triggers a weapon's passive but never an artifact set's.
- Material sources, such as crystalflies and butterflies, are picked up as an item and vanish, and a fish in shallow water can be struck or picked up.
- Boars charge at a player in their way, and Sumeru's beasts fight back.
- Pets cannot be struck or picked up.
- Animals come back on the game's refresh, by their kind's policy.

The [asset plan](design.md#asset-plan) covers animals, critters, pets and archive icons. The shared icon export belongs to [fishing task 5.4](../genshin-fishing/tasks.md).

## Capabilities

- **genshin/wildlife** (modified)

## Waiting on

- Flight recordings the page lists as not yet found: a White Pigeon, a Squirrel and a Crimson Fox. Their escape radius, escape time and flight speed replace the provisional constants until they are read.
- Each region's own animals, which land with that region.

## Impact

The session's combat gains the animals beside the enemies, so the strike loop tests them as it tests an enemy. The animals' drops, their stepping when struck, and the material sources' pick up are touched, and the pets and boars come after.
