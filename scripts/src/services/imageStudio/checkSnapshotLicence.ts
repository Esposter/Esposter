import {
  FRONT_MATTER_REGEX,
  LICENCE_REGEX,
  PERMITTED_LICENCES,
  SNAPSHOT_COMPONENT_DIRECTORIES,
} from "#src/services/imageStudio/constants";
import { InvalidOperationError, getResultAsync, Operation } from "@esposter/shared";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

// The licence the snapshot's README front matter declares, which covers every component the snapshot holds. A component
// with no config, or a licence that is not one of the permitted ones, stops the conversion before any weight is read.
export const checkSnapshotLicence = async (snapshot: string): Promise<string> => {
  const readme = await readFile(join(snapshot, "README.md"), "utf8");
  const licence = LICENCE_REGEX.exec(FRONT_MATTER_REGEX.exec(readme)?.[1] ?? "")?.[1]?.toLowerCase();
  if (licence === undefined || !PERMITTED_LICENCES.has(licence))
    throw new InvalidOperationError(
      Operation.Read,
      snapshot,
      `declares the licence ${licence ?? "none"}, and only ${[...PERMITTED_LICENCES].join(" or ")} is permitted`,
    );

  for (const component of SNAPSHOT_COMPONENT_DIRECTORIES) {
    const isPresent = await getResultAsync(() => access(join(snapshot, component, "config.json"))).match(
      () => true,
      () => false,
    );
    if (!isPresent)
      throw new InvalidOperationError(Operation.Read, snapshot, `has no ${component}/config.json to convert`);
  }
  return licence;
};
