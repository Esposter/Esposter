import type { ReadSetJoin } from "#src/models/realtime/ReadSetJoin";

import { toSideSerial } from "#src/services/realtime/toSideSerial";

export const toJoinSerial = ({ joinKind, left, nullFilled, right }: ReadSetJoin) =>
  `${joinKind}:${nullFilled ?? ""}:${toSideSerial(left)}|${toSideSerial(right)}`;
