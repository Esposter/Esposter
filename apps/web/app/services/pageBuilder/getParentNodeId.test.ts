import { TEST_ID, TEST_THIRD_ID } from "#shared/services/pageBuilder/constants.test";
import { TEST_SECTION_ID } from "#src/services/pageBuilder/constants.test";
import { createColumnsDocument } from "#src/services/pageBuilder/createColumnsDocument.test";
import { getParentNodeId } from "#src/services/pageBuilder/getParentNodeId";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { describe, expect, test } from "vitest";

describe(getParentNodeId, () => {
  test("the parent of a nested node is its container, and a root node's parent is the page", () => {
    expect.hasAssertions();

    const document = createColumnsDocument([TEST_ID]);

    expect(getParentNodeId(webpageKind, document, TEST_ID)).toBe(TEST_THIRD_ID);
    expect(getParentNodeId(webpageKind, document, TEST_SECTION_ID)).toBe("");
  });

  test("a node the document does not hold has no parent", () => {
    expect.hasAssertions();

    expect(getParentNodeId(webpageKind, createColumnsDocument([TEST_ID]), "-1")).toBeUndefined();
  });
});
