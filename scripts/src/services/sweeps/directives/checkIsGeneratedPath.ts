import { GENERATED_PATH_SEGMENT } from "#src/services/sweeps/directives/constants";

// A file under a `generated` folder is written by a script, so its findings are reported apart from hand-written ones
export const checkIsGeneratedPath = (filename: string): boolean =>
  filename.replaceAll("\\", "/").includes(GENERATED_PATH_SEGMENT);
