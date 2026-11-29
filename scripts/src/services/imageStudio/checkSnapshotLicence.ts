import {
  FRONT_MATTER_REGEX,
  LICENCE_REGEX,
  PERMITTED_LICENCES,
  SNAPSHOT_COMPONENT_DIRECTORIES,
} from "#src/services/imageStudio/constants";
import { getResultAsync, InvalidOperationError, Operation } from "@esposter/shared";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

// The licence the snapshot's README front matter declares, which covers every component the snapshot holds. A component
// With no config, or a licence that is not one of the permitted ones, stops the conversion before any weight is read.
export const checkSnapshotLicence = async (snapshot: string): Promise<string> => {
  const readme = await readFile(join(snapshot, "README.md"), "utf8");
  const frontMatter = FRONT_MATTER_REGEX.exec(readme)?.groups?.frontMatter ?? "";
  const licence = LICENCE_REGEX.exec(frontMatter)?.groups?.licence?.toLowerCase();
  if (licence === undefined || !PERMITTED_LICENCES.has(licence))
    throw new InvalidOperationError(
      Operation.Read,
      snapshot,
      `declares the licence ${licence ?? "none"}, and only ${[...PERMITTED_LICENCES].join(" or ")} is permitted`,
    );

  const componentPresences = await Promise.all(
    SNAPSHOT_COMPONENT_DIRECTORIES.map(async (component) => ({
      component,
      // A failed access is the absence this check reports, and the throw below names the component that lacks it
      isPresent: await getResultAsync(() => access(join(snapshot, component, "config.json"))).match(
        () => true,
        () => false,
      ),
    })),
  );
  const missingComponent = componentPresences.find(({ isPresent }) => !isPresent)?.component;
  if (missingComponent !== undefined)
    throw new InvalidOperationError(Operation.Read, snapshot, `has no ${missingComponent}/config.json to convert`);
  return licence;
};
