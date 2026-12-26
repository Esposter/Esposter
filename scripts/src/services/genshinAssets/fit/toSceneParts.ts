import type { ScenePart } from "#src/models/genshinAssets/fit/ScenePart";
import type { SceneLayout } from "genshin-engine";

// Each place with the part it draws: a mesh in the first set of materials it is met in goes by its own name, and in any
// Other set, as one plinth stands in each nation's stone, by its name and the set's number
export const toSceneParts = (placements: SceneLayout["placements"]): ScenePart[] => {
  const meshMaterialSetsMap = new Map<string, string[]>();
  return placements.map((placement) => {
    const { materials, mesh } = placement;
    const materialSets = meshMaterialSetsMap.get(mesh) ?? [];
    meshMaterialSetsMap.set(mesh, materialSets);
    const materialSet = JSON.stringify(materials);
    if (!materialSets.includes(materialSet)) materialSets.push(materialSet);
    const index = materialSets.indexOf(materialSet);
    return { ...placement, part: index === 0 ? mesh : `${mesh}#${index + 1}` };
  });
};
