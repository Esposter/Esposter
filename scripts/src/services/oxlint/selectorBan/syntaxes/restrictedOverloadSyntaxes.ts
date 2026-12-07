import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { SCRIPT_FILES } from "#src/services/oxlint/selectorBan/constants";

// An overload is trusted rather than checked: the compiler never verifies that the implementation returns each
// Signature's narrowed type, so every overload is a cast in disguise. One-or-many input is two functions, a batch and a
// Single read over it, each with its exact type. A `declare` function and one inside a `declare module` block are
// Ambient, and augmenting a third-party API that is already overloaded needs them, so both are left alone. A `.d.ts`
// File is exempt through the list's `excludeFiles`
export const RESTRICTED_OVERLOAD_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Overloads are banned — a function, a second call signature or a class method's overload signatures is one function per call shape, each with its own exact type (a batch and a single read over it). See the typescript skill's references/function-signatures.md.",
      selector: [
        "TSDeclareFunction:not([declare=true]):not(TSModuleDeclaration[declare=true] TSDeclareFunction)",
        "TSCallSignatureDeclaration ~ TSCallSignatureDeclaration:not(TSModuleDeclaration[declare=true] TSCallSignatureDeclaration)",
        "MethodDefinition[value.type=TSEmptyBodyFunctionExpression]:not(TSModuleDeclaration[declare=true] MethodDefinition, ClassDeclaration[declare=true] MethodDefinition)",
      ].join(", "),
    },
  ],
  excludeFiles: ["**/*.d.ts"],
  files: SCRIPT_FILES,
};
