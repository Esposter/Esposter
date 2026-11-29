import { NO_ROW_VERSION } from "@esposter/db-schema";

// The version a row is held at, or the placeholder version a row that carries none is below every version at
export const getVersion = (row: object): number => {
  const version: unknown = Reflect.get(row, "version");
  return typeof version === "number" ? version : NO_ROW_VERSION;
};
