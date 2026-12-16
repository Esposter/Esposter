import { patchFile } from "#src/services/recreation/animeStudio/patchFile";
import { join } from "node:path";

// The Leviathan decoder keeps each match's offset as a size_t, so its copy source, dst + offset, wraps for every
// Backward match. That overflow is undefined: the optimizer may move a copy's load above the store of the copy before
// It, reading a stale byte. Windows' build never reads one, so the offset is signed.
export const patchOozSignedOffsets = (oozDirectory: string): void => {
  const path = join(oozDirectory, "kraken.cpp");
  patchFile(path, [
    ["size_t last_offset", "ptrdiff_t last_offset", 12],
    ["  size_t offset = -8;\n", "  ptrdiff_t offset = -8;\n", 1],
  ]);
};
