## 1. Data

- [x] 1.1 Read each offering's levels, thresholds and rewards from its level table or the wiki's page, into the published data. Verify: tests named after the scenarios 'Offering the items for a level raises the offering' and 'Offering fewer items than the next threshold reaches no level, and grants no reward', written first and seen failing.
- [x] 1.2 Publish each region's offering points beside the Frostbearing Tree's places, from the official map's points. Verify: a test named 'an offering's label is placed at its map point' in `placeMapPoints.test.ts`.
- [x] 1.3 Stand each offering at its published point in the world, and offer to it from there. Verify: a test named after the scenario 'An offering appears at its map point', written first and seen failing.

## 2. Items

- [ ] 2.1 [waits: genshin-spawned-places task 1.2] Place each offering's items at its spawned places, once the spawned places change exists. Verify: a test named after the scenario 'An item for an offering is found exploring its place'. Blocked: the spawned places change's fitted places do not reach the world yet (its task 1.2 is open, and nothing reads them), so there is no place for an offering's item to stand at, and no test or code places one. The items need definitions too: `buildItems` now reads every offering's levels, fixed or pooled, so their items reach the materials. Its dry run still refuses the publish: 223303, 223304 and 223305, the rewards of Snezhnaya Offerings 01 to 03 at level 5, have no material type (`MATERIAL_NONE`), which the world holds no tab for, so the publish names them and waits on a decision of which bag tab (or none, as talent materials are held) they take. Nothing is published until that decision is recorded.

## 3. Rule check

- [x] 3.1 Check the wiki's Offering System wording against the rule and the published offerings, as the design's sources note still owes. Verify: the offerings listed on the wiki page match the published list one for one.
