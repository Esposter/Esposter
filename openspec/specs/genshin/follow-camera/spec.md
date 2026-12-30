## Purpose

The third-person camera behind the character, as the game's follows its own: an orbit round a pivot above the body that the ground, the water and the landmarks pull in.

## Requirements

### Requirement: The camera orbits the character from behind

The follow camera SHALL orbit a pivot above the character, turned by the mouse or the right stick and zoomed by the wheel within the game's nearest and furthest distances.

#### Scenario: Mouse turns the view round the character

- **GIVEN** the pointer is locked
- **WHEN** the player moves the mouse
- **THEN** the view turns round the character by the amount of the movement

#### Scenario: The camera takes over a tilted view

- **GIVEN** the previous view was looking straight up
- **WHEN** the follow camera takes over
- **THEN** the eye starts level with the pivot and looks toward it

#### Scenario: Wheel zooms within the game's range

- **GIVEN** the camera is at some distance from the character
- **WHEN** the player scrolls the wheel toward the furthest distance past it
- **THEN** the camera stops at the furthest distance

#### Scenario: Zoom in stops at the nearest distance

- **GIVEN** the camera is at some distance from the character
- **WHEN** the player scrolls the wheel toward the nearest distance past it
- **THEN** the camera stops at the nearest distance

### Requirement: Pitch stops short of straight up and straight down

The camera's pitch SHALL be clamped so the view never reaches straight up or straight down.

#### Scenario: Looking up stops at the limit

- **GIVEN** the view is already at its upward limit
- **WHEN** the player keeps turning the view upward
- **THEN** the pitch stays at the upward limit

#### Scenario: Turning off slope tracking keeps the player's look

- **GIVEN** the player has tilted the view while the camera follows a slope
- **WHEN** the player turns off slope tracking
- **THEN** the next frame keeps the player's tilt and removes the terrain's contribution

### Requirement: The camera is pulled in by anything between it and the character

The camera SHALL pull in toward the character as soon as the ground, the water's surface or a landmark stands between them, and SHALL ease back out at a steady pace once the way clears.

#### Scenario: Wall between camera and character pulls the camera in at once

- **GIVEN** a wall stands between the camera and the character
- **WHEN** the camera is placed
- **THEN** the camera moves in at once so nothing stands between it and the character

#### Scenario: Camera eases back out once the way clears

- **GIVEN** the camera was pulled in by a wall
- **WHEN** the wall no longer stands between the camera and the character
- **THEN** the camera eases back out at a steady pace

#### Scenario: The eye reaches a shore between terrain samples

- **GIVEN** the camera is easing out and its current distance is clear
- **WHEN** this frame's extension would put the eye within the water's clearance
- **THEN** the eye stays at the last clear distance even if the water falls between regular samples

#### Scenario: A wall blocks only the end of a short final stride

- **GIVEN** the camera's sphere has one partial stride left after a clear sample beyond the minimum distance
- **WHEN** the sphere touches a wall at the endpoint
- **THEN** the camera can reach the last clear sample without losing a full stride

#### Scenario: Camera never closes onto the character

- **GIVEN** the player looks up from below the character
- **WHEN** the camera is pulled in
- **THEN** the camera stays at its minimum distance from the pivot and does not collapse onto the body

### Requirement: Reset swings the camera behind the character

The reset input SHALL swing the camera level behind the way the character faces, at its default distance.

#### Scenario: Middle mouse button resets the view

- **GIVEN** the camera is turned away from behind the character
- **WHEN** the player presses the middle mouse button
- **THEN** the camera swings level behind the character at its default distance

#### Scenario: Right stick press resets the view on a pad

- **GIVEN** the camera is turned away from behind the character
- **WHEN** the player presses the right stick
- **THEN** the camera swings level behind the character at its default distance

#### Scenario: A reset checks the new pivot without carrying over the old obstruction

- **GIVEN** the terrain has pulled the camera close to the character
- **WHEN** a teleport resets the camera
- **THEN** the first frame uses the default distance if the view is clear
- **AND** an obstruction at the destination still pulls the camera in immediately

### Requirement: The camera follows the character between steps without stutter

The camera SHALL follow the character's place blended between its last two steps by how far the frame has come into the next step.

#### Scenario: Character moving at a fixed step rate is followed smoothly

- **GIVEN** the character moves in fixed steps
- **WHEN** the display renders a frame between two steps
- **THEN** the camera's pivot sits between the character's last two steps, so the motion does not stutter

### Requirement: A click locks the pointer and Left Alt shows the cursor

A click on the world SHALL lock the pointer, and Left Alt SHALL release it to show the cursor without opening the menu.

#### Scenario: Click locks the pointer

- **GIVEN** the pointer is free
- **WHEN** the player clicks the world
- **THEN** the pointer is locked and turns the view

#### Scenario: Left Alt shows the cursor without opening the menu

- **GIVEN** the pointer is locked
- **WHEN** the player presses Left Alt
- **THEN** the cursor shows and the menu does not open (`{cache-root}/genshin-wiki/Page_Controls.json` lines 235 and 236 give Left Alt as Show Cursor, and line 369 gives Esc for the Paimon Menu)

#### Scenario: Escape releases the lock and opens the menu

- **GIVEN** the pointer is locked
- **WHEN** the player presses Escape
- **THEN** the lock is released and the Paimon menu opens

#### Scenario: First pointer move after a lock is ignored

- **GIVEN** the pointer has just been locked
- **WHEN** the player makes the first pointer move
- **THEN** that first move does not turn the view

### Requirement: Photo mode holds the character and orbits the view round it

Photo mode SHALL hold the character where it stands and keep the camera orbiting it, and SHALL leave the world clock running as the game's does.

#### Scenario: Entering photo mode holds the character in place

- **GIVEN** the player is in the world
- **WHEN** the player chooses photo mode from the Paimon menu
- **THEN** the character stays where it stands and the view orbits it

#### Scenario: Leaving photo mode returns the view to the follow camera

- **GIVEN** the player is in photo mode
- **WHEN** the player leaves photo mode
- **THEN** the follow camera resumes from where the orbit left the view and the character is where it stood

#### Scenario: World clock keeps running in photo mode

- **GIVEN** the player is in photo mode
- **WHEN** time passes
- **THEN** the world clock keeps running (`{cache-root}/genshin-wiki/Page_Time.json` line 29 pauses time for the Paimon Menu "except for Photo Mode")

## Open

- [ ] **The camera's nearest and furthest distances are the game's** — no source yet: the game's follow-camera distances, not read from a table or a recording; `pnpm -C scripts genshin:assets camera` must print `MIN_CAMERA_ZOOM_RADIUS` and `MAX_RADIUS_MOVING`.
- [ ] **A click locks the pointer, as the game's controls do** — no source yet for the click: the Controls wiki page gives Left Alt as Show Cursor (`{cache-root}/genshin-wiki/Page_Controls.json` lines 235 and 236) but no pointer lock; a recording of a click in play with the cursor gone would settle it.
