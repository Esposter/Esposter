import { rm } from "node:fs/promises";

// Once a build is selected, the fp32 exports and the rejected builds are tens of gigabytes nothing reads again. Each
// Goes with its finished marker, so a later run makes it over rather than skipping a step whose output is gone
export const removeConversionLeftovers = async (
  workDirectory: string,
  buildDirectories: readonly string[],
  selectedDirectory: string,
): Promise<void> => {
  const outputs = [workDirectory, ...buildDirectories.filter((directory) => directory !== selectedDirectory)];
  await Promise.all(
    outputs
      .flatMap((output) => [output, `${output}.complete`])
      .map((path) => rm(path, { force: true, recursive: true })),
  );
};
