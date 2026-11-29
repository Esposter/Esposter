// @vitest-environment nuxt
import { MAX_EMAIL_NODES } from "#shared/services/pageBuilder/email/constants";
import { emailBodyChildrenSchema } from "#shared/services/pageBuilder/email/emailBodyChildrenSchema";
import { emailRegistry } from "#shared/services/pageBuilder/email/emailRegistry";
import { noteRichText } from "#shared/services/pageBuilder/email/noteRichText";
import { useImportEmailSource } from "#src/composables/emailEditor/useImportEmailSource";
import { emailKind } from "#src/services/pageBuilder/emailKind";
import { useAlertStore } from "#src/store/alert";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { usePageBuilderHistoryStore } from "#src/store/pageBuilder/history";
import { MjmlNodeType, parseMjmlDocument } from "mjml-blocks";
import { v7 } from "uuid";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("uuid"), async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, v7: vi.fn<() => string>(actual.v7) };
});

describe(useImportEmailSource, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const TEST_EXISTING_SOURCE =
    "<mjml><mj-body><mj-section><mj-column><mj-text></mj-text></mj-column></mj-section></mj-body></mjml>";
  const TEST_IMPORTED_SOURCE =
    "<mjml><mj-body><mj-section><mj-column><mj-button></mj-button></mj-column></mj-section></mj-body></mjml>";
  const TEST_INCLUDE_SOURCE = '<mjml><mj-head><mj-include path="a"></mj-include></mj-head><mj-body></mj-body></mjml>';
  const setupEmail = () => {
    const result = parseMjmlDocument(
      TEST_EXISTING_SOURCE,
      emailRegistry,
      emailBodyChildrenSchema,
      noteRichText,
      MAX_EMAIL_NODES,
    );
    if (!result.success) throw new Error("the test email should parse");

    const resourceId = v7();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(resourceId, emailKind, result.data);
    return { existingDocument: result.data, resourceId };
  };

  test("importing MJML replaces the email", () => {
    expect.hasAssertions();

    const { existingDocument, resourceId } = setupEmail();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getEmailDocument } = pageBuilderDocumentStore;
    const pageBuilderHistoryStore = usePageBuilderHistoryStore();
    const { undo } = pageBuilderHistoryStore;
    const { importEmailSource } = useImportEmailSource();
    // Every node the import reads is minted an id, and the parser refuses a repeated one, so each mint is handed its
    // Own in turn
    const sectionId = v7();
    const columnId = v7();
    const buttonId = v7();
    vi.mocked<() => string>(v7)
      .mockReturnValueOnce(sectionId)
      .mockReturnValueOnce(columnId)
      .mockReturnValueOnce(buttonId);
    const isImported = importEmailSource(resourceId, TEST_IMPORTED_SOURCE);

    expect(isImported).toBe(true);
    expect(getEmailDocument(resourceId)?.content).toStrictEqual([
      {
        props: {
          children: [
            {
              props: { children: [{ props: { content: "", id: buttonId }, type: MjmlNodeType.Button }], id: columnId },
              type: MjmlNodeType.Column,
            },
          ],
          id: sectionId,
        },
        type: MjmlNodeType.Section,
      },
    ]);

    undo(resourceId);

    expect(getEmailDocument(resourceId)).toStrictEqual(existingDocument);
  });

  test("an import that does not fit leaves the email as it was", () => {
    expect.hasAssertions();

    const { existingDocument, resourceId } = setupEmail();
    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getEmailDocument } = pageBuilderDocumentStore;
    const { importEmailSource } = useImportEmailSource();
    const isImported = importEmailSource(resourceId, TEST_INCLUDE_SOURCE);

    expect(isImported).toBe(false);
    expect(getEmailDocument(resourceId)).toStrictEqual(existingDocument);
    expect(alerts.value.map(({ text }) => text)).toStrictEqual([
      'Could not import the MJML: Unrecognized key: "<mj-include>"',
    ]);
  });
});
