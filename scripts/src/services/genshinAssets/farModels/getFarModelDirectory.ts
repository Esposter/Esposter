import { join } from "node:path";

// Where a region's far models go in its world's exports: their meshes, and the layout of the blocks holding them
export const getFarModelDirectory = (worldDirectory: string): { layout: string; models: string } => ({
  layout: join(worldDirectory, "farModelsLayout"),
  models: join(worldDirectory, "farModels"),
});
