import { COMPONENT_MODE_SUFFIX_REGEX, WORD_BOUNDARY_REGEX } from "#src/services/constants";
import { toPascalCase } from "#src/services/toPascalCase";

// The name Nuxt registers a component under, from its path below `components`, by Nuxt's own rule: each folder and the
// File name split into words, a `.client` or `.server` suffix dropped, an index file named by its folder, and the
// Leading folder words the file name starts with dropped. So `Login/Screen.vue` and `Login/LoginScreen.vue` are both
// `LoginScreen`, and `Resource/Sheet/FindReplace/ReplaceButton.vue` is `ResourceSheetFindReplaceButton`
export const getComponentName = (componentPath: string): string => {
  const segments = componentPath
    .replaceAll("\\", "/")
    .replace(/\.vue$/u, "")
    .split("/");
  const fileName = (segments.pop() ?? "").replace(COMPONENT_MODE_SUFFIX_REGEX, "");
  const folderWords = segments.flatMap((segment) => segment.split(WORD_BOUNDARY_REGEX).filter(Boolean));
  const fileWords = fileName.toLowerCase() === "index" ? [] : fileName.split(WORD_BOUNDARY_REGEX).filter(Boolean);
  const fileContent = fileWords.join("/").toLowerCase();
  // The folder words are cut at the earliest point the file name repeats them: the run from there to the end of the
  // Folders is the file name, or starts with it, or a folder word is the file name and repeats in the folder above it
  const droppedIndex = folderWords.findIndex((folderWord, index) => {
    const suffixContent = folderWords.slice(index).join("/").toLowerCase();
    return (
      fileContent === suffixContent ||
      fileContent.startsWith(`${suffixContent}/`) ||
      (folderWord.toLowerCase() === fileContent && folderWords[index + 1] === folderWord)
    );
  });
  const keptFolderWords = droppedIndex === -1 ? folderWords : folderWords.slice(0, droppedIndex);
  return [...keptFolderWords, ...fileWords].map((word) => toPascalCase(word)).join("");
};
