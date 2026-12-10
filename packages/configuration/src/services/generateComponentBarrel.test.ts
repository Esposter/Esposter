import { COMPONENTS_DIRECTORY } from "#src/services/constants";
import { generateComponentBarrel } from "#src/services/generateComponentBarrel";
import { setupTemporaryDirectory } from "#src/services/setupTemporaryDirectory.test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, test } from "vitest";

describe(generateComponentBarrel, () => {
  const getSourceDirectory = setupTemporaryDirectory();
  let componentsDirectory = "";

  beforeEach(() => {
    componentsDirectory = join(getSourceDirectory(), COMPONENTS_DIRECTORY);
    mkdirSync(componentsDirectory);
  });

  // A component only a test mounts is named `*.test.vue`, so the barrel the build compiles leaves it out. Left in, the
  // test host ships in the package's public build and its declarations
  test("leaves out a test component and keeps the component beside it", () => {
    expect.hasAssertions();

    writeFileSync(join(componentsDirectory, "Button.vue"), "<template />");
    writeFileSync(join(componentsDirectory, "ButtonHost.test.vue"), "<template />");
    generateComponentBarrel(getSourceDirectory(), []);

    expect(readFileSync(join(componentsDirectory, "index.ts"), "utf8")).toStrictEqual(
      `export { default as Button } from "./Button.vue";\n`,
    );
  });
});
