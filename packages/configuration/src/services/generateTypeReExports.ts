import type { Import } from "unimport";

// Each type a preset exports is re-exported inside a `declare global`, which makes it a global type name. `tsrs`, the
// Repo's checker, takes that re-export there without a suppression only because the base tsconfig sets `skipLibCheck`,
// Which skips checking declaration files. Each module's names are sorted
// Not unimport's `toTypeReExports`, which emits a `// @ts-ignore` and a bare `import('module')` that oxlint rejects
export const generateTypeReExports = (imports: Import[]): string => {
  const typeModules = Map.groupBy(
    imports.filter(({ type }) => type),
    ({ from, typeFrom }) => typeFrom || from,
  );
  const reExports = Array.from(typeModules, ([moduleName, typeImports]) => {
    const names = [
      ...new Set(typeImports.map(({ as, name }) => (as && as !== name ? `${name} as ${as}` : name))),
    ].toSorted();
    return `  export type { ${names.join(", ")} } from '${moduleName}'`;
  });
  if (reExports.length === 0) return "";

  return `// For type re-export\ndeclare global {\n${reExports.join("\n")}\n}`;
};
