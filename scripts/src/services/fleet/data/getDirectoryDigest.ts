import type { ChildDigest } from "#src/models/fleet/data/ChildDigest";
import type { FileEntry } from "#src/models/fleet/data/FileEntry";

import { byName } from "#src/services/fleet/data/byName";
import { createHash } from "node:crypto";

// A directory's digest: a hash of the names and digests of its direct files and child directories,
// Each sorted by name so the order a filesystem lists them in never changes the digest
export const getDirectoryDigest = (files: FileEntry[], children: ChildDigest[]): string => {
  const hash = createHash("sha256");
  for (const file of files.toSorted(byName)) hash.update(JSON.stringify(["file", file.name, file.sha256]));
  for (const child of children.toSorted(byName)) hash.update(JSON.stringify(["directory", child.name, child.digest]));
  return hash.digest("hex");
};
