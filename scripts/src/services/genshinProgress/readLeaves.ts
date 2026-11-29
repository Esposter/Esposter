import { renderConstantOpening, RENDERED_CONSTANT_CLOSING } from "hosted-assets";

// A key is the quoted path a leaf takes after its colon, never a quoted property name such as `"nod-krai": {`
const KEY_REGEX = /: "(?<key>[^"]+)"/gu;

// The body of one key constant, the text between the line that opens it and the line that closes it, as
// `renderConstant` writes them
export const readLeaves = (text: string, name: string): string[] => {
  const escapedOpening = RegExp.escape(renderConstantOpening(name));
  const escapedClosing = RegExp.escape(RENDERED_CONSTANT_CLOSING);
  const pattern = new RegExp(`${escapedOpening}\\n(?<body>[\\s\\S]*?)\\n${escapedClosing}`, "u");
  const body = pattern.exec(text)?.groups?.body ?? "";
  return Array.from(body.matchAll(KEY_REGEX), ({ groups }) => groups?.key ?? "");
};
