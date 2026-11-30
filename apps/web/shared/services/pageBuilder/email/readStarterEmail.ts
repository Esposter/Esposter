import { parseEmailSource } from "#shared/services/pageBuilder/email/parseEmailSource";
import { STARTER_EMAIL_SOURCE } from "#shared/services/pageBuilder/email/starterEmailSource";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The document a new email is written from, read back from the MJML it is written in. The starter is ours, so a failure
// To read it is a broken build, which the starter's own test catches before it ships
export const readStarterEmail = () => {
  const result = parseEmailSource(STARTER_EMAIL_SOURCE);
  if (!result.success)
    throw new InvalidOperationError(
      Operation.Read,
      readStarterEmail.name,
      "The starter email does not read back as an email",
    );

  return result.data;
};
