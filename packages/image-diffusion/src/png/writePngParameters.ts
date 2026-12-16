import { PNG_IHDR_END, PNG_IHDR_TYPE_OFFSET, PNG_KEYWORD_REGEX } from "#src/constants";
import { createTextChunk } from "#src/png/createTextChunk";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The generation's settings written into a PNG as text chunks straight after its IHDR, where a reader finds them first
export const writePngParameters = (png: Uint8Array, parameters: Record<string, string>): Uint8Array<ArrayBuffer> => {
  const headerType = new TextDecoder().decode(png.subarray(PNG_IHDR_TYPE_OFFSET, PNG_IHDR_TYPE_OFFSET + 4));
  if (headerType !== "IHDR")
    throw new InvalidOperationError(Operation.Create, writePngParameters.name, "its bytes are not a PNG");

  if (!Object.keys(parameters).every((keyword) => PNG_KEYWORD_REGEX.test(keyword)))
    throw new InvalidOperationError(
      Operation.Create,
      writePngParameters.name,
      "a keyword the PNG cannot hold, one to seventy-nine Latin-1 characters",
    );

  const chunks = Object.entries(parameters).map(([keyword, text]) => createTextChunk(keyword, text));
  const chunksLength = chunks.reduce((length, chunk) => length + chunk.byteLength, 0);
  const output = new Uint8Array(png.byteLength + chunksLength);
  output.set(png.subarray(0, PNG_IHDR_END), 0);
  let offset = PNG_IHDR_END;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  output.set(png.subarray(PNG_IHDR_END), offset);
  return output;
};
