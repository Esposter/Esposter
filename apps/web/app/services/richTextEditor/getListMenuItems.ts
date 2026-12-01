// @unocss-include
import type { Item } from "#src/models/shared/Item";
import type { Editor } from "@tiptap/core";

// The two list nodes every editor menu here offers, in the order both menus draw them.
export const getListMenuItems = (editor: Editor | undefined): Item[] => [
  {
    active: editor?.isActive("bulletList"),
    aliases: ["bullet", "ul"],
    icon: "i-mdi:format-list-bulleted",
    onClick: () => {
      editor?.chain().focus().toggleBulletList().run();
    },
    title: "Bullet List",
  },
  {
    active: editor?.isActive("orderedList"),
    aliases: ["number", "ol"],
    icon: "i-mdi:format-list-numbered",
    onClick: () => {
      editor?.chain().focus().toggleOrderedList().run();
    },
    title: "Ordered List",
  },
];
