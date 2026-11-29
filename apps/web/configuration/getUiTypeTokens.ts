// The library's type: five utilities, four sizes and the lede, each read from the style tier with its face and weight.
// Each reads a face token, so the readable-text setting swaps the tokens and no component knows about it; every size
// Above the body is a heading, in the heading face, weight and colour. The lede is the heading's size set as body text,
// And sets no colour, so it reads the text colour it sits in and `text-muted` can quiet it: the line under a heading or
// A card's title, larger than the body
export const getUiTypeTokens = (
  size: string,
  fontFamily = "var(--ui-font-heading)",
  fontWeight = "var(--ui-weight-heading)",
) => ({
  "font-family": fontFamily,
  "font-size": `var(--ui-text-${size})`,
  "font-weight": fontWeight,
  "line-height": "1.2",
});
