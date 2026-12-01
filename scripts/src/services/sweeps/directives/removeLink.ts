import { getResult, noop } from "@esposter/shared";
import { rmdirSync, unlinkSync } from "node:fs";

// A link is removed as itself and never followed, so the folder or file it names is left alone.
// Windows takes a link to a file only by unlink, and a link to a folder or a junction only by rmdir.
// The one it refuses is retried as the other. The link is never stat-ed, because stat follows it and can fail on it.
export const removeLink = (path: string): void => {
  getResult(() => {
    unlinkSync(path);
  })
    .orElse(() =>
      getResult(() => {
        rmdirSync(path);
      }),
    )
    .match(noop, (error) => {
      throw error;
    });
};
