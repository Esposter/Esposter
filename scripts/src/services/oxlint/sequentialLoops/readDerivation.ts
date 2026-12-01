import type { Derivation } from "#src/models/oxlint/sequentialLoops/Derivation";
import type { LoopStatement } from "#src/models/oxlint/sequentialLoops/LoopStatement";
import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

import { checkReadsDerived } from "#src/services/oxlint/sequentialLoops/checkReadsDerived";
import { readSubtree } from "#src/services/oxlint/sequentialLoops/readSubtree";
import { readWriteSites } from "#src/services/oxlint/sequentialLoops/readWriteSites";

// The bindings an await's result reaches inside its loop, by writes that read it or read a binding it reached. A write
// From anything else is recorded apart, so a binding the loop also writes from elsewhere is not carried
export const readDerivation = (
  loop: LoopStatement,
  awaitNode: ESTree.AwaitExpression,
  sourceCode: SourceCode,
  readReference: ReadReference,
): Derivation => {
  const sites = readWriteSites(loop, sourceCode, readReference).map((site) => ({
    ...site,
    sourceNodes: site.source ? readSubtree(site.source, sourceCode) : ([] as ESTree.Node[]),
  }));
  const derived = new Set<Variable>();
  let grew = true;
  while (grew) {
    grew = false;
    for (const site of sites) {
      if (!checkReadsDerived(site.sourceNodes, awaitNode, derived, readReference)) continue;
      for (const variable of site.targets)
        if (!derived.has(variable)) {
          derived.add(variable);
          grew = true;
        }
    }
  }
  const otherWrites = new Set(
    sites
      .filter((site) => !checkReadsDerived(site.sourceNodes, awaitNode, derived, readReference))
      .flatMap((site) => site.targets),
  );
  return { derived, otherWrites };
};
