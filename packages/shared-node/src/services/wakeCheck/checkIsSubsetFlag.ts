import { SUBSET_FLAGS } from "#src/services/wakeCheck/constants";

export const checkIsSubsetFlag = (arg: string): boolean =>
  SUBSET_FLAGS.some((flag) => arg === flag || arg.startsWith(`${flag}=`));
