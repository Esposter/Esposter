// @unocss-include
import type { Item } from "#src/models/shared/Item";
import type { Editor } from "@tiptap/core";

import { getNoteBlockMenuItems } from "#src/services/resource/note/getNoteBlockMenuItems";
import { getListMenuItems } from "#src/services/richTextEditor/getListMenuItems";

// The blocks the slash menu inserts: the Note's menu items and the list items the composer shares, read off the menus
// Rather than listed again, plus the two blocks only the slash menu offers
export const getNoteSlashItems = (editor: Editor): Item[] => [
  ...getNoteBlockMenuItems(editor),
  ...getListMenuItems(editor),
  {
    aliases: ["code"],
    icon: "i-mdi:code-braces",
    onClick: () => {
      editor.chain().focus().toggleCodeBlock().run();
    },
    title: "Code Block",
  },
  {
    aliases: ["hr", "rule"],
    icon: "i-mdi:minus",
    onClick: () => {
      editor.chain().focus().setHorizontalRule().run();
    },
    title: "Divider",
  },
];
