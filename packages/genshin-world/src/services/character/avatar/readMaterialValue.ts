// A material's value by its name, read with the name as a key so the names keep their underscores
export const readMaterialValue = <T>(values: Readonly<Record<string, T>>, name: string): T | undefined => values[name];
