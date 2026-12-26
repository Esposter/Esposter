## ADDED Requirements

### Requirement: Fishing opens once the Serenitea Pot is owned

Fishing at a fishing point SHALL be offered only once the player owns the Serenitea Pot and has finished its quest.

#### Scenario: Fishing stays closed before the Serenitea Pot is owned

- **GIVEN** the player does not own the Serenitea Pot or has not finished its quest
- **WHEN** the player is at a fishing point
- **THEN** no fishing prompt is offered

#### Scenario: Fishing opens at a point once the Serenitea Pot is owned

- **GIVEN** the player owns the Serenitea Pot and has finished its quest
- **WHEN** the player is at a fishing point in reach
- **THEN** the fishing prompt is offered

### Requirement: A fish nibbles for a drawn time before it bites

A fish that turns to the lure SHALL nibble for a time drawn from its feeler range, and SHALL bite when that time has passed.

#### Scenario: A fish nibbles for a drawn time and then bites

- **GIVEN** a fish's nibble time is one second
- **WHEN** one second passes after the fish turns to the lure
- **THEN** the fish bites

### Requirement: A strike on a fish reels it or scares it off

A strike SHALL start the reel on a biting fish, SHALL scare off a fish that is only nibbling, and SHALL leave a bite that goes unstruck past its timeout to lapse.

#### Scenario: A strike while biting starts the reel

- **GIVEN** a fish is biting the lure
- **WHEN** the player strikes
- **THEN** the reel starts

#### Scenario: A strike while nibbling scares the fish off

- **GIVEN** a fish is only nibbling the lure
- **WHEN** the player strikes
- **THEN** the fish is scared off and the cast returns to aiming

#### Scenario: A bite left unstruck lapses

- **GIVEN** a fish is biting the lure
- **WHEN** the fish's bite timeout passes without a strike
- **THEN** the bite lapses and the cast returns to aiming

### Requirement: The reel breaks the line when it stays out of the zone too long

The reel SHALL break the line when the tension stays out of the zone for too long, and SHALL catch the fish when the fish's health is worn to none.

#### Scenario: The line breaks after too long out of the zone

- **GIVEN** the reel is under way
- **WHEN** the tension stays out of the zone for too long
- **THEN** the line breaks and the cast ends

#### Scenario: A catch puts the fish in the bag

- **GIVEN** the reel is under way
- **WHEN** the fish's health is worn to none
- **THEN** the items its reward row gives go into the bag, the fish's own item only where that row names it, and no proficiency is counted

### Requirement: A point draws fish from its region's pools

A fishing point SHALL draw its fish from every pool of its region, and a point in a region with no pool SHALL draw nothing.

#### Scenario: A point draws from its region's pools

- **GIVEN** a fishing point stands in a region with pools
- **WHEN** the player casts from the point
- **THEN** the fish drawn come from those pools

#### Scenario: A point in a region with no pool draws nothing

- **GIVEN** a fishing point stands in a region whose city is filed under no pool
- **WHEN** the player casts from the point
- **THEN** no fish is drawn

### Requirement: Each bait draws only its own fish

A fish SHALL be drawn only by its own bait, crafted from its recipe.

#### Scenario: A fish is drawn only by its own bait

- **GIVEN** the player casts with a bait
- **WHEN** a fish is drawn
- **THEN** the fish is one the bait names

#### Scenario: A cast with another bait draws none of a fish's kind

- **GIVEN** the player casts with a bait that does not name a fish
- **WHEN** the cast draws
- **THEN** that fish is not drawn

### Requirement: Fish are exchanged at the Fishing Association

Fish SHALL be exchanged at the region's Fishing Association for the goods its shop offers, each bought with the fish its costs name, every one of them taken from the bag.

#### Scenario: Fish exchange for a good at the association

- **GIVEN** the player has every fish a good's costs name
- **WHEN** the player buys the good at the region's Fishing Association
- **THEN** the good is given and the fish are spent

### Requirement: Fishing equipment and fish are drawn from shapes of ours and never from the game's bytes

The recreation SHALL draw every fish, rod, float, splash and prop from shapes of its own, serving none of the game's meshes, textures, clips or icons for them.

