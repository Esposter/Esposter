import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const readDependencyNames = async (directory: string): Promise<string[]> => {
  /* oxlint-disable-next-line no-restricted-properties -- runtime: this package carries no @esposter/shared, so
     jsonDateParse is not there to call */
  const json: unknown = JSON.parse(await readFile(join(directory, "package.json"), "utf8"));
  const manifest = typeof json === "object" && json !== null ? json : {};
  return ["dependencies", "devDependencies"].flatMap((field) => {
    const names: unknown = Reflect.get(manifest, field);
    return typeof names === "object" && names !== null ? Object.keys(names) : [];
  });
};
