import { getUiTypeTokens } from "#configuration/getUiTypeTokens";

export const getUiTypeUtility = (
  size: string,
  fontFamily = "var(--ui-font-heading)",
  color = "var(--ui-heading-color)",
  fontWeight = "var(--ui-weight-heading)",
) => ({ color, ...getUiTypeTokens(size, fontFamily, fontWeight) });
