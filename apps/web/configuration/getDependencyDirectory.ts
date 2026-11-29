import { createRequire } from "node:module";
import { dirname } from "node:path";

// The folder a dependency's request resolves to from this folder, which the configuration loads before any build
export const getDependencyDirectory = (request: string) => dirname(createRequire(import.meta.url).resolve(request));
