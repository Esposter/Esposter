import { is, SQL } from "drizzle-orm";

export const getWhere = (config: Record<string, unknown> | undefined): SQL | undefined => {
  const where = config?.where;
  return is(where, SQL) ? where : undefined;
};
