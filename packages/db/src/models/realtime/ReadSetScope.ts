import type { ReadSetColumn } from "#src/models/realtime/ReadSetColumn";

// A scope fact: a scope column the read tests against one value, secret when the column is a bearer secret
export interface ReadSetScope extends ReadSetColumn {
  isSecret?: true;
  value: unknown;
}
