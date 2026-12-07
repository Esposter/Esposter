/* oxlint-disable oxc/no-barrel-file -- runtime: subpath is a barrel by design: the one entry a Node script imports the
   world's ground through */
// The `worldHeight` subpath: the world's one ground, for a Node script that needs its height. Its terrain generators
// Use three's math, so this entry loads three.js, which `definitions` must not reach
export * from "#src/services/world/createWorldHeight";
