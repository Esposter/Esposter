import { readdirSync } from "node:fs";
import { join } from "node:path";

// Every link beneath a folder. A link is listed and never entered, so nothing reached through one is read
export const readLinkPaths = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isSymbolicLink()) return [path];
    return entry.isDirectory() ? readLinkPaths(path) : [];
  });
