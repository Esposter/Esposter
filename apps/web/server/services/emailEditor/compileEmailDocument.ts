import type { RenderContext } from "#shared/models/pageBuilder/RenderContext";
import type { MjmlDocument } from "mjml-blocks";

import { EmailValidationLevel } from "#shared/models/pageBuilder/EmailValidationLevel";
import { emailRegistry } from "#shared/services/pageBuilder/email/emailRegistry";
import { getResultAsync } from "@esposter/shared";
import { renderMjmlDocument } from "mjml-blocks";

// An email document in MJML's JSON form, compiled to HTML under strict validation, so markup MJML would reject is
// Refused with the validator's own message rather than sent. MJML is loaded by the first compile: it carries a minifier
// And the TypeScript compiler, which would otherwise be parsed as the Worker starts, against its startup limit
export const compileEmailDocument = (document: MjmlDocument, context: RenderContext) =>
  getResultAsync(async () => {
    // oxlint-disable-next-line selector-ban/no-restricted-syntax -- exception: a heavy split, MJML out of startup
    const { default: mjml2html } = await import("mjml");
    return mjml2html(renderMjmlDocument(document, emailRegistry, { context, isStampingIds: false }), {
      validationLevel: EmailValidationLevel.Strict,
    });
  }).map(({ html }) => html);