#### Scenario: The published fishing assets contain no game files

- **GIVEN** the recreation is built and deployed
- **WHEN** its published data and its served files are listed
- **THEN** no mesh, texture, clip or icon of a fish, rod, float or prop of the game is among them

#### Scenario: A family asset without fitted parameters is drawn as its stand-in

- **GIVEN** a fish has no fitted parameters yet
- **WHEN** the scene draws it
- **THEN** its generated stand-in is drawn instead

### Requirement: A hooked fish is drawn at the lure

While a fish is hooked, the scene SHALL draw one fish body at the lure's point, taken from the fish's own record.

#### Scenario: A hooked fish is drawn at the lure

- **GIVEN** a fish is hooked on the reel
- **WHEN** the reel's scene is shown
- **THEN** one fish body stands at the lure's point

#### Scenario: A fish with no codex model is drawn as the standard stand-in

- **GIVEN** a fish's record names a codex row that has no model
- **WHEN** the fish is hooked
- **THEN** the standard fish stand-in stands at the lure instead, whatever the fish's category

#### Scenario: A fish record keeps its monster id and category

- **GIVEN** a fish is in the fishing dataset
- **WHEN** its record is read
- **THEN** the record names the fish's monster id and its category, the feature tag its monster holds that a fishing bait weights

### Requirement: A cast shows a rod and a float until the line is reeled in

While a line is out, the scene SHALL show a rod in the character's hand and a float on the water at the lure's point, until the line is reeled in or lost.

#### Scenario: A cast shows the rod and the float

- **GIVEN** a line is out at a fishing point
- **WHEN** the cast is shown
- **THEN** the character holds a rod
- **AND** the float rests at the lure's point

#### Scenario: Reeling in clears the rod and the float

- **GIVEN** a line is out
- **WHEN** the line is reeled in
- **THEN** the rod and the float leave the scene

### Requirement: A strike that catches the bite throws a splash

A strike that catches the bite SHALL throw a splash and rings out from the lure on the water.

#### Scenario: A struck bite shows a splash

- **GIVEN** a fish is biting
- **WHEN** the player strikes
- **THEN** a splash and rings appear at the lure

#### Scenario: A strike with no bite shows no splash

- **GIVEN** no fish is biting
- **WHEN** the player strikes
- **THEN** no splash appears

### Requirement: A fishing point shows its ripple ring only while its region has fish

A fishing point SHALL show a ripple ring at its place only while a stock of its region still has fish.

#### Scenario: A point with fish left shows its ring

- **GIVEN** a region's stock still has fish at the hour
- **WHEN** the point is in reach
- **THEN** its ripple ring shows at the point

#### Scenario: A point whose stock is empty shows no ring

- **GIVEN** every fish of the region's stock is caught
- **WHEN** the point is in reach
- **THEN** no ripple ring shows at the point

### Requirement: A fishing-area prop stands where its region's layout places it

A fishing-area prop SHALL stand at the place its region's layout gives, drawn as one of our stand-ins.

#### Scenario: A prop stands at its layout's place

- **GIVEN** a region's layout places a fishing prop
- **WHEN** the region loads
- **THEN** the prop stands at that place

#### Scenario: A prop without a layout place is not drawn

- **GIVEN** a fishing prop has no place in any layout
- **WHEN** the region loads
- **THEN** no stand-in is drawn for it

### Requirement: An icon is a traced glyph of ours or a disc, never the game's image

A fish, bait or rod icon SHALL be drawn as a glyph traced into a path of ours or as a disc, and never as the game's own image file.

#### Scenario: A traced icon replaces a disc

- **GIVEN** a fish's icon has been traced
- **WHEN** the fish shows in the bag
- **THEN** the traced glyph shows where the disc was

### Requirement: The reel's challenge panel shows its words from the game's text

The reel's challenge panel SHALL show its words from the game's text by key, in the reader's game language.

#### Scenario: The challenge panel shows the game's words in the reader's language

- **GIVEN** the reader's game language is set
- **WHEN** the reel's challenge is shown
- **THEN** the panel's words come from the game's text of that language, by key
