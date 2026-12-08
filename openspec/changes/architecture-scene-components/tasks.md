## 0. Probes

- [x] 0.1 Probe the renderless pattern on the 3.5 line in a throwaway project: a parent group, a piece under `v-if`, a keyed `v-for` that reorders, a hot module reload and a scope teardown. Verify: the observed behaviour is recorded in the design's Phase 0 section and matches the scenarios 'a scene piece detaches its object when its v-if turns false' and 'a keyed reorder keeps every scene piece's object', and nothing from the probe is committed.
- [x] 0.2 Probe the same piece compiled as Vapor on the 3.6 release candidate in a throwaway project. Verify: the attach and detach result matches 'a scene piece attaches its object to the parent it is nested in' under Vapor, recorded in the design, and nothing from the probe is committed.
- [x] 0.3 Build the TresJS feature table and the list of consumers outside `genshin-world`, and apply the gate. Verify: the table is recorded in the design, each feature beyond renderer, loop, sizing, camera and attach carries its in-or-out reason, and phase 1 starts only after that record is written.

## 1. Cleanup that pays alone

- [ ] 1.1 Drive the login door and the camera in the render loop instead of through refs and computeds. Write first the test 'a per-frame door move updates no template' in the login scene's suite, using a render counter, and see it fail against the refs. Verify: it passes after the change, the scene's browser test passes, and the login parity captures are unchanged.
- [ ] 1.2 Replace the hand-written dispose calls and `useDisposedMesh` with one ownership-and-disposal composable. Write first the tests 'a scene piece disposes the resources it created when it unmounts' and 'a scene piece never disposes a resource handed to it', and see them fail. Verify: both pass after the change, and the touched suites and the parity captures of the touched scenes are unchanged.
- [ ] 1.3 Split `World/Session` into a canvas component, a session composable and the screens, with the canvas and the screens owning no state the composable does not return. Verify: the Session suites and the parity captures of the world are unchanged, and no screen's behaviour changes.

## 2. Headless package pilot

- [ ] 2.1 Create `vue-threejs-headless` with `pnpm ai:package:new` and write its attach-and-dispose composable over provide and inject. Write first the tests 'a scene piece attaches its object to the parent it is nested in', 'a scene piece detaches its object when its v-if turns false', 'a keyed reorder keeps every scene piece's object' and 'a scene piece mounted with no parent object throws', and see them fail. Verify: all four pass, and 'the engine's published dependencies name no Vue or TresJS package' holds for `packages/genshin-engine/package.json`.
- [ ] 2.2 Pilot one small scene on the package and apply the gate. Verify: 'a piloted scene's parity captures are unchanged', 'a piloted scene's frame time is not worse' and 'a piloted scene's bundle is not larger' each hold on the measurement, and 'a pilot that misses a gate stops the conversion' is the path taken when one does not, with its cause recorded in the design.

## 3. Convert the rest, then remove TresJS

- [ ] 3.1 Convert the remaining scenes to scene pieces, the apps/web Visual/Gem scene included. Verify: 'a piloted scene's parity captures are unchanged' holds for every converted scene, and the Visual/Gem render is unchanged in the driven-browser check.
- [ ] 3.2 Absorb TresJS under the dependency absorption flow, with its upstream audit and its residue sweep. Verify: the audit gives every TresJS issue an evidenced verdict in the package's spec, and 'no file imports the TresJS packages once the last scene converts' holds on the repository.
- [ ] 3.3 Remove `tresjs-nuxt` from the repository and deprecate it on npm by the owner's hand. Verify: 'the published tresjs-nuxt package is deprecated, never unpublished' holds, and the catalog, the module list and the element list no longer name a TresJS package.
