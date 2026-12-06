import { cp, rm } from "node:fs/promises";

// Puts a build into the published folder as the model: its files in place of the last model's, with the licence and
// Notice that go wherever the weights go. Publishing takes the folder as it is, so nothing is moved by hand
export const stageImageStudioModel = async (
  buildDirectory: string,
  noticesDirectory: string,
  modelDirectory: string,
): Promise<void> => {
  await rm(modelDirectory, { force: true, recursive: true });
  await cp(buildDirectory, modelDirectory, { recursive: true });
  await cp(noticesDirectory, modelDirectory, { recursive: true });
};
