export const appendStyle = (style: string | undefined, declarations: string): string =>
  style ? `${style}; ${declarations}` : declarations;
