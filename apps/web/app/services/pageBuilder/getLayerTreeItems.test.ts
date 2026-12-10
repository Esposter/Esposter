import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { WEBPAGE_NODE_TYPE_TITLE_MAP } from "#src/services/pageBuilder/constants";
import {
  TEST_NESTED_TEXT_ID,
  TEST_ROOT_TEXT_ID,
  TEST_SECTION_ID,
  TEST_WEBPAGE,
} from "#src/services/pageBuilder/constants.test";
import { getLayerTreeItems } from "#src/services/pageBuilder/getLayerTreeItems";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { describe, expect, test } from "vitest";

describe(getLayerTreeItems, () => {
  test("nests a row under the nearest row one depth up, each labelled by its type's title", () => {
    expect.hasAssertions();

    const textTitle = WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Text];

    expect(getLayerTreeItems(webpageKind, TEST_WEBPAGE)).toStrictEqual([
      {
        children: [{ children: [], id: TEST_NESTED_TEXT_ID, title: textTitle }],
        id: TEST_SECTION_ID,
        title: WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Section],
      },
      { children: [], id: TEST_ROOT_TEXT_ID, title: textTitle },
    ]);
  });
});
