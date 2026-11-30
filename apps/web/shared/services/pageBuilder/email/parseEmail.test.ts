import { MAX_EMAIL_NODES } from "#shared/services/pageBuilder/email/constants";
import { emailRegistry } from "#shared/services/pageBuilder/email/emailRegistry";
import { emailSchemas } from "#shared/services/pageBuilder/email/emailSchemas";
import { noteRichText } from "#shared/services/pageBuilder/email/noteRichText";
import { parseMjmlDocument } from "mjml-blocks";
import { describe } from "vitest";

// The email an MJML source parses to, for a suite that renders or exports one
export const parseEmail = (source: string) => {
  const result = parseMjmlDocument(
    source,
    emailRegistry,
    emailSchemas.bodyChildrenSchema,
    noteRichText,
    MAX_EMAIL_NODES,
  );
  if (!result.success) throw new Error("the test email should parse");

  return result.data;
};

describe.todo("parseEmail");
