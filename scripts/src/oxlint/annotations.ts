import type { Plugin } from "@oxlint/plugins";

import { noInferrableTypes } from "#src/services/oxlint/annotations/noInferrableTypes";
import { definePlugin } from "@oxlint/plugins";

// An oxlint JS plugin enforcing the typescript skill's annotation rule: a type annotation says what the initializer
// Does not, and one that repeats a literal is noise.
//
// `no-inferrable-types` is the stock rule of the same name, minus the annotations the compiler asks for. A package
// Built with `isolatedDeclarations` must annotate an exported declaration whose initializer it cannot type alone: a
// Regular expression, a call, `!x`, `Infinity`, an operator's result, and an interpolated template in a `const`. The
// Stock rule reports every one of those as redundant, so each carried a directive naming the compiler setting. The
// Exempt set is the compiler's own, measured by compiling a fixture of every initializer the stock rule reads, and a
// Literal or a signed literal stays reported because the compiler infers it: the annotation there changes nothing.
//
// The scope is every file: the exemption reads the position, an exported declaration, a parameter of an exported
// Function or a class property, so a file with no export keeps the stock rule's whole reach.
const plugin: Plugin = definePlugin({
  meta: { name: "annotations" },
  rules: { "no-inferrable-types": noInferrableTypes },
});

export default plugin;
