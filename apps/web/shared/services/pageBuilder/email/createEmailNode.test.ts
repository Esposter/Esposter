import { EmailNodeType } from "#shared/models/pageBuilder/EmailNodeType";
import { createEmailNode } from "#shared/services/pageBuilder/email/createEmailNode";
import { emailSchemas } from "#shared/services/pageBuilder/email/emailSchemas";
import { MjmlNodeType } from "mjml-blocks";
import { describe, expect, test } from "vitest";

describe(createEmailNode, () => {
  test.each([...Object.values(EmailNodeType), ...Object.values(MjmlNodeType)])(
    "a fresh %s parses under the email node schema",
    (type) => {
      expect.hasAssertions();

      const node = createEmailNode(type, "node-id");

      expect(emailSchemas.nodeSchema.safeParse(node).success).toBe(true);
      expect(node.type).toBe(type);
      expect(node.props.id).toBe("node-id");
    },
  );
});
