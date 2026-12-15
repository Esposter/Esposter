import { getBaseDirectory } from "#src/services/dataRoot/getBaseDirectory";
import { homedir } from "node:os";
import { join } from "node:path";

// The folder each root keeps this workspace's files in, named for what it holds rather than for the product, so the
// Paths outlive a rename and read the same in every checkout
const NAMESPACE = "workspace-data";
// What a machine keeps and cannot fetch again. A path under it is written relative to it
export const DATA_ROOT: string = join(getBaseDirectory("XDG_DATA_HOME", ".local", "share"), NAMESPACE);
// The folder under the data root that holds the game parity tooling's data: its extracted exports, captures and
// Reference scratch. Every checkout's defaults derive from it, and the app's scene exports read it too
export const PARITY_FOLDER_NAME = "genshin-parity";
// What a machine can fetch again, shared by every checkout on it: a cache under a checkout's `node_modules` is empty in
// Every new worktree and every ephemeral run, so it is fetched again each time; each consumer derives its own folder
export const CACHE_ROOT: string = join(getBaseDirectory("XDG_CACHE_HOME", ".cache"), NAMESPACE);
// Every temporary file and folder this workspace makes, in one place so a stray one is found and cleared by deleting
// This folder alone, and the operating system's own temp folder is left to other programs. It sits in the cache root,
// Since whatever is in it can be made again
export const TEMP_ROOT: string = join(CACHE_ROOT, "tmp");
// What describes the machine itself rather than any content it holds
export const STATE_ROOT: string = join(getBaseDirectory("XDG_STATE_HOME", ".local", "state"), NAMESPACE);
// The Windows AnimeStudio CLI's folder, unpacked under Downloads until genshin-pipeline-provenance removes that default
export const WINDOWS_ANIMESTUDIO_DIRECTORY: string = join(homedir(), "Downloads", "AnimeStudio");
