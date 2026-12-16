import { patchAnimatorControllerExport } from "#src/services/recreation/animeStudio/patchAnimatorControllerExport";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(patchAnimatorControllerExport, () => {
  const getRoot = setupTemporaryRoot("animator-controller-");

  test("patches a CRLF checkout of the controller and keeps its line endings", () => {
    expect.hasAssertions();

    const root = getRoot();
    const directory = join(root, "AnimeStudio", "Classes");
    mkdirSync(directory, { recursive: true });
    const path = join(directory, "AnimatorController.cs");
    writeFileSync(
      path,
      "        public Dictionary<uint, string> m_TOS;\r\n            var m_Controller = new ControllerConstant(reader);\r\n",
      "utf8",
    );

    patchAnimatorControllerExport(root);

    expect(readFileSync(path, "utf8")).toBe(
      "        public ControllerConstant m_Controller;\r\n        public Dictionary<uint, string> m_TOS;\r\n            m_Controller = new ControllerConstant(reader);\r\n",
    );
  });
});
