import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { TEST_ID, TEST_OTHER_ID } from "#shared/services/pageBuilder/constants.test";
import { WEBPAGE_NODE_TYPE_TITLE_MAP } from "#src/services/pageBuilder/constants";
import { TEST_WEBPAGE } from "#src/services/pageBuilder/constants.test";
import { createColumnsDocument } from "#src/services/pageBuilder/createColumnsDocument.test";
import { getNodeTitle } from "#src/services/pageBuilder/getNodeTitle";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { describe, expect, test } from "vitest";

describe(getNodeTitle, () => {
  test("a node with no other node of its type beside it is titled by its type", () => {
    expect.hasAssertions();

    expect(getNodeTitle(webpageKind, TEST_WEBPAGE, ["content", "1"])).toBe(
      WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Text],
    );
  });

  test("a node with others of its type beside it is numbered by its position among them", () => {
    expect.hasAssertions();

    const columnsSegments = ["content", "0", "props", "children", "0", "props", "children"];

    expect(getNodeTitle(webpageKind, createColumnsDocument([TEST_ID, TEST_OTHER_ID]), [...columnsSegments, "0"])).toBe(
      `${WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Column]} 1`,
    );
    expect(getNodeTitle(webpageKind, createColumnsDocument([TEST_ID, TEST_OTHER_ID]), [...columnsSegments, "1"])).toBe(
      `${WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Column]} 2`,
    );
  });

  test("a pointer that names no node has no title", () => {
    expect.hasAssertions();

    expect(getNodeTitle(webpageKind, TEST_WEBPAGE, ["content", "9"])).toBe("");
  });
});
