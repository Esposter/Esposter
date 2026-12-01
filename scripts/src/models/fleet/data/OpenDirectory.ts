import type { ChildDigest } from "#src/models/fleet/data/ChildDigest";
import type { FileEntry } from "#src/models/fleet/data/FileEntry";

// A directory the walk has read: its child digests gather as its subdirectories finish, and its unread ones wait by
// Name
export interface OpenDirectory {
  children: ChildDigest[];
  directory: string;
  files: FileEntry[];
  name: string;
  unread: string[];
}
