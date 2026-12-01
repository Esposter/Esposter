import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { posix, relative, sep } from "node:path";

// A path as the repository names it, slash-separated on every OS, so a message, a key or a comparison reads the same
// On every machine
export const toRepositoryPath = (path: string): string => relative(REPOSITORY_ROOT, path).replaceAll(sep, posix.sep);
