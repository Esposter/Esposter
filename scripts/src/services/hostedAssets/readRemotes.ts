import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";
import { runGit } from "#src/services/shared/runGit";

// The remote refs of origin and the revision each points at
export const readRemotes = (): { name: string; revision: string }[] =>
  getNonEmptyLines(runGit(["for-each-ref", "--format=%(objectname) %(refname)", "refs/remotes/origin"])).map((line) => {
    const [revision = "", refname = ""] = line.split(" ");
    return { name: refname.slice("refs/remotes/".length), revision };
  });
