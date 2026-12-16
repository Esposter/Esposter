import { patchFile } from "#src/services/recreation/animeStudio/patchFile";
import { join } from "node:path";

// The controller's state machine is parsed into a local and dropped, so the JSON export holds only its two lists. Kept
// As a public field, the exporter writes its layers, state machines and states beside them, and the reader's branches
// Are unchanged
export const patchAnimatorControllerExport = (animeStudioDirectory: string): void => {
  const path = join(animeStudioDirectory, "AnimeStudio", "Classes", "AnimatorController.cs");
  patchFile(path, [
    [
      "        public Dictionary<uint, string> m_TOS;\n",
      "        public ControllerConstant m_Controller;\n        public Dictionary<uint, string> m_TOS;\n",
      1,
    ],
    [
      "            var m_Controller = new ControllerConstant(reader);\n",
      "            m_Controller = new ControllerConstant(reader);\n",
      1,
    ],
  ]);
};
