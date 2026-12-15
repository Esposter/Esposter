import { getContrastRatio } from "#shared/services/pageBuilder/critique/getContrastRatio";
import { CONTRAST_BLACK, CONTRAST_WHITE } from "#src/services/ui/constants";
import { getSrgbColor } from "#src/services/ui/getSrgbColor";

// The black or white hex colour that contrasts more with a six-digit hex fill, so a mark drawn over the fill reads on
// It
export const getContrastingColor = (fill: string): string => {
  const srgbFill = getSrgbColor(fill);
  const blackRatio = getContrastRatio(srgbFill, getSrgbColor(CONTRAST_BLACK));
  const whiteRatio = getContrastRatio(srgbFill, getSrgbColor(CONTRAST_WHITE));

  return blackRatio >= whiteRatio ? CONTRAST_BLACK : CONTRAST_WHITE;
};
