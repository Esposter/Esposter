import { readFileHead } from "#src/services/genshinParity/reference/readFileHead";
import { sniffExtension } from "#src/services/genshinParity/reference/sniffExtension";
import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { stat } from "node:fs/promises";

// A file read for storing: its size, its hash, and the extension its bytes sniff as. The size is a stat, and the sniff
// Reads only the file's head. The hash streams the whole file once, so the file is read in Full here and again by the
// Upload that follows. Memory is one stream chunk whatever the file's size.
export const packPathObject = async (path: string): Promise<{ bytes: number; extension: string; sha256: string }> => {
  const [{ size }, head, sha256] = await Promise.all([stat(path), readFileHead(path), getFileSha256(path)]);
  return { bytes: size, extension: sniffExtension(head), sha256 };
};
