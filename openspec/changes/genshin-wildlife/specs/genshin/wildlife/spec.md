## ADDED Requirements

### Requirement: Wildlife is struck by the hits that strike enemies

Wildlife SHALL be struck by the hits that strike enemies, and a hit that lands outside the attack area SHALL NOT strike it.

#### Scenario: A hit in the attack area strikes a bird

- **GIVEN** a White Pigeon within the attack area of the player's hit
- **WHEN** the player attacks
- **THEN** the pigeon is struck

#### Scenario: A hit outside the attack area does not strike a bird

- **GIVEN** a White Pigeon outside the attack area of the player's hit
- **WHEN** the player attacks
- **THEN** the pigeon is not struck

### Requirement: A hit on wildlife triggers a weapon's passive and never an artifact set's

A hit on wildlife SHALL trigger a weapon's passive and SHALL NOT trigger an artifact set's.

#### Scenario: A weapon passive triggers on wildlife, an artifact set does not

- **GIVEN** a player whose weapon has a passive and whose artifacts form a set
- **WHEN** the player strikes an animal
- **THEN** the weapon's passive triggers
- **AND** the artifact set does not trigger

### Requirement: A material source is picked up as an item and vanishes

A material source SHALL be picked up as an item, and SHALL vanish once it is picked up.

#### Scenario: A crystalfly picked up gives its item and vanishes

- **GIVEN** a crystalfly within the player's reach
- **WHEN** the player picks it up
- **THEN** the player gains its item
- **AND** the crystalfly is gone

### Requirement: A startled bird or beast runs from the player within its escape radius

A bird or beast SHALL run from the player once the player is within its escape radius, and SHALL return to idle after its escape time.

#### Scenario: A White Pigeon flees when approached within its escape radius

- **GIVEN** a White Pigeon idle in the world
- **WHEN** the player comes within its escape radius
- **THEN** the pigeon runs from the player

#### Scenario: A struck animal does not flee

- **GIVEN** an animal struck down within the player's reach
- **WHEN** the player stays near it
- **THEN** the animal does not flee

#### Scenario: A fleeing animal returns to idle after its escape time

- **GIVEN** an animal that has fled from the player
- **WHEN** its escape time passes without the player near
- **THEN** the animal stands idle again

### Requirement: A boar charges at a player in its way

A boar SHALL charge at a player standing in its way and SHALL hurt the player it hits.

#### Scenario: A boar charges a player standing in its way

- **GIVEN** a boar with a player standing in its path
- **WHEN** the boar charges
- **THEN** the boar hits the player
- **AND** the player's health falls

### Requirement: A pet cannot be struck or picked up

A pet SHALL NOT be struck, picked up or otherwise interacted with.

#### Scenario: A pet cannot be struck or picked up

- **GIVEN** a cat or dog within the player's reach
- **WHEN** the player attacks or interacts with it
- **THEN** nothing happens to the pet

### Requirement: An animal returns on the game's refresh

A struck or picked up animal SHALL return on the refresh its kind follows.

#### Scenario: A defeated animal returns on its kind's refresh

- **GIVEN** an animal the player has struck down
- **WHEN** its kind's refresh comes round
- **THEN** the animal is back in the world

### Requirement: Wildlife is drawn from shapes of ours and never from the game's bytes

The recreation SHALL draw every animal, critter and pet from shapes of its own, serving none of the game's meshes, textures, clips or icons for them.

#### Scenario: The published wildlife assets contain no game files

- **GIVEN** the recreation is built and deployed
- **WHEN** its published data and its served files are listed
- **THEN** no mesh, texture, clip or icon of an animal, critter or pet of the game is among them

### Requirement: A fleeing kind is drawn as its own silhouette

A bird or beast that flees or charges SHALL be drawn as one silhouette of its kind instead of a capsule, once a silhouette of that kind exists.

#### Scenario: A kind with a silhouette size is drawn as a silhouette

- **GIVEN** a Crimson Fox, a kind with a silhouette size, is in the character's reach
- **WHEN** the fox runs
- **THEN** it is drawn as a fox silhouette, not a capsule

#### Scenario: A kind with no silhouette stays a capsule

- **GIVEN** a kind has no silhouette yet
- **WHEN** it is drawn
- **THEN** it is drawn as a capsule

### Requirement: A fleeing animal runs at the speed its run clip gives

A fleeing animal SHALL run at the speed and for the time its own run clip gives, unless a recording of its flight is found and taken instead.

#### Scenario: A startled animal runs at its clip's speed

- **GIVEN** a White Pigeon is startled
- **WHEN** it runs
- **THEN** it covers ground at the speed its run clip gives, for the time the clip gives

#### Scenario: A clip without root motion keeps the provisional speed

- **GIVEN** a run clip carries no root motion
- **WHEN** its numbers are read
- **THEN** the provisional speed stays
- **AND** the reading names no speed

### Requirement: A critter of a gather row stands at each of its points

A critter of a gather row SHALL stand at each of its map points, unless its picked item is a chest, as one stand-in shape per species group.

#### Scenario: A critter stands at each of its points

- **GIVEN** a crab's points are in the region
- **WHEN** the region's points are drawn
- **THEN** a crab stand-in stands at each of them

#### Scenario: A critter whose picked item is a chest stands at no point

- **GIVEN** a critter's gather row gives an item the dump types as a chest, as the Coral Butterfly's does
- **WHEN** the region's points are drawn
- **THEN** no stand-in stands at that critter's points

### Requirement: A picked critter gives its item and vanishes

A critter of a material group SHALL give its gather item when the player picks it up, and then vanish from the scene.

#### Scenario: A picked critter gives its item and vanishes

- **GIVEN** a critter of a material group stands at a point in reach
- **WHEN** the player picks it up
- **THEN** its gather item goes into the bag
- **AND** the critter leaves the scene

### Requirement: An icon is a traced glyph of ours or a disc, never the game's image

An animal icon SHALL be drawn as a glyph traced into a path of ours or as a disc, and never as the game's own image file.

#### Scenario: An untraced icon stays a disc

- **GIVEN** an animal's icon has not been traced yet
- **WHEN** its codex entry shows
- **THEN** a disc shows in the icon's place
