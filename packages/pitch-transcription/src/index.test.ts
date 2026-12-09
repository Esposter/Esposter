import { execFileSync } from "@esposter/shared-node/child-process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, test } from "vitest";

describe("pitch-transcription", () => {
  const distFile = resolve(import.meta.dirname, "../dist/index.js");
  const distNotesFile = resolve(import.meta.dirname, "../dist/notes.js");

  // A resolve hook registered before the import records every specifier the subpath's module graph asks for.
  // It fails when a specifier names ONNX Runtime.
  // A notes entry that reached the network's code would then fail here, not in a consumer's worker.
  test("#19 loads the notes subpath without ONNX Runtime", () => {
    expect.hasAssertions();

    const output = execFileSync(process.execPath, [
      "--input-type=module",
      "--eval",
      `const { registerHooks } = await import("node:module"); registerHooks({ resolve(specifier, context, nextResolve) { if (specifier.includes("onnxruntime")) throw new Error("loaded " + specifier); return nextResolve(specifier, context); } }); await import(${JSON.stringify(pathToFileURL(distNotesFile).href)}); console.log("loaded");`,
    ]);

    expect(output.toString().trim()).toBe("loaded");
  });

  // Under Node with no bundler, which sees only the named exports a CommonJS dependency's own analysis finds; the test
  // Runner's interop would hide a missing one
  test("loads under plain Node", () => {
    expect.hasAssertions();

    const output = execFileSync(process.execPath, [
      "--input-type=module",
      "--eval",
      `const { convertNotesToSeconds } = await import(${JSON.stringify(pathToFileURL(distFile).href)}); console.log(JSON.stringify(convertNotesToSeconds([])));`,
    ]);

    expect(output.toString().trim()).toBe("[]");
  });
});
