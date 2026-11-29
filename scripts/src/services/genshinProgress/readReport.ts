import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";

// A report's text, empty while the report has not been written
export const readReport = (path: string): Promise<string> =>
  existsSync(path) ? readFile(path, "utf8") : Promise.resolve("");
