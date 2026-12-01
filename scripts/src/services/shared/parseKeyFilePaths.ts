import { SECTION_SPLIT_REGEX } from "#src/services/shared/constants";

const KEY_FILES_HEADING_REGEX = /^Key files\s*$/iu;
const KEY_FILE_ROW_REGEX = /^\| `(?<path>[^`]+)`/gmu;
// A proposal's Key files table: each row opens on a backticked path. The table is read where its `## Key files` heading
// Opens, past the lead, so a row elsewhere on the page is never a file the proposal touches. A page with no such
// Heading has no table at all, which is undefined and not an empty list
export const parseKeyFilePaths = (text: string): string[] | undefined => {
  const [, ...sections] = text.replace(/^---\n[\s\S]*?\n---\n/u, "").split(SECTION_SPLIT_REGEX);
  const keyFilesSection = sections.find((section) => KEY_FILES_HEADING_REGEX.test(section.split("\n")[0] ?? ""));
  return keyFilesSection === undefined
    ? undefined
    : Array.from(keyFilesSection.matchAll(KEY_FILE_ROW_REGEX), ({ groups }) => groups?.path ?? "");
};
