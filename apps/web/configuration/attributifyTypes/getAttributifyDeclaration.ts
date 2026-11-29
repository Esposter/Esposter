// Typed `unknown`, because `T & unknown` is `T`: a name never narrows a prop a component declares under the same name
export const getAttributifyDeclaration = (names: string[]) => `interface AttributifyAttributes {
${names.map((name) => `  ${JSON.stringify(name)}?: unknown;`).join("\n")}
}

declare module "vue" {
  interface AllowedComponentProps extends AttributifyAttributes {}
  interface HTMLAttributes extends AttributifyAttributes {}
  interface SVGAttributes extends AttributifyAttributes {}
}

export {};
`;
