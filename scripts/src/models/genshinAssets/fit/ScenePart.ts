import type { SceneLayout } from "genshin-engine";

// A place a scene stands a mesh, with the name of the part it draws there: the mesh in one set of materials
export type ScenePart = { part: string } & SceneLayout["placements"][number];
