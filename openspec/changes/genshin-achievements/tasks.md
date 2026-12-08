## 1. Exploring triggers

- [x] 1.1 Add each exploring trigger type to the watched set as its page's rule gains a caller in the world. Verify: a test named after the scenario 'an exploring trigger advances each achievement that counts it by one', seen failing first.
- [x] 1.2 Keep an unwatched trigger type's achievements at zero. Verify: a test named after the scenario 'an unwatched trigger leaves its achievements at zero', seen failing first.

## 2. Quest triggers

- [x] 2.1 Count a quest trigger by its named sub-quest and a parent-quest trigger by its main quest. Verify: tests named after the scenarios 'a parent-quest trigger counts when its main quest finishes' and 'an OR trigger counts each named quest once', seen failing first.

## 3. Server-fired achievements

- [ ] 3.1 Write each server-fired achievement's check when the page building its subject lands. Verify: tests named after the scenarios 'a server-fired achievement advances when its own doing happens' and 'a server-fired achievement does not advance on another doing', seen failing first. Partly built: the obtain rows (6) count the bag's gains through `computeBagObtainEvents`, the forge row (1) counts each forged weapon at its rarity, and the Mondstadt statue-level row (80032) counts its statue level. Every nation's statue-level row names its city, and a test over the joined city table proves each region's level reaches the city its row watches. A nation's row still counts nothing until its statue is a landmark in the region data (`RegionIdStatueLandmarkIdMap` names Mondstadt only) and its level table is published (the lock holds Mondstadt and Liyue); the rest stay in the change's x-waiting.

## 4. Namecard grant

- [x] 4.1 Add a finished category's namecard to the profile's held namecards, read from progress. Verify: tests named after the scenarios 'a finished category adds its namecard to the profile' and 'an unfinished category adds no namecard', seen failing first.
