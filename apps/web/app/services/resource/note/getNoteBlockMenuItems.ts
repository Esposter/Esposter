// @unocss-include
import type { Item } from "#src/models/shared/Item";
import type { Editor } from "@tiptap/core";

// The block-level items the Note's menu bar and its slash menu both offer, in the order both draw them.
// The list items are the shared ones, and the text marks are the composer's.
// So only the Note's own blocks are listed here.
// A text block takes every block but the task list, which needs a block of its own.
// Its toolbar therefore passes `isTaskListOffered: false`.
export const getNoteBlockMenuItems = (
  editor: Editor | undefined,
  { isTaskListOffered = true }: { isTaskListOffered?: boolean } = {},
): Item[] => [
  {
    active: editor?.isActive("paragraph"),
    aliases: ["p", "text"],
    icon: "i-mdi:format-paragraph",
    onClick: () => {
      editor?.chain().focus().setParagraph().run();
    },
    title: "Paragraph",
  },
  // The icon names stay literal so UnoCSS finds each class in this file
  ...(
    [
      { icon: "i-mdi:format-header-1", level: 1 },
      { icon: "i-mdi:format-header-2", level: 2 },
      { icon: "i-mdi:format-header-3", level: 3 },
    ] as const
  ).map(({ icon, level }) => ({
    active: editor?.isActive("heading", { level }),
    aliases: [`h${level}`],
    icon,
    onClick: () => {
      editor?.chain().focus().toggleHeading({ level }).run();
    },
    title: `Heading ${level}`,
  })),
  ...(isTaskListOffered
    ? [
        {
          active: editor?.isActive("taskList"),
          aliases: ["todo"],
          icon: "i-mdi:format-list-checks",
          onClick: () => {
            editor?.chain().focus().toggleTaskList().run();
          },
          title: "Task List",
        },
      ]
    : []),
  {
    active: editor?.isActive("blockquote"),
    aliases: ["quote"],
    icon: "i-mdi:format-quote-close",
    onClick: () => {
      editor?.chain().focus().toggleBlockquote().run();
    },
    title: "Blockquote",
  },
];
