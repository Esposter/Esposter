import { EmailEditor } from "#shared/models/emailEditor/data/EmailEditor";
import { readStarterEmail } from "#shared/services/pageBuilder/email/readStarterEmail";

// The email a new one begins from, and the placeholder a store holds before its first load. An editor read back from
// Saved content never calls it, so the starter's MJML reader stays off the path every saved email is loaded through
export const createStarterEmail = () => new EmailEditor(readStarterEmail());
