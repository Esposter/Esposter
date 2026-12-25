## 1. Geography viewpoints

- [ ] 1.1 Place each viewpoint at the point its scene group record gives, and offer none the record leaves unplaced. Partly built: `getViewpointPlaces` places each viewpoint at the gadget point `sceneGroups/scene3` gives, and `openViewpointArchiveEntry` opens the entry when the viewpoint is viewed at its place. Still owed: the picture of each place, which waits on the viewpoint pictures page, an open roadmap item. Verify: a test named after the scenario 'a reached viewpoint opens its entry when viewed', and a test named after the scenario 'a viewpoint is placed at the point its scene group record gives', seen failing first.
- [x] 1.2 Offer a viewpoint for viewing only where its place is known. `computeOfferedViewpoints` keeps the viewpoints whose codex ids the scene group record places, and `computeViewpointInteractables` puts each offered viewpoint's prompt on the ground beneath its place, which the session views. Verify: a test named after the scenario 'a viewpoint with no known place is not offered', seen failing first.

## 2. Living Beings

- [x] 2.1 Count each enemy defeat toward its Living Beings entry and open the entry on the first. Verify: tests named after the scenarios 'the first defeat opens an enemy's entry with a count of one' and 'a later defeat raises an enemy's count', seen failing first.

## 3. Tutorials

- [x] 3.1 Open a tutorial's entry when its tip is first shown, once a tip is shown by the world. Verify: a test named after the scenario 'a tutorial's entry opens when its tip is first shown', and a test named after the scenario 'a tutorial's entry stays as it was when its tip is shown again', seen failing first.

## 4. Progress

- [x] 4.1 Keep opened entries and defeat counts with the player's progress. Verify: a test named after the scenario 'opened entries and counts survive a reload', seen failing first.

## 5. Artifact sets

- [x] 5.1 Call `openArchiveArtifactSets` from the Archive's composable with the artifacts the bag holds, once the first artifact drop reaches the bag. Verify: tests named after the scenarios 'Holding every piece opens the set', 'A set without an entry opens nothing' and 'An opened set stays open', seen failing first.

## 6. Weapon mirror floor

- [ ] 6.1 Decide where the mirrored weapon's floor puts its image, then make `packages/genshin-world/src/components/Weapon/Scene/Index.vue` draw it there. The inner counter-translation sits inside the outer group's y-flip, so it is mirrored too: the reflection lands at 2·floorHeight − y, one full floor drop below the approved f − y for any nonzero `mirrorDropShare` (a weapon point at y = 0 lands at about −0.89 instead of about −0.44 at a share of 0.25, the floor being about −0.44 there, since the view height is about 1.77). Commit 71904322b2 claims "pixel for pixel the approved image", which only holds for f − y, the state before it. Either drop the inner group to return to f − y, or keep 2·floorHeight − y and re-approve the image. Verify: the weapon screen at a non-zero `mirrorDropShare` drawn against the approved image, seen before and after, with the chosen image recorded here.
