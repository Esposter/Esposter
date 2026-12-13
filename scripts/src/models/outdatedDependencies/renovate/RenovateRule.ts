// The slice of a `renovate.json` `packageRules` entry the report reads: which packages the rule names, which declared
// Names it matches (an override's key), how it holds them, and the dist-tag it follows in place of `latest`. Every
// Other key a rule may carry (grouping, automerge) says how the bot lands an update it is allowed to propose, so the
// Report has no use for it — and a rule that names neither is not one it reads at all.
export interface RenovateRule {
  allowedVersions?: string;
  description?: string;
  enabled?: boolean;
  followTag?: string;
  matchDepNames?: string[];
  matchPackageNames?: string[];
}
