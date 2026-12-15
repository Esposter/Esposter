import { DependencyGroup } from "#src/models/outdatedDependencies/shared/DependencyGroup";
import { getSection } from "#src/services/outdatedDependencies/workspace/getSection";
import { parseWorkspaceEntries } from "#src/services/outdatedDependencies/workspace/parseWorkspaceEntries";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { SKILLS_DIRECTORY } from "#src/services/sweeps/constants";
import { readGenshinEvidenceUnits } from "#src/services/sweeps/ledgerCoverage/readGenshinEvidenceUnits";
import { readKitOverlayRows } from "#src/services/sweeps/ledgerCoverage/readKitOverlayRows";
import { readVendoredSkillNames } from "#src/services/sweeps/readVendoredSkillNames";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The entity ledgers, whose units are not files, each with the listing that derives them, in the unit
// Cell's backticked form. A file such a ledger keeps holds only the units it has something to say about, a note or a
// Verdict, and every one of them must be a unit the listing still derives.
export const LedgerUnitsMap: Record<string, () => string[]> = {
  dependencies: () =>
    parseWorkspaceEntries(
      DependencyGroup.Catalog,
      getSection(DependencyGroup.Catalog, readFileSync(join(REPOSITORY_ROOT, "pnpm-workspace.yaml"), "utf8")),
    ).map(({ packageName }) => `\`${packageName}\``),
  "docs/skills": () => {
    const skillsDirectory = join(REPOSITORY_ROOT, SKILLS_DIRECTORY);
    const vendoredSkillNames = readVendoredSkillNames();
    return readdirSync(skillsDirectory, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() &&
          existsSync(join(skillsDirectory, entry.name, "SKILL.md")) &&
          !vendoredSkillNames.includes(entry.name),
      )
      .map(({ name }) => `\`${name}\``);
  },
  "genshin-evidence": readGenshinEvidenceUnits,
  "kit-differs-from-source": readKitOverlayRows,
};
