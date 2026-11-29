import { SITE_NAME } from "@esposter/shared";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe } from "vitest";

// A socket path named for its test and unique to this process: a named pipe on Windows, a file under the temp
// Directory elsewhere
export const createSocketPath = (name: string): string =>
  process.platform === "win32"
    ? `\\\\.\\pipe\\${SITE_NAME.toLowerCase()}-${name}-${process.pid}`
    : join(tmpdir(), `${name}-${process.pid}.sock`);

describe.todo("createSocketPath");
