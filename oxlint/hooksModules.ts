// The trees that are Claude Code hooks modules. A hooks module is bundled so that an imported helper taking the
// Engine's `$` can enter only as a function declaration, so the function-style rule is off there. The
// `strict-void-return` rule is off there too, since asking whether an async hook fits the engine's overloads costs
// More than the rule is worth. Both overrides read this one list, so the two cannot drift apart
export const HOOKS_MODULE_FILES: string[] = ["packages/genshin-mods/**/*.ts", "packages/genshin-persona/mod/**/*.ts"];
