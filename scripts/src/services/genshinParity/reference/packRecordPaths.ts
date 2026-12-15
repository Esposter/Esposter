import type { R2BucketClient } from "#src/models/cloudflare/R2BucketClient";
import type { RecordPathsOutcome } from "#src/models/genshinParity/reference/RecordPathsOutcome";

import { REFERENCE_PACK_CONCURRENCY } from "#src/services/genshinParity/reference/constants";
import { getObjectKey } from "#src/services/genshinParity/reference/getObjectKey";
import { getRecordPath } from "#src/services/genshinParity/reference/getRecordPath";
import { packPathObject } from "#src/services/genshinParity/reference/packPathObject";
import { putReferenceObject } from "#src/services/genshinParity/reference/putReferenceObject";
import { readManifestFile } from "#src/services/genshinParity/reference/readManifestFile";
import { getRecordWriter } from "#src/services/genshinParity/reference/recordTable";
import { writeManifestFile } from "#src/services/genshinParity/reference/writeManifestFile";
import { PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { InvalidOperationError, Operation, settleAll, withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { openAsBlob, rmSync } from "node:fs";
import { copyFile, rm } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

// Stores the record files named on the command line, each streamed from its own path and uploaded to the buckets that
// Lack it, then records each in the manifest's records section under its path relative to the parity folder, which a
// Restore writes it back to. Each record is copied into a snapshot folder under the system temp folder before it is
// Hashed, and the snapshot is what is hashed and uploaded, so an edit to the original after its hash cannot reach a
// Bucket under that hash's name. The temp folder holds at most REFERENCE_PACK_CONCURRENCY snapshots at once, each the
// Size of its record, so a run needs that much free disk and no more memory than one stream chunk per copy. A dry run
// Hashes the originals and copies nothing
export const packRecordPaths = async (
  paths: string[],
  isDryRun: boolean,
  bucketClients: R2BucketClient[],
): Promise<RecordPathsOutcome> => {
  // Each path is named by its row before any file is read, so a refused path leaves the folder and manifest unchanged
  const records = paths.map((path) => {
    const absolutePath = resolve(path);
    const relativePath = relative(PARITY_DIRECTORY, absolutePath);
    const climbsOut = relativePath === ".." || relativePath.startsWith(`..${sep}`);
    if (isAbsolute(relativePath) || climbsOut)
      throw new InvalidOperationError(
        Operation.Read,
        path,
        "is outside the parity folder, so a record has no place to restore it to",
      );
    const recordPath = getRecordPath(relativePath);
    getRecordWriter(recordPath);
    return { absolutePath, recordPath };
  });
  const snapshotDirectory = isDryRun ? undefined : await createTempDirectory("parity-records-");
  // An interrupt ends the process without running the finalizer, so the snapshot folder is removed on the way out
  const removeOnInterrupt = () => {
    if (snapshotDirectory !== undefined) rmSync(snapshotDirectory, { force: true, recursive: true });
    process.exit(130);
  };
  if (snapshotDirectory !== undefined) process.once("SIGINT", removeOnInterrupt);
  const files = await withFinalizerAsync(
    () =>
      settleAll(
        records.map(({ absolutePath, recordPath }, index) => async () => {
          if (snapshotDirectory === undefined) {
            const { bytes, extension, sha256 } = await packPathObject(absolutePath);
            return { bytes, extension, path: recordPath, sha256, uploads: 0 };
          }
          // Each snapshot is removed once its own upload ends, so the temp folder holds only the copies in flight
          const snapshotPath = join(snapshotDirectory, `${index}`);
          await copyFile(absolutePath, snapshotPath);
          return withFinalizerAsync(
            async () => {
              const { bytes, extension, sha256 } = await packPathObject(snapshotPath);
              const uploads = await putReferenceObject(
                getObjectKey(sha256, extension),
                await openAsBlob(snapshotPath),
                bucketClients,
              );
              return { bytes, extension, path: recordPath, sha256, uploads };
            },
            () => rm(snapshotPath, { force: true }),
          );
        }),
        REFERENCE_PACK_CONCURRENCY,
      ),
    async () => {
      process.off("SIGINT", removeOnInterrupt);
      if (snapshotDirectory !== undefined) await rm(snapshotDirectory, { force: true, recursive: true });
    },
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
