import { checkIsGeneratedPath } from "#src/services/sweeps/directives/checkIsGeneratedPath";

// The findings at the given paths, split into those under a generated folder and the hand-written rest
export const countFindingSplit = (filenames: string[]) => {
  const generated = filenames.filter((filename) => checkIsGeneratedPath(filename)).length;
  return { generated, handWritten: filenames.length - generated };
};
