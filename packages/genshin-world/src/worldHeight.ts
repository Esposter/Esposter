/* oxlint-disable oxc/no-barrel-file -- runtime: subpath is a barrel by design: the one entry a Node script imports the
   world's ground through */
// The `worldHeight` subpath: the world's one ground and the floors built over it, for a Node script that needs their
// Height. Its terrain generators and its buildings' geometry use three's math, so this entry loads three.js, which
// `definitions` must not reach
export * from "#src/services/map/computeJumpHeight";
export * from "#src/services/world/createBuildingParts";
export * from "#src/services/world/createWorldHeight";
export * from "#src/services/world/toCastingLoftGeometries";
export * from "#src/services/world/toPlacedLoftGeometries";
