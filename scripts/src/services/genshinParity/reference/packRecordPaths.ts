import type { R2BucketClient } from "#src/models/cloudflare/R2BucketClient";
import type { RecordPathsOutcome } from "#src/models/genshinParity/reference/RecordPathsOutcome";

import { REFERENCE_PACK_CONCURRENCY } from "#src/services/genshinParity/reference/constants";
import { getObjectKey } from "#src/services/genshinParity/reference/getObjectKey";
import { getRecordPath } from "#src/services/genshinParity/reference/getRecordPath";
import { packPathObject } from "#src/services/genshinParity/reference/packPathObject";
import { putReferenceObject } from "#src/services/genshinParity/reference/putReferenceObject";
import { readManifestFile } from "#src/services/genshinParity/reference/readManifestFile";
import { writeManifestFile } from "#src/services/genshinParity/reference/writeManifestFile";
import { PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { InvalidOperationError, Operation, settleAll, withFinalizerAsync } from "@esposter/shared";
import { openAsBlob } from "node:fs";
import { copyFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

// Stores the record files named on the command line, each streamed from its own path and uploaded to the buckets that
// Lack it, then records each in the manifest's records section under its path relative to the parity folder, which a
// Restore writes it back to. Each record is copied into a snapshot folder before it is hashed, and the snapshot is what
// Is hashed and uploaded, so an edit to the original after its hash cannot reach a bucket under that hash's name
export const packRecordPaths = async (
  paths: string[],
  isDryRun: boolean,
  bucketClients: R2BucketClient[],
): Promise<RecordPathsOutcome> => {
  const snapshotDirectory = await mkdtemp(join(tmpdir(), "parity-records-"));
  const files = await withFinalizerAsync(
    () =>
      settleAll(
        paths.map((path, index) => async () => {
          const absolutePath = resolve(path);
          const relativePath = relative(PARITY_DIRECTORY, absolutePath);
          const climbsOut = relativePath === ".." || relativePath.startsWith(`..${sep}`);
          if (isAbsolute(relativePath) || climbsOut)
            throw new InvalidOperationError(
              Operation.Read,
              path,
              "is outside the parity folder, so a record has no place to restore it to",
            );
          const snapshotPath = join(snapshotDirectory, `${index}`);
          await copyFile(absolutePath, snapshotPath);
          const { bytes, extension, sha256 } = await packPathObject(snapshotPath);
          const uploads = isDryRun
            ? 0
            : await putReferenceObject(getObjectKey(sha256, extension), await openAsBlob(snapshotPath), bucketClients);
          return { bytes, extension, path: getRecordPath(relativePath), sha256, uploads };
        }),
        REFERENCE_PACK_CONCURRENCY,
      ),
    () => rm(snapshotDirectory, { force: true, recursive: true }),
  );
  // Two files packed under one path would be two rows the manifest's uniqueness check refuses on every later read,
  // So the pack stops here
  const recordPaths = files.map(({ path }) => path);
  const duplicatePath = recordPaths.find((recordPath, index) => recordPaths.indexOf(recordPath) !== index);
  if (duplicatePath !== undefined)
    throw new InvalidOperationError(
      Operation.Create,
      duplicatePath,
      "is named by two of the files packed, and the manifest names each one once",
    );
  if (!isDryRun) {
    const manifest = await readManifestFile();
    const names = new Set(recordPaths);
    await writeManifestFile({
      ...manifest,
      records: [
        ...manifest.records.filter(({ path }) => !names.has(path)),
        ...files.map(({ bytes, extension, path, sha256 }) => ({ bytes, path, sha256, sourceFormat: extension })),
      ],
    });
  }
  return {
    packed: files.map(({ bytes, path }) => ({ bytes, path })),
    uploads: files.reduce((total, { uploads }) => total + uploads, 0),
  };
};
