import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

// Writes the file at source, gzipped, to destination. The page unzips it with the browser's own gzip stream
export const gzipFile = async (source: string, destination: string): Promise<void> => {
  await pipeline(createReadStream(source), createGzip({ level: 9 }), createWriteStream(destination));
};
