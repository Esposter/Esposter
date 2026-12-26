# Tasks

## 1. One set of regions

- [x] 1.1 Hold all eight regions in `RegionId`, parse the catalogue by it, and key every table with a row for each region by it, a region with nothing saying so in its row. Verify: no test of its own, since a missing row fails the typecheck.
- [x] 1.2 Read a landmark's region, kind and scene point from its id with one reader, and remove the three statue tables. Verify: a test named after the scenario 'A statue's region and point are read from its id', written first and seen failing.
- [x] 1.3 Give Windrise's statue the id every other statue has, and carry a save that holds the old one. Verify: the backfill over the stored saves of both environments reports nothing left to change.
- [x] 1.4 Write every region's waypoints and statues with the one writer, and remove its two lists of regions. Verify: a test named after the scenarios 'Every region has a place to travel to' and 'A region whose map fit is over its bar has no waypoints'.
- [x] 1.5 Read each region's Oculi as it comes within reach, in place of Mondstadt's alone. Verify: a test named after the scenario 'An Oculus found counts for the region it stands in'.

## 2. The map

- [x] 2.1 Stand the marks upright and draw the map to every edge of the screen. Verify: tests named after the scenarios 'A mark stands upright on the turned map' and 'The map reaches every edge of the screen', seen failing first.
- [x] 2.2 Draw the areas not yet lit, and the locked landmarks of the lit ones, which name themselves and offer no Teleport. Verify: tests named after the scenarios 'A new player's map shows where the statues stand' and 'A locked waypoint names itself and offers no Teleport'.
- [x] 2.3 Publish a small picture of each region's ground and draw it under the lit areas. Verify: a test named after the scenario 'The land is drawn under a lit area', and `pnpm -C scripts genshin:data verify`.
- [x] 2.4 Make the domains switch show domains alone. Verify: a test named after the scenario 'Domains only hides the other marks'.
- [x] 2.5 Offer the regions to move the map to. Verify: a test named after the scenario 'Choosing a region moves the map to it'.
- [x] 2.6 Offer each landmark where several stand under one press. Verify: a test named after the scenario 'Landmarks that stand together are each offered'.
- [x] 2.7 Turn the minimap's drawing into the same frame as the map's. Verify: a test named after the scenario 'The minimap and the map agree which way is north'.
- [x] 2.8 Draw each kind's own mark, and the player as the game's arrow, held at the edge when out of view. Verify: tests named after the scenarios 'A player out of view is pointed to from the edge', 'Map shows the player's place', 'Blank area' and 'New player opens the map'.

## 3. The jump

- [x] 3.1 Land a jump at its arrival's own height where something is built there. Verify: a test named after the scenario 'A jump into a city lands on its street'.
- [x] 3.2 Keep the pins a player places on the map. Verify: a test named after the scenario 'A pin is kept with the player's progress'.
- [x] 3.3 Stand each waypoint, statue and domain entrance at its own place, on a floor the world has, and land a jump beside it. Verify: a test named after the scenario 'A waypoint stands on the ground where nothing is built'.
