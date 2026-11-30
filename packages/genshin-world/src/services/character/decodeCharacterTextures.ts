// The textures a model draws: each blob at an index the set names is decoded by the decoder given, and the rest
// Are left undefined
export const decodeCharacterTextures = <Decoded>(
  blobs: readonly (Blob | undefined)[],
  textureIndices: ReadonlySet<number>,
  decode: (blob: Blob) => Promise<Decoded>,
): Promise<(Decoded | undefined)[]> =>
  Promise.all(
    blobs.map((blob, textureIndex) =>
      blob && textureIndices.has(textureIndex) ? decode(blob) : Promise.resolve(undefined),
    ),
  );
