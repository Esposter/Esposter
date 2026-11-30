import { parseEmailSource } from "#shared/services/pageBuilder/email/parseEmailSource";
import { describe } from "vitest";

// The email an MJML source parses to, for a suite that renders or exports one
export const parseEmail = (source: string) => {
  const result = parseEmailSource(source);
  if (!result.success) throw new Error("the test email should parse");

  return result.data;
};

describe.todo("parseEmail");
