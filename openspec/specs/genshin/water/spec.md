## Purpose

Genshin's still water in the anime style, one surface for every sea and lake, or a region's own seas and ponds each at the level the game gives them. Its colour is graded by the depth behind it from bright shallows to deep blue, the floor shows through the shallows bent by ripples, foam gathers at every shore with no mesh authored, the sun breaks into stepped glints, and the sky is reflected toward the horizon. Caustics shimmer on the ground under it, and under the surface the fog turns to the water's own (`packages/genshin-engine/src/nodes/createWaterMaterial.ts`, `packages/genshin-engine/src/nodes/createCausticsNode.ts`, `packages/genshin-engine/src/water/updateUnderwaterFog.ts`).

## Requirements

### Requirement: One still surface at the world's sea level

Still water SHALL be one surface at the world's sea level, shown wherever the ground dips beneath that level, except over a region with waters of its own.

#### Scenario: Ground dipping under the level

- **GIVEN** the ground dips below the sea's level in a region with no waters of its own
- **WHEN** the scene is drawn
- **THEN** water shows where the ground is under the level

#### Scenario: Ground above the level

- **GIVEN** the ground stands above the water level
- **WHEN** the scene is drawn
- **THEN** no water shows there

### Requirement: A region's own waters stand in the sea's place

A region with waters of its own SHALL show each at its own level inside its own shore, and SHALL be dry everywhere else, however low its ground lies.

#### Scenario: The valley under Snezhnograd is dry

- **GIVEN** the valley under Snezhnograd, whose floor lies below the sea's level
- **WHEN** the player looks down into it
- **THEN** no water stands over the valley's floor

#### Scenario: A region's own sea and ponds are each at their own level

- **GIVEN** a region with a sea at its edge and a pond on a valley's floor far below it
- **WHEN** the player walks into either
- **THEN** the player swims at that water's own level

### Requirement: Water colour graded by depth

The water's colour SHALL grade from a bright shallow tint to a deep blue with the depth of water behind the surface.

#### Scenario: Shallows bright

- **GIVEN** the floor lies just below the surface
- **WHEN** the water is drawn
- **THEN** the water is the bright shallow tint

#### Scenario: Deep water blue

- **GIVEN** the floor lies far below the surface
- **WHEN** the water is drawn
- **THEN** the water is the deep blue

### Requirement: Floor shows through the shallows

The floor SHALL show through the shallows, bent by the ripples on the surface.

#### Scenario: Floor visible through shallow water

- **GIVEN** the water is shallow over the floor
- **WHEN** the water is drawn
- **THEN** the floor shows through, wavering with the ripples

### Requirement: Foam gathers wherever water meets anything

Foam SHALL gather in animated lines at every shore, rock and pillar that water meets, with no foam authored into the scene.

#### Scenario: Foam at a shore

- **GIVEN** water meets a shore
- **WHEN** the water is drawn
- **THEN** foam lines animate where the water meets the shore

### Requirement: Sun breaks into stepped glints and the sky is reflected

The sun SHALL break on the surface into stepped glints, and the sky SHALL be reflected toward the horizon.

#### Scenario: Sun glints on the surface

- **GIVEN** the sun is in view of the surface
- **WHEN** the water is drawn
- **THEN** bright stepped glints show where the sun's light reflects

#### Scenario: Sky reflected toward the horizon

- **GIVEN** the view runs low across the water toward the horizon
- **WHEN** the water is drawn
- **THEN** the sky's colours are reflected on the surface

### Requirement: Caustics shimmer on the ground under the water

The ground under the water SHALL shimmer with caustics that dim at night with the light and fade with depth.

#### Scenario: Caustics by day

- **GIVEN** the sun lights the water
- **WHEN** the ground under it is drawn
- **THEN** caustic veins shimmer on the ground

#### Scenario: Caustics dim at night

- **GIVEN** it is night
- **WHEN** the ground under the water is drawn
- **THEN** the caustics are dim

### Requirement: Fog turns to the water's own under the surface

When the eye goes under the water's level, the fog SHALL turn thick and take the water's colour, and surfacing SHALL give back the fog the sky had above.

#### Scenario: Diving under the surface

- **GIVEN** the eye is above the water's level
- **WHEN** the eye goes under the surface
- **THEN** the fog turns thick and the water's colour

#### Scenario: Surfacing restores the sky's fog

- **GIVEN** the eye has been under the surface
- **WHEN** the eye rises above the surface
- **THEN** the current sky and weather determine the fog

#### Scenario: A region transition ends during a dive

- **GIVEN** the eye stays underwater while the sky changes to a region with zero fog falloff or start distance
- **WHEN** the eye surfaces after the transition
- **THEN** the new region's zero values take effect immediately
