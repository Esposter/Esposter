import type { SubCommandsDef } from "citty";

import { GenshinVerb } from "#src/models/GenshinVerb";
import { findNamedCharacter } from "#src/services/cli/findNamedCharacter";
import { getRosterLine } from "#src/services/cli/getRosterLine";
import { readGenshinContext } from "#src/services/cli/readGenshinContext";
import { checkIsOwnVoiceLine } from "#src/services/replies/checkIsOwnVoiceLine";
import { readVoiceLines } from "#src/services/spinner/readVoiceLines";
import { defineCommand } from "citty";

export const linesCommand: SubCommandsDef[string] = defineCommand({
  meta: { name: GenshinVerb.Lines },
  run: async ({ args }) => {
    const context = await readGenshinContext();
    const { language } = context;
    const name = args._.join(" ");
    const character = findNamedCharacter(context, name);
    if (!character) return;

    console.log(`${getRosterLine(character)}\n${character.description}`);
    const voiceLines = await readVoiceLines(character.name, language);
    for (const { text, title } of voiceLines.filter((line) => checkIsOwnVoiceLine(line)))
      console.log(`- ${title}: ${text}`);
  },
});
