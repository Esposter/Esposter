import { readHeldBlob } from "#src/services/imageStudio/worker/readHeldBlob";

// A gzipped file the cache holds, unzipped with the browser's own gzip stream into its text
export const readGzippedText = async (url: string): Promise<string> => {
  const blob = await readHeldBlob(url);
  return new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).text();
};
