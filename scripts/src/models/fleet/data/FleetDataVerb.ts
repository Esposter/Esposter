// The verbs of `ai:fleet:data` a peer runs over ssh, each one the name of a subcommand
export const FleetDataVerb = {
  Files: "files",
  Manifest: "manifest",
  ReplaceLinks: "replace-links",
  Stamps: "stamps",
} as const;
export type FleetDataVerb = (typeof FleetDataVerb)[keyof typeof FleetDataVerb];
