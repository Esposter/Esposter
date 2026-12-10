import { checkVaporScriptAttribute } from "#src/services/vue/checkVaporScriptAttribute";

// The single-file components among the given paths whose script block names vapor, each source read by `readSource`
export const findVaporMarkedFiles = (paths: string[], readSource: (path: string) => string): string[] =>
  paths.filter((path) => path.endsWith(".vue")).filter((path) => checkVaporScriptAttribute(readSource(path)));
