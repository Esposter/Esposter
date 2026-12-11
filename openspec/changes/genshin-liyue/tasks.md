## 1. The karst and stone-forest generators

- [ ] 1.1 Generate the karst and stone-forest rock meshes, fitted to their exports once those exports are held and the passes reach shape. Verify: a test named after the scenario "Jueyun Karst rises as pillars within its outline", written first and seen failing.
- [ ] 1.2 Add the sea of clouds below the summits around Jueyun Karst and the high peaks. Verify: a test named after the scenario "Jueyun Karst shows a sea of clouds below its summits", written first and seen failing.

## 2. The regions in build order

- [ ] 2.1 Build Bishui Plain from Stone Gate to Wangshu Inn, the way the game enters Liyue. Verify: a test whose scenario is "A region's layout matches its game's terrain" of the `genshin-program` change, run for Bishui Plain, with its Layout rows in `scripts/src/services/genshinParity/passes/snapshots/liyue.snapshot.md` within their gates.
- [ ] 2.2 Build Liyue Harbor, matched landmark by landmark. Verify: tests named after the scenarios "Liyue Harbor's streets climb its cliff in tiers" and "Liyue Harbor's landmarks match the game's reference", written first and seen failing.
- [ ] 2.3 Build Minlin with Jueyun Karst, then Qingce Village. Verify: tests named after the scenarios "Minlin stands among Jueyun Karst's pillars" and "Qingce Village's paddies hold still water around a great tree", written first and seen failing.
- [ ] 2.4 Build Lisha, Dihua Marsh and Qiongji Estuary, including Guyun Stone Forest, then The Chasm, surface and underground. Verify: tests named after the scenarios "The Chasm's underground mines are a separate layer" and "Dihua Marsh shows reed beds and shallow water".
- [ ] 2.5 Build Chenyu Vale, then the rest of the catalogue's areas in order. Verify: a test named after the scenario "Chenyu Vale shows its tea slopes and mist", written first and seen failing.

## 3. The passes before shape

- [ ] 3.1 Hold the Layout until the camera its harbour landmarks solve is available, then the Camera. Verify: `scripts/src/services/genshinParity/passes/snapshots/liyue.snapshot.md` holds its Layout rows, each marked held, and then its Camera rows, in the order of `PARITY_PASS_ORDER`.
