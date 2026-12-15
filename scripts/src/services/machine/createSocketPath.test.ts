import { SITE_NAME } from "@esposter/shared";
import { TEMP_ROOT } from "@esposter/shared-node/cache";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { describe } from "vitest";

// A socket path named for its test and unique to this process: a named pipe on Windows, a file under the temp root
// Elsewhere
export const createSocketPath = (name: string): string => {
  if (process.platform === "win32") return `\\\\.\\pipe\\${SITE_NAME.toLowerCase()}-${name}-${process.pid}`;

  mkdirSync(TEMP_ROOT, { recursive: true });
  return join(TEMP_ROOT, `${name}-${process.pid}.sock`);
};

describe.todo("createSocketPath");
