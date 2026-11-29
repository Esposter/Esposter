import { execSync } from "#src/services/childProcess/execSync";
import { getResult, normalizeString } from "@esposter/shared";

// The commit the numbers were produced on — provenance so a results file can be tied back to the code that
// Generated it (a bench can otherwise silently lag the implementation it benches). "unknown" outside a repo.
export const readCommit = (): string =>
  getResult(() => execSync("git rev-parse --short HEAD", { encoding: "utf8", stdio: "pipe" })).match(
    (stdout) => normalizeString(stdout),
    () => "unknown",
  );
