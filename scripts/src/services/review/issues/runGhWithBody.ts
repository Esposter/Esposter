import { runGh } from "#src/services/shared/runGh";
import { withFinalizer } from "@esposter/shared";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One `gh` call that takes a markdown body, passed through a file so `gh` reads it without a length limit on the
// Command line. Returns what `gh` prints.
export const runGhWithBody = (args: string[], body: string): string => {
  const bodyDirectory = createTempDirectorySync("review-body-");
  const bodyPath = join(bodyDirectory, "body.md");
  writeFileSync(bodyPath, body);
  return withFinalizer(
    () => runGh([...args, "--body-file", bodyPath]).trim(),
    () => {
      rmSync(bodyDirectory, { force: true, recursive: true });
    },
  );
};
