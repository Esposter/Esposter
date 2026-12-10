import { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";

// A folder holding more layered files than this splits them into feature subfolders, the sole-consumer rule
export const FLAT_FOLDER_LIMIT: number = 8;
// The bucket two features share. The file-organization skill keeps it whole however large it grows.
export const SHARED_FOLDER_NAME = "shared";
// The kinds a folder's mixed and flat tests count. Constants, components, entry points and tests have a home
// Of their own.
export const LAYERED_KINDS: readonly FolderLayeringKind[] = [
  FolderLayeringKind.Composable,
  FolderLayeringKind.Model,
  FolderLayeringKind.Schema,
  FolderLayeringKind.Service,
  FolderLayeringKind.Store,
];
// A script's output is machine state rather than authored layering
export const GENERATED_PATH_FRAGMENT = "/generated/";
export const SOURCE_FILE_REGEX: RegExp = /\.(?:[cm]?tsx?|vue)$/u;
export const SUITE_OR_DECLARATION_REGEX: RegExp = /\.(?:test|test-d|bench|fixture|d)\.[cm]?tsx?$/u;
export const CONSTANTS_FILE_REGEX: RegExp = /(?:^|\/)constants\.[cm]?tsx?$/u;
export const STORE_REGEX: RegExp = /\bdefineStore\s*\(/u;
// A drizzle table, or the database schema namespace a table file is built on
export const SCHEMA_DEFINITION_REGEX: RegExp = /\b(?:sqlite|pg|mysql)Table\s*\(|\bcreateDatabaseSchema\s*\(/u;
// A schema is named for what it validates. A shape is the fields a zod object is built from, so it counts only where
// The file writes zod
export const SCHEMA_NAME_REGEX: RegExp = /Schema$/u;
export const SHAPE_NAME_REGEX: RegExp = /Shape$/u;
export const ZOD_BUILDER_REGEX: RegExp = /\bz\.\w+/u;
// A ProseMirror schema is built at load by `getSchema`, a runtime map of the writing kit, so the `Schema` name it
// Carries Is not a zod schema the model layer holds
export const PROSEMIRROR_SCHEMA_BUILDER_REGEX: RegExp = /\bgetSchema\s*\(/u;
export const COMPOSABLE_NAME_REGEX: RegExp = /^use[A-Z]/u;
// An exported const whose value is a function, `export const x = (…) =>`, `export const x = <T>(…) =>` or
// `export const x = function`, read by its name. A parenthesis alone is not one: `(1024 * 1024)` is a constant
export const FUNCTION_VALUE_REGEX: RegExp =
  /^export const (?<name>\w+)\s*(?::[^=\n]+)?=\s*(?:async\s+)?(?:<[\s\S]*?>\s*)?(?:\((?:[^()]|\([^()]*\))*\)\s*(?::[^=]*?)?=>|function\b)/gmu;
