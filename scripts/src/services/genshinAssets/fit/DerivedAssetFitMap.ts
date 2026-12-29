import type { DerivedAssetFit } from "#src/models/genshinAssets/fit/DerivedAssetFit";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { createCharacterFit } from "#src/services/genshinAssets/fit/createCharacterFit";
import { createCharacterMotionEntry } from "#src/services/genshinAssets/fit/createCharacterMotionEntry";
import { createInterfaceRectsEntry } from "#src/services/genshinAssets/fit/createInterfaceRectsEntry";
import { createRegionFit } from "#src/services/genshinAssets/fit/createRegionFit";
import { createRegionGroundCutsFit } from "#src/services/genshinAssets/fit/createRegionGroundCutsFit";
import { createRegionGroundPaintFit } from "#src/services/genshinAssets/fit/createRegionGroundPaintFit";
import { createRegionHalosFit } from "#src/services/genshinAssets/fit/createRegionHalosFit";
import { createRegionLampsFit } from "#src/services/genshinAssets/fit/createRegionLampsFit";
import { createRegionLoftsFit } from "#src/services/genshinAssets/fit/createRegionLoftsFit";
import { createRegionPlantsFit } from "#src/services/genshinAssets/fit/createRegionPlantsFit";
import { createRegionRocksFit } from "#src/services/genshinAssets/fit/createRegionRocksFit";
import { createRegionRuinsFit } from "#src/services/genshinAssets/fit/createRegionRuinsFit";
import { createSoundEffectEntry } from "#src/services/genshinAssets/fit/createSoundEffectEntry";
import { fitLoginScene } from "#src/services/genshinAssets/fit/fitLoginScene";
import { fitProps } from "#src/services/genshinAssets/fit/fitProps";
import { fitRegionWaters } from "#src/services/genshinAssets/fit/fitRegionWaters";
import { fitRiverCourses } from "#src/services/genshinAssets/fit/fitRiverCourses";
import { fitWaterfallSheets } from "#src/services/genshinAssets/fit/fitWaterfallSheets";
import { fitWeaponShapes } from "#src/services/genshinAssets/fit/fitWeaponShapes";
import { fitWindriseScene } from "#src/services/genshinAssets/fit/fitWindriseScene";
import { runFits } from "#src/services/genshinAssets/fit/runFits";
import { fitLandmarkModels } from "#src/services/genshinAssets/landmarks/fitLandmarkModels";

// A region's plants and rocks, the two records every region with rocks fits beside each other
const createRegionPlantsRocksFits = (region: DerivedAssetComponent) => ({
  plants: createRegionPlantsFit(region),
  rocks: createRegionRocksFit(region),
});
// A playable character's motion, fitted as its one entry
const createMotionFit =
  (character: DerivedAssetComponent): DerivedAssetFit =>
  (only, options) =>
    runFits([createCharacterMotionEntry(character)], only, options);
// Each component's fit, which reads its exports and returns the parameters of ours they fit as records under their
// Keys: every fit of the component's, or only those named. A component with no fit yet has no entry
export const DerivedAssetFitMap: Partial<Record<DerivedAssetComponent, DerivedAssetFit>> = {
  [DerivedAssetComponent.Character]: createCharacterFit,
  [DerivedAssetComponent.Fontaine]: createRegionFit(
    DerivedAssetComponent.Fontaine,
    createRegionPlantsRocksFits(DerivedAssetComponent.Fontaine),
  ),
  [DerivedAssetComponent.Hud]: (only, options) =>
    runFits(
      [createInterfaceRectsEntry(DerivedAssetComponent.Hud), createSoundEffectEntry(DerivedAssetComponent.Hud)],
      only,
      options,
    ),
  [DerivedAssetComponent.Inazuma]: createRegionFit(DerivedAssetComponent.Inazuma, {
    ...createRegionPlantsRocksFits(DerivedAssetComponent.Inazuma),
    waterfalls: (fitOptions) => fitWaterfallSheets(DerivedAssetComponent.Inazuma, fitOptions),
  }),
  [DerivedAssetComponent.Landmarks]: () => fitLandmarkModels(),
  // Its rocks are not fitted yet: its karst and stone forests are built by the Liyue change, and the rest wait on that
  // Split
  [DerivedAssetComponent.Liyue]: createRegionFit(DerivedAssetComponent.Liyue, {
    plants: createRegionPlantsFit(DerivedAssetComponent.Liyue),
    rivers: (fitOptions) => fitRiverCourses(DerivedAssetComponent.Liyue, fitOptions),
    waterfalls: (fitOptions) => fitWaterfallSheets(DerivedAssetComponent.Liyue, fitOptions),
  }),
  [DerivedAssetComponent.Login]: fitLoginScene,
  [DerivedAssetComponent.Mondstadt]: createRegionFit(DerivedAssetComponent.Mondstadt, {
    ...createRegionPlantsRocksFits(DerivedAssetComponent.Mondstadt),
    waterfalls: (fitOptions) => fitWaterfallSheets(DerivedAssetComponent.Mondstadt, fitOptions),
  }),
  [DerivedAssetComponent.Natlan]: createRegionFit(DerivedAssetComponent.Natlan, {
    ...createRegionPlantsRocksFits(DerivedAssetComponent.Natlan),
    waterfalls: (fitOptions) => fitWaterfallSheets(DerivedAssetComponent.Natlan, fitOptions),
  }),
  [DerivedAssetComponent.NodKrai]: createRegionFit(
    DerivedAssetComponent.NodKrai,
    createRegionPlantsRocksFits(DerivedAssetComponent.NodKrai),
  ),
  [DerivedAssetComponent.PlayerGirl]: createMotionFit(DerivedAssetComponent.PlayerGirl),
  [DerivedAssetComponent.Props]: fitProps,
  [DerivedAssetComponent.Snezhnaya]: createRegionFit(DerivedAssetComponent.Snezhnaya, {
    "ground-paint": createRegionGroundPaintFit(DerivedAssetComponent.Snezhnaya),
    lofts: createRegionLoftsFit(DerivedAssetComponent.Snezhnaya),
    // After the lofts, whose glow colours the one and whose floors the other lowers the ground beneath
    halos: createRegionHalosFit(DerivedAssetComponent.Snezhnaya),
    "ground-cuts": createRegionGroundCutsFit(DerivedAssetComponent.Snezhnaya),
    lamps: createRegionLampsFit(DerivedAssetComponent.Snezhnaya),
    plants: createRegionPlantsFit(DerivedAssetComponent.Snezhnaya),
    waters: (fitOptions) => fitRegionWaters(DerivedAssetComponent.Snezhnaya, fitOptions),
  }),
  [DerivedAssetComponent.Sumeru]: createRegionFit(DerivedAssetComponent.Sumeru, {
    ...createRegionPlantsRocksFits(DerivedAssetComponent.Sumeru),
    ruins: createRegionRuinsFit(DerivedAssetComponent.Sumeru),
    waterfalls: (fitOptions) => fitWaterfallSheets(DerivedAssetComponent.Sumeru, fitOptions),
  }),
  // The Traveler's motion: her locomotion clips, each sampled over its own span at the fewest knots the tolerance
  // Allows
  [DerivedAssetComponent.Traveler]: createMotionFit(DerivedAssetComponent.Traveler),
  [DerivedAssetComponent.Weapons]: fitWeaponShapes,
  [DerivedAssetComponent.Windrise]: fitWindriseScene,
};
