import { runGit } from "#src/services/shared/runGit";
import { getResult } from "@esposter/shared";

// Brings the remote branches up to date, since a prune decides from their locks and a stale set could delete what a
// Branch just pushed. Whether it did, with the failure warned about where the prune reads it
export const fetchOrigin = (): boolean =>
  getResult(() => runGit(["fetch", "-q", "origin"])).match(
    () => true,
    (error) => {
      console.warn(`Prune skipped: git fetch origin failed (${error.message})`);
      return false;
    },
  );
