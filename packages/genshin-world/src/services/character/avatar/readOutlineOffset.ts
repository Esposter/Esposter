// An outline's offset along the view ray, "_MaxOutlineZOffset" times 0.01, with the block-B flag the vertex's blue is
// Read through (Exact on the form: the flag below a half takes the blue less a half, and the flag at one or above takes
// One)
export const readOutlineOffset = (
  nameFloatMap: ReadonlyMap<string, number>,
): { blockBChannel: number; size: number } | undefined => {
  const size = nameFloatMap.get("_MaxOutlineZOffset");
  return size === undefined
    ? undefined
    : { blockBChannel: nameFloatMap.get("_OutlineOffsetBlockBChannel") ?? 0, size: size * 0.01 };
};
