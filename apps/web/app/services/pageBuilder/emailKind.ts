import type { EmailKind } from "#src/models/pageBuilder/EmailKind";

import { EMAIL_NODE_TYPE_TITLE_MAP } from "#shared/services/pageBuilder/email/constants";
import { createEmailNode } from "#shared/services/pageBuilder/email/createEmailNode";
import { emailDocumentSchema } from "#shared/services/pageBuilder/email/emailDocumentSchema";
import { emailNodeChildren } from "#shared/services/pageBuilder/email/emailNodeChildren";
import { emailRegistry } from "#shared/services/pageBuilder/email/emailRegistry";
import { emailRootFormSchema } from "#shared/services/pageBuilder/email/emailRootFormSchema";
import { emailSchemas } from "#shared/services/pageBuilder/email/emailSchemas";
import { PageBuilderEditor } from "#src/models/pageBuilder/PageBuilderEditor";
import { EMAIL_NODE_TYPE_ICON_MAP, EMAIL_PALETTE_CATEGORIES } from "#src/services/pageBuilder/email/constants";
import { MjmlNodeType } from "mjml-blocks";

export const emailKind: EmailKind = {
  children: emailNodeChildren,
  createNode: createEmailNode,
  documentSchema: emailDocumentSchema,
  editor: PageBuilderEditor.Email,
  icons: EMAIL_NODE_TYPE_ICON_MAP,
  nodeSchema: emailSchemas.nodeSchema,
  paletteCategories: EMAIL_PALETTE_CATEGORIES,
  registry: emailRegistry,
  rootFormSchema: emailRootFormSchema,
  textType: MjmlNodeType.Text,
  titles: EMAIL_NODE_TYPE_TITLE_MAP,
};
