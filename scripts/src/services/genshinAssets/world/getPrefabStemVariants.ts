// The suffixes a prefab's name and its meshes' differ by: a level of detail, a collision mesh, a copy that hides what
// Is behind it, and the prefab's own `_Vo` and `_Group`
const SUFFIX_REGEX = /(?:_(?:Col|Group|Lod\d+|Ocl|Vo))+$/u;
// The words the parts of a prefab add to its name: a tree's bark, leaves and snow, and the copies that cast its shadow
// Or fade it out. A tree's part can stand before its number, so they are dropped wherever they are
const PART_WORD_REGEX = /_(?:Bark|Brak|Dither|EffectMesh|Leaf|ShadowMesh|Snow)(?=_|$)/gu;
const PREFAB_SUFFIXES: readonly string[] = ["", "_Group", "_Lod0", "_Vo"];
// The names a prefab may carry where its meshes and materials name it: the name itself, and the name ending as a
// Prefab's does, with the words of its parts and without them, since a prefab's own name can hold one, as snow's does
export const getPrefabStemVariants = (name: string): Set<string> => {
  const stem = name.replace(SUFFIX_REGEX, "");
  const prefabStem = stem.replaceAll(PART_WORD_REGEX, "").replace(SUFFIX_REGEX, "");
  return new Set([name, ...[stem, prefabStem].flatMap((base) => PREFAB_SUFFIXES.map((suffix) => `${base}${suffix}`))]);
};
