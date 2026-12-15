import type { Compression } from "#src/internal/models/tmx/Compression";
import type { Encoding } from "#src/internal/models/tmx/Encoding";

// The tile data of one layer or chunk as the document wrote it: either an encoded text, or one `<tile>` element per
// Cell in the form Tiled deprecated. `chunked` is set when the data holds chunks, which take the cells instead
export interface TMXDataSource {
  chunked: boolean;
  compression?: Compression | undefined;
  encoding?: Encoding | undefined;
  gids: number[];
  text: string;
}
