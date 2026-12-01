import type { SelectorBanEntry } from "#src/models/sweeps/directives/SelectorBanEntry";
import type { Program } from "oxc-parser";

import { MESSAGE_PROPERTY, SELECTOR_PROPERTY } from "#src/services/sweeps/directives/constants";
import { readMessageText } from "#src/services/sweeps/directives/readMessageText";
import { readPropertyValue } from "#src/services/sweeps/directives/readPropertyValue";
import { readStringConstants } from "#src/services/sweeps/directives/readStringConstants";
import { Visitor } from "oxc-parser";

// Every object in a file that names both a message and a selector, as an entry of the list the file is named for
export const readBanMessages = (path: string, program: Program, list: string): SelectorBanEntry[] => {
  const constants = readStringConstants(program);
  const entries: SelectorBanEntry[] = [];
  new Visitor({
    ObjectExpression(node) {
      const message = readPropertyValue(node, MESSAGE_PROPERTY);
      if (message === undefined || readPropertyValue(node, SELECTOR_PROPERTY) === undefined) return;

      entries.push({ list, message: readMessageText(path, message, constants) });
    },
  }).visit(program);
  return entries;
};
