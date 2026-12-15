// @vitest-environment nuxt
import { TEST_ID, TEST_LANG } from "#shared/services/pageBuilder/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { getFieldInput } from "#src/components/PageBuilder/StylePanel/getFieldInput.test";
import PageBuilderThemePanel from "#src/components/PageBuilder/ThemePanel/Index.vue";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { usePageBuilderHistoryStore } from "#src/store/pageBuilder/history";
import { describe, expect, test } from "vitest";

describe("pageBuilderThemePanel", () => {
  test("an emptied font stack keeps the one it held", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;
    setDocument(TEST_ID, webpageKind, {
      content: [],
      root: { props: { lang: TEST_LANG, tokens: { "font-body": "a" } } },
    });
    const pageBuilderHistoryStore = usePageBuilderHistoryStore();
    const { getUndoLabel } = pageBuilderHistoryStore;

    const component = await mountSuspendedInHost(PageBuilderThemePanel, { props: { resourceId: TEST_ID } });
    await getFieldInput(component, "font-body").setValue("");

    expect(getDocument(TEST_ID)?.root.props.tokens).toStrictEqual({ "font-body": "a" });
    expect(getUndoLabel(TEST_ID)).toBe("");
  });
});
