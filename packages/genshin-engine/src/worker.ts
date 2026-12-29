/* oxlint-disable oxc/no-barrel-file -- runtime: subpath is a barrel by design: the one entry a worker imports the
   engine through */
// The `worker` subpath: the generators a worker runs, over the ground's tiles or a region's lofts, pure functions over
// Typed arrays and Three's math, so a worker loads none of the renderer, its nodes or its passes that the package's
// Own entry reaches
export * from "#src/kits/architecture/computeLoftSurface";
export * from "#src/models/terrain/GroundLayer";
export * from "#src/random/createSeededRandom";
export * from "#src/services/shared/takeOne";
export * from "#src/terrain/checkIsGroundPainted";
export * from "#src/terrain/computeTerrainTile";
export * from "#src/terrain/createGroundCutsDepth";
export * from "#src/terrain/createGroundCutsGrid";
export * from "#src/terrain/createGroundLayerWeights";
export * from "#src/terrain/createGroundPaintColor";
export * from "#src/terrain/createTerrainShapeHeight";
export * from "#src/terrain/fileByCell";
export * from "#src/terrain/getTerrainTileColumn";
export * from "#src/terrain/getTerrainTileLevel";
export * from "#src/terrain/getTerrainTileRow";
export * from "#src/vegetation/computeScatterPoints";
export * from "#src/world/computeOutlineSignedDistance";
