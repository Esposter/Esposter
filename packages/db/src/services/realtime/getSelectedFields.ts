import { getStatementConfig } from "#src/services/realtime/getStatementConfig";
import { checkIsRecord } from "@esposter/shared";

export const getSelectedFields = (statement: unknown): Record<string, unknown> => {
  const fields = getStatementConfig(statement)?.fields;
  return checkIsRecord(fields) ? fields : {};
};
