import { CUBE_FACE_COUNT, CUBE_PIXEL_BYTES } from "#src/services/genshinAssets/cubeMaps/constants";

// What writes a cube map's pixels, in the C# `runStudioScript` runs: it opens the block, reads the cube's record for
// Its size, its format and where its faces are streamed from, and decodes each face's first level into the output, the
// Six one after another, blue first and each with its alpha. A cube a surface is seen through is BC6H, in linear light
// Held at white, and one a lamp shines through is colours, or alpha alone over white
export const CUBE_MAPS_DEFINITION = `using System;
using System.IO;
using System.Text;
using AnimeStudio;
public static class CubeMaps {
  static bool Decode(TextureFormat format, ReadOnlySpan<byte> face, int width, int height, Span<byte> pixels) {
    if (format == TextureFormat.BC6H) return Texture2DDecoder.TextureDecoder.DecodeBC6(face, width, height, pixels);
    if (format == TextureFormat.DXT1) return Texture2DDecoder.TextureDecoder.DecodeDXT1(face, width, height, pixels);
    if (format != TextureFormat.Alpha8 && format != TextureFormat.RGB24) return false;
    for (int pixel = 0; pixel < width * height; pixel++)
      for (int channel = 0; channel < 4; channel++)
        pixels[pixel * 4 + channel] = format == TextureFormat.Alpha8
          ? (channel == 3 ? face[pixel] : (byte)255)
          : (channel == 3 ? (byte)255 : face[pixel * 3 + 2 - channel]);
    return true;
  }
  public static void Write(string block, string file, long pathId, string output) {
    var manager = new AssetsManager { Game = GameManager.GetGame(GameType.GI), Silent = true, SkipProcess = true };
    manager.LoadFiles(new[] { block }, false);
    foreach (var assets in manager.assetsFileList) {
      if (assets.fileName.ToLowerInvariant() != file) continue;
      foreach (var entry in assets.m_Objects) {
        if (entry.m_PathID != pathId) continue;
        var reader = new ObjectReader(assets.reader, assets, entry, manager.Game);
        reader.Reset();
        var record = reader.ReadBytes((int)entry.byteSize);
        int fields = (4 + BitConverter.ToInt32(record, 0) + 3) & ~3;
        int width = BitConverter.ToInt32(record, fields + 8);
        int height = BitConverter.ToInt32(record, fields + 12);
        int faceBytes = BitConverter.ToInt32(record, fields + 16);
        var format = (TextureFormat)BitConverter.ToInt32(record, fields + 20);
        int stream = Encoding.ASCII.GetString(record).IndexOf("archive:/");
        string path = Encoding.ASCII.GetString(record, stream, BitConverter.ToInt32(record, stream - 4));
        var resource = new ResourceReader(path, assets, BitConverter.ToUInt32(record, stream - 12), BitConverter.ToUInt32(record, stream - 8));
        var data = resource.GetData();
        int decodedBytes = width * height * ${CUBE_PIXEL_BYTES};
        var decoded = new byte[decodedBytes * ${CUBE_FACE_COUNT}];
        for (int face = 0; face < ${CUBE_FACE_COUNT}; face++)
          if (!Decode(format, new ReadOnlySpan<byte>(data, face * faceBytes, faceBytes), width, height, new Span<byte>(decoded, face * decodedBytes, decodedBytes)))
            throw new InvalidDataException("cube map " + pathId + " is " + format + ", which this does not read");
        File.WriteAllBytes(output, decoded);
        return;
      }
    }
    throw new FileNotFoundException("no cube map " + pathId + " in " + file);
  }
}`;
