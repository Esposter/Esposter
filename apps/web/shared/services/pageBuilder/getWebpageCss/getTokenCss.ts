import type { WebpageRootProps } from "#shared/models/pageBuilder/WebpageRootProps";

// The page's colour tokens as custom properties on the root, which a node's style names rather than copying their value
export const getTokenCss = (tokens: WebpageRootProps["tokens"]): string => {
  const declarations = Object.entries(tokens).map(([name, value]) => `  --${name}: ${value};`);
  return declarations.length === 0 ? "" : `:root {\n${declarations.join("\n")}\n}`;
};
