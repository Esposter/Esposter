import type { MockDatabase } from "#src/models/MockDatabase";

import { COPY_PREFIX, TEMPLATE_ROOT } from "#src/services/constants";
import { createMockDatabase } from "#src/services/createMockDatabase";
import { getTemplateDirectory } from "#src/services/getTemplateDirectory";
import { removeAbandonedEntries } from "#src/services/removeAbandonedEntries";
import { getResultAsync, noop } from "@esposter/shared";
import { checkIsNotFound } from "@esposter/shared-node/check-is-not-found";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";

const copyTemplate = (templateDirectory: string, copyDirectory: string) =>
  getResultAsync(async () => cp(templateDirectory, copyDirectory, { recursive: true }));

export const createMigratedMockDatabase = async (coreMigrationsDirectory: string): Promise<MockDatabase> => {
  const templateDirectory = await getTemplateDirectory(coreMigrationsDirectory);
  removeAbandonedEntries();
  const copyDirectory = await mkdtemp(join(TEMPLATE_ROOT, `${COPY_PREFIX}-${process.pid}-`));
  const copied = copyTemplate(templateDirectory, copyDirectory);
  await copied.match(noop, async (error) => {
    // The reaper removed the template between this file's read of it and its copy. The template is built again and the
    // Copy tried once more, so a second loss throws
    if (!checkIsNotFound(error)) throw error;
    const rebuiltDirectory = await getTemplateDirectory(coreMigrationsDirectory);
    const retried = copyTemplate(rebuiltDirectory, copyDirectory);
    await retried.match(noop, (retryError) => {
      throw retryError;
    });
  });
  const mockDatabase = await createMockDatabase(coreMigrationsDirectory, copyDirectory);

  return {
    ...mockDatabase,
    dispose: async () => {
      await mockDatabase.dispose();
      await rm(copyDirectory, { force: true, recursive: true });
    },
  };
};
