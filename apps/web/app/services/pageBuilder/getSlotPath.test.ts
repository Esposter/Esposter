import { TEST_ID, TEST_OTHER_ID } from "#shared/services/pageBuilder/constants.test";
import { createColumnsDocument } from "#src/services/pageBuilder/createColumnsDocument.test";
import { getSlotPath } from "#src/services/pageBuilder/getSlotPath";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { describe, expect, test } from "vitest";

describe(getSlotPath, () => {
  const TEST_DOCUMENT = createColumnsDocument([TEST_ID, TEST_OTHER_ID]);

  test("a slot in the root is named the page", () => {
    expect.hasAssertions();

    expect(getSlotPath(webpageKind, TEST_DOCUMENT, "/content")).toBe("The page");
  });

  test("a slot under a second column is named by its position", () => {
    expect.hasAssertions();

    expect(getSlotPath(webpageKind, TEST_DOCUMENT, "/content/0/props/children/0/props/children/1/props/children")).toBe(
      "Section › Columns › Column 2",
    );
  });
});
