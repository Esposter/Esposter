import { CONVERT_DIRECTORY, UV_COMMAND } from "#src/services/imageStudio/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { spawn } from "@esposter/shared-node/child-process";
import { join } from "node:path";

// One converter script run under uv, whose dependencies its own block pins. Its progress goes to this process's stderr.
// Its stdout is returned, since a step's result is the last line it prints. A failed step throws, naming the script.
export const runConvertStep = (script: string, args: readonly string[]): Promise<string> =>
  new Promise((resolve, reject) => {
    const child = spawn(UV_COMMAND, ["run", "--script", join(CONVERT_DIRECTORY, script), ...args], {
      env: { ...process.env, PYTHONIOENCODING: "utf8", PYTHONUTF8: "1" },
      stdio: ["ignore", "pipe", "inherit"],
    });
    let stdout = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new InvalidOperationError(Operation.Update, script, `failed with exit code ${code ?? "none"}`));
    });
  });
