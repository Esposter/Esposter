// The archived changes, which are the record of what shipped and are excluded from every tree below
export const ARCHIVE_PATHSPEC_EXCLUDE = ":(exclude)openspec/changes/archive";
// The trees that cite paths by hand: the specs, the agent tree, and every README. An archived change is the record of
// What shipped, so the paths it cites age with the code by design and nobody rewrites them
export const CITING_PATHSPECS: string[] = [
  "openspec",
  ARCHIVE_PATHSPEC_EXCLUDE,
  ".agents",
  "*README.md",
  "AGENTS.md",
  "CONTRIBUTING.md",
  "SCORE.md",
];
// The trees the line-number rule reads: the specs and the skills, short of the archive, which is the record of what
// Shipped and ages with the code by design
export const LINE_NUMBER_PATHSPECS: string[] = ["openspec", ARCHIVE_PATHSPEC_EXCLUDE, ".agents/skills"];
