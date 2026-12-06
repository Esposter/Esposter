import type { WebpageDocument } from "#shared/models/pageBuilder/WebpageDocument";

import { HtmlTag } from "#shared/models/pageBuilder/HtmlTag";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { TEST_ROOT, TEST_THIRD_ID } from "#shared/services/pageBuilder/constants.test";
import { TEST_SECTION_ID } from "#src/services/pageBuilder/constants.test";
import { describe } from "vitest";

export const createColumnsDocument = (columnIds: string[]): WebpageDocument => ({
  content: [
    {
      props: {
        children: [
          {
            props: {
              children: columnIds.map((id) => ({
                props: { children: [], elementId: "", id },
                type: WebpageNodeType.Column,
              })),
              elementId: "",
              id: TEST_THIRD_ID,
            },
            type: WebpageNodeType.Columns,
          },
        ],
        elementId: "",
        id: TEST_SECTION_ID,
        tag: HtmlTag.Section,
      },
      type: WebpageNodeType.Section,
    },
  ],
  root: TEST_ROOT,
});

describe.todo("createColumnsDocument");
