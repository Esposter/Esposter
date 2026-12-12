import { NODE_MODULES_FOLDER } from "#src/services/shared/constants";

// The scripts package every worktree's `ai:` commands run from.
// So the packages it depends on are built whatever packages are named.
export const SCRIPTS_PACKAGE_NAME = "@esposter/scripts";
// The specifier prefix of a dependency on another workspace package, whose `dist` the dependent loads once it is built
export const WORKSPACE_PROTOCOL = "workspace:";
// One full install, lifecycle scripts included.
// It settles the state a frozen install would leave looking outdated.
// So no later `pnpm` or `vp run` installs again inside a task, and the task cache records only what the task wrote.
// The app's `nuxt prepare` postinstall generates the worktree's own `.nuxt` tree.
export const INSTALL_ARGUMENTS: readonly string[] = ["i", "--prefer-offline"];
// What git says when a fetch finds the ref it updates locked by another fetch of the same ref
export const LOCKED_REF_REGEX: RegExp = /cannot lock ref/u;
// A folder and a branch take the name, so it is kept to the lowercase characters a branch and a folder both allow
export const WORKTREE_NAME_REGEX: RegExp = /^[\da-z][\da-z-]*$/u;
// The root of the task cache a checkout's `vp run` records into, which holds one folder per cache-format version.
// The installed vp names its own folder, so a checkout's folder is read off it (`readTaskCacheDirectory`).
// Nothing here names it.
export const TASK_CACHE_ROOT = `${NODE_MODULES_FOLDER}/.vite/task-cache`;
// A cache-format version's folder is named `v` and the version's number
export const TASK_CACHE_VERSION_REGEX: RegExp = /^v\d+$/u;
// A version folder's database names each recorded run, and the output archives sit beside it.
export const TASK_CACHE_DATABASE_NAME = "cache.db";
export const TASK_CACHE_ARCHIVE_EXTENSION = ".tar.zst";
// The UUID a recorded run's stored value names its output archive by, which is the archive's name before its extension
export const TASK_CACHE_ARCHIVE_UUID_REGEX: RegExp = /[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}/gu;
