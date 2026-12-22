import { parseWholeCount } from "#src/services/shared/parseWholeCount";

export const parseScreenSize = ({ height, width }: { height: string; width: string }) => ({
  height: parseWholeCount(height, "height", 1),
  width: parseWholeCount(width, "width", 1),
});
