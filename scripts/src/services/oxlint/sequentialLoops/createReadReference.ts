import type { ReadReference } from "#src/models/oxlint/sequentialLoops/ReadReference";
import type { ESTree, Reference, Scope, SourceCode } from "@oxlint/plugins";

// Indexes every reference a scope makes, and the scopes under it, by the identifier that makes it
const indexScope = (scope: Scope, references: Map<object, Reference>): void => {
  for (const reference of scope.references) references.set(reference.identifier, reference);
  for (const child of scope.childScopes) indexScope(child, references);
};
// Reads the reference an identifier makes. The file's scope tree is indexed on the first read, so a file with no await
// In a loop never indexes it
export const createReadReference = (sourceCode: SourceCode): ReadReference => {
  let references: Map<object, Reference> | undefined;
  return (node: ESTree.Node) => {
    if (references === undefined) {
      references = new Map();
      indexScope(sourceCode.getScope(sourceCode.ast), references);
    }
    return references.get(node);
  };
};
