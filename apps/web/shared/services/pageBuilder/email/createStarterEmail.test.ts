import { createStarterEmail } from "#shared/services/pageBuilder/email/createStarterEmail";
import { readStarterEmail } from "#shared/services/pageBuilder/email/readStarterEmail";
import { describe, expect, test } from "vitest";

describe(createStarterEmail, () => {
  test("begins an email from the starter document", () => {
    expect.hasAssertions();

    const email = createStarterEmail();

    // Each parse mints the nodes' ids, so the starter is compared by the types of its top-level nodes
    expect(email.content.map(({ type }) => type)).toStrictEqual(readStarterEmail().content.map(({ type }) => type));
    expect(email.root).toStrictEqual(readStarterEmail().root);
  });
});
