import type { RoomMessage } from "@esposter/db-schema";

// The messages as one JSON array, encoded page by page as the archive reads them, so the array is never held whole
export const encodeMessagesJson = async function* (pages: AsyncIterable<RoomMessage[]>): AsyncGenerator<Uint8Array> {
  const encoder = new TextEncoder();
  let separator = "";
  yield encoder.encode("[");
  for await (const page of pages)
    for (const message of page) {
      yield encoder.encode(`${separator}${JSON.stringify(message)}`);
      separator = ",";
    }
  yield encoder.encode("]");
};
