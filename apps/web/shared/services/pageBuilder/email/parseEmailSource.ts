import { MAX_EMAIL_NODES } from "#shared/services/pageBuilder/email/constants";
import { emailRegistry } from "#shared/services/pageBuilder/email/emailRegistry";
import { emailSchemas } from "#shared/services/pageBuilder/email/emailSchemas";
import { noteRichText } from "#shared/services/pageBuilder/email/noteRichText";
import { parseMjmlDocument } from "mjml-blocks";

// The one reading of an MJML source by the email's types, so a source is read the same way wherever it is: the field's
// Check and the import, the starter, and the tests
export const parseEmailSource = (source: string) =>
  parseMjmlDocument(source, emailRegistry, emailSchemas.bodyChildrenSchema, noteRichText, MAX_EMAIL_NODES);
