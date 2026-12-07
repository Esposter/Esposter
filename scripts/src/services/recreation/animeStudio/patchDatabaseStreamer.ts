import { replaceCounted } from "#src/services/recreation/animeStudio/replaceCounted";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One exact edit: the search must occur `expected` times at the pinned commit, so a bumped commit fails here
type StreamerEdit = [search: string, replacement: string, expected: number];

// The database decoder reads a Genshin clip's lowest importance tier through a streamer, which the managed reader
// Passes as null, while the clip's bulk is appended to the database, where the decoder never reads it. The bulk is
// Kept apart and passed as the streamer, copied aligned as the other inputs are. A clip with no bulk, and the MHY and
// ZZZ readers, still pass null
const patchFile = (path: string, edits: StreamerEdit[]): void => {
  const source = readFileSync(path, "utf8");
  // The tree's text is CRLF where it is checked out with git's text=auto, so the edits match LF and the file keeps its
  // Own line endings
  const lineEnding = source.includes("\r\n") ? "\r\n" : "\n";
  const patched = edits.reduce(
    (text, [search, replacement, expected]) => replaceCounted(text, path, search, replacement, expected),
    source.replaceAll("\r\n", "\n"),
  );
  writeFileSync(path, patched.replaceAll("\n", lineEnding));
};

export const patchDatabaseStreamer = (animeStudioDirectory: string): void => {
  patchFile(join(animeStudioDirectory, "AnimeStudio.Utility", "ACL", "ACL.cs"), [
    [
      "public static void DecompressTracks(byte[] data, byte[] db, out float[] values, out float[] times, bool isZZZ = false)",
      "public static void DecompressTracks(byte[] data, byte[] db, byte[] bulk, out float[] values, out float[] times, bool isZZZ = false)",
      1,
    ],
    [
      "            // as long as m_ClipData is passed to the DB dll without the rest it should be fine\n            // m_databaseData doesn't seem to be used. For now\n            var streamer = IntPtr.Zero;\n",
      "            // The bulk is the streamer the lowest tier reads through, copied aligned as the other inputs are\n            var streamer = AlignAndCopyData(bulk, out var bulkBasePtr);\n",
      1,
    ],
    [
      "            Marshal.FreeHGlobal(dbPtr);\n",
      "            Marshal.FreeHGlobal(dbPtr);\n            Marshal.FreeHGlobal(bulkBasePtr);\n",
      1,
    ],
  ]);
  patchFile(join(animeStudioDirectory, "AnimeStudio.Utility", "ACL", "ACLExtensions.cs"), [
    [
      "DBACL.DecompressTracks(giaclClip.m_ClipData, giaclClip.m_DatabaseData, out values, out times);",
      "DBACL.DecompressTracks(giaclClip.m_ClipData, giaclClip.m_DatabaseData, giaclClip.m_BulkData, out values, out times);",
      1,
    ],
    [
      "DBACL.DecompressTracks(mhyaclClip.m_ClipData, mhyaclClip.m_databaseData, out values, out times, true);",
      "DBACL.DecompressTracks(mhyaclClip.m_ClipData, mhyaclClip.m_databaseData, null, out values, out times, true);",
      1,
    ],
  ]);
  patchFile(join(animeStudioDirectory, "AnimeStudio", "Classes", "AnimationClip.cs"), [
    [
      "        public byte[] m_ClipData;\n        public byte[] m_DatabaseData;\n",
      "        public byte[] m_ClipData;\n        public byte[] m_DatabaseData;\n        public byte[] m_BulkData;\n",
      1,
    ],
    [
      "                        using var ms = new MemoryStream();\n                        ms.Write(aclClip.m_DatabaseData);\n\n                        ms.Write(resourceReader.GetData());\n                        ms.AlignStream();\n\n                        aclClip.m_DatabaseData = ms.ToArray();\n",
      "                        aclClip.m_BulkData = resourceReader.GetData();\n",
      1,
    ],
  ]);
};
