import {
  FRONT_MATTER_REGEX,
  LICENCE_REGEX,
  PERMITTED_LICENCES,
  SNAPSHOT_REQUIRED_RELATIVE_PATHS,
} from "#src/services/imageStudio/constants";
import { getResultAsync, InvalidOperationError, Operation } from "@esposter/shared";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

// The licence the snapshot's README front matter declares, which covers the Neta Lumina files the snapshot holds. A
// Missing file, or a licence that is not one of the permitted ones, stops the conversion before any weight is read
export const checkSnapshotLicence = async (snapshot: string): Promise<string> => {
  const readme = await readFile(join(snapshot, "README.md"), "utf8");
  // A README with no front matter declares no licence, which the check below refuses as the expected answer
  const frontMatter = FRONT_MATTER_REGEX.exec(readme)?.groups?.frontMatter ?? "";
  const licence = LICENCE_REGEX.exec(frontMatter)?.groups?.licence?.toLowerCase();
  if (licence === undefined || !PERMITTED_LICENCES.has(licence))
    throw new InvalidOperationError(
      Operation.Read,
      snapshot,
      `declares the licence ${licence ?? "none"}, and only ${[...PERMITTED_LICENCES].join(" or ")} is permitted`,
    );

  const presences = await Promise.all(
    SNAPSHOT_REQUIRED_RELATIVE_PATHS.map(async (relativePath) => ({
      // A path that cannot be read is absent, which the missing-path check below refuses as the expected answer
      isPresent: await getResultAsync(() => access(join(snapshot, relativePath))).match(
        () => true,
        () => false,
      ),
      relativePath,
    })),
  );
  const missingPath = presences.find(({ isPresent }) => !isPresent)?.relativePath;
  if (missingPath !== undefined)
    throw new InvalidOperationError(Operation.Read, snapshot, `has no ${missingPath} to convert`);
  return licence;
};
