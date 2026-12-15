import { relative, sep } from "node:path";

// A file's key under its folder, with `/` between segments whatever the platform's separator
export const toKey = (directory: string, path: string): string => relative(directory, path).split(sep).join("/");
