import { getJsonByteSize } from "#server/services/resource/getJsonByteSize";

export const getMemberSizes = (members: [string, unknown][]) =>
  Object.fromEntries(members.map(([key, member]) => [key, getJsonByteSize(member)]));
