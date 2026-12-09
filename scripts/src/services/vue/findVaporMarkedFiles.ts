import { hasVaporScriptAttribute } from "#src/services/vue/hasVaporScriptAttribute";

// The single-file components among the given paths whose script block names vapor, each source read by `readSource`
export const findVaporMarkedFiles = (paths: string[], readSource: (path: string) => string): string[] =>
  paths.filter((path) => path.endsWith(".vue")).filter((path) => hasVaporScriptAttribute(readSource(path)));
