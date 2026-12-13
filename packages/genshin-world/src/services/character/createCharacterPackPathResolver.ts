import { getCharacterPackFilePath } from "#src/services/character/getCharacterPackFilePath";

// MMD reads names case-insensitively. Keep the release's exact spelling for the hosted file and its cache key.
const getMatchKey = (path: string): string => path.normalize("NFC").toLowerCase();

// One index for every path the selected model reads beside it. A path leaving that folder cannot match a sibling.
export const createCharacterPackPathResolver = (
  filePaths: readonly string[],
  modelPath: string,
): ((path: string) => string | undefined) => {
  const folder = modelPath.slice(0, modelPath.lastIndexOf("/") + 1);
  const paths = new Map<string, string>();
  for (const file of filePaths) if (file.startsWith(folder)) paths.set(getMatchKey(file.slice(folder.length)), file);

  return (path) => {
    const relative = getCharacterPackFilePath(path);
    return relative.split("/").includes("..") ? undefined : paths.get(getMatchKey(relative));
  };
};
