## 1. The storm and the islands

- [x] 1.1 Add one boolean to the Time screen's weather control that restores every Inazuma storm together, passed to the storm's lift, with the storm lifted by default. Verify: a test named after the scenario "Inazuma's storm is lifted by default", written first and seen failing, and a test named after "The storm returns when restored from the weather control".
- [ ] 1.2 Build the island palettes in the build order: Ritou and Narukami Island, then Kannazuka and Yashiori Island, then Watatsumi Island, then Seirai and Tsurumi. Verify: tests named after the scenarios "Watatsumi Island shows its sea-tinted sky and coral" and "Yashiori Island shows the serpent's ribs", written first and seen failing.

## 2. The landmarks and the torii

- [ ] 2.1 Generate the torii gates through the capital's Shape pass, placing the game's 32 in Inazuma City's buildings. Verify: a test named after the scenario "The capital shows the game's torii gates", written first and seen failing.
- [ ] 2.2 Match the Grand Narukami Shrine pose by pose once the landmark closure names its meshes. Verify: a test named after the scenario "The shrine stands as the game's landmark does", written first and seen failing, and the shrine's row in `scripts/src/services/genshinParity/passes/snapshots/inazuma.snapshot.md` within its gate.

## 3. Enkanomiya

- [ ] 3.1 Add Enkanomiya as a layer entered at its gate beneath Watatsumi Island, lit by its artificial sun. Verify: a test named after the scenario "Passing the gate changes the light to the artificial sun", written first and seen failing.
- [ ] 3.2 Generate Enkanomiya's white stone ruins once its reference from the plaza and its exports are held. Verify: a test named after the scenario "A ruin in Enkanomiya is drawn from the ruin kit", written first and seen failing.
