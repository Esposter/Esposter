import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { LEDGER_DIRECTORY } from "#src/services/sweeps/constants";
import { join } from "node:path";

// The folder a component sits under, inside its package: a component's name is its path from here
export const COMPONENTS_SEGMENT = "/src/components/";
// The genshin packages are the ones whose names start with this; a package with a components folder is a screen root
export const GENSHIN_PACKAGE_PREFIX = "genshin-";
// The ledger a component owed a reference is recorded in, one row per unit naming each component folder it covers
export const COMPONENT_REFERENCE_LEDGER_PATH: string = join(
  REPOSITORY_ROOT,
  LEDGER_DIRECTORY,
  "component-reference.md",
);
// A row's first cell, opening with a backticked folder; the cell may name several, comma separated, and the cell after
// It holds the row's notes
export const LEDGER_ROW_REGEX = /^\|(?<unit>\s*`[^|\n]*)\|(?<notes>[^\n]*)/gmu;
// The clause of a row's notes that names what judges its folder: from `Judged:` to the `Open:` that follows, or the end
export const JUDGED_CLAUSE_REGEX = /Judged:(?<clause>.*?)(?:Open:|$)/u;
// A name a judged clause may cite: a screen's name, or a reference id with the hyphens it is written with
export const JUDGE_NAME_REGEX = /[\w-]+/gu;
// The reason a component with no 2D frame gives, in its judged clause: the phrase and a reason after it
export const NO_FRAME_REGEX = /no 2D frame: \S/u;
// A row that lists its folder's reference as owed, in its open clause: the ledger's own record of the debt
export const OWED_REFERENCE_REGEX = /Open:.*?\breference frame\b.*?\bis owed\b/u;
// A backticked folder inside a unit cell
export const LEDGER_FOLDER_REGEX = /`(?<folder>[^`]+)`/gu;
// A component's own path, as a spec names it
export const COMPONENT_PATH_REGEX = /packages\/[\w.@/-]+\/src\/components\/[\w./-]+\.vue/gu;
// A reference a spec line names: a recording or capture, the game's own extracted UI or text, or a wiki page
export const REFERENCE_TOKEN_REGEX =
  /genshin-parity\/(?:references|captures|extracted|text)\/|\byt-[\w-]{6,}|genshin-wiki\/|fandom\.com|youtube\.com/u;
// A component file the package imports by path, relative or through `#src`, or lazily through a dynamic import
export const PATH_IMPORT_REGEX = /(?:from\s+|import\(\s*)"(?<specifier>[^"]+\.vue)"/gu;
// A named import from a genshin package, whose names the package's components barrel resolves
export const PACKAGE_IMPORT_REGEX = /import\s+(?:type\s+)?\{(?<names>[^}]*)\}\s+from\s+"(?<package>genshin-[\w-]+)"/gu;
// One named export of a components barrel, each re-exporting its component file
export const BARREL_EXPORT_REGEX = /export \{ default as (?<name>\w+) \} from "\.\/(?<file>[^"]+\.vue)";/gu;
// A component's top-level template, read off its SFC's own column so a nested `<template>` is not taken for it
export const TOP_LEVEL_TEMPLATE_REGEX = /^<template>(?<body>[\s\S]*?)^<\/template>/mu;
// A native tag an SFC template opens: a hyphenated tag is a component the template mounts, so it is not matched at all.
// The tags that draw nothing of their own are Vue's template, slot and dynamic component
export const TEMPLATE_TAG_REGEX = /<(?<tag>[a-z]\w*)(?![\w-])/gu;
export const NON_DRAWING_TAGS: ReadonlySet<string> = new Set(["component", "slot", "template"]);
