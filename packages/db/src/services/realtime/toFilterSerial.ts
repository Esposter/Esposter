import type { ReadSetFilter } from "#src/models/realtime/ReadSetFilter";

import { toColumnSerial } from "#src/services/realtime/toColumnSerial";

export const toFilterSerial = ({ column, filterSite, level, occurrence, table }: ReadSetFilter) =>
  `${level}:${occurrence}:${toColumnSerial({ column, table })}@${filterSite}`;
