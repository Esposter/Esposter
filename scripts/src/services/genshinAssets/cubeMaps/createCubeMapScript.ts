import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";

import { CUBE_FACE_COUNT, CUBE_PIXEL_BYTES } from "#src/services/genshinAssets/cubeMaps/constants";
import { INSTALLED_BLOCKS_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { quotePowerShell } from "#src/services/shared/quotePowerShell";
import { WINDOWS_ANIMESTUDIO_DIRECTORY } from "@esposter/shared-node/cache";
import { join } from "node:path";

// AnimeStudio's command line exports no cube map, so PowerShell drives its library: it opens the block, reads the
// Cube's record for its size and where its faces are streamed from, and decodes each face's first level (BC6H, the one
// Format the game's cube maps are packed in) into the folder as `<path ID>.bgra`, the six one after another, in linear
// Light held at white. The library reads its keys beside itself, so the application's base is set to its folder
export const createCubeMapScript = (cubes: readonly ResolvedObject[], directory: string): string => `
$ErrorActionPreference = 'Stop'
$studio = ${quotePowerShell(join(WINDOWS_ANIMESTUDIO_DIRECTORY, "bin"))}
[AppContext]::SetData('APP_CONTEXT_BASE_DIRECTORY', "$studio/")
Add-Type -Path "$studio/AnimeStudio.dll", "$studio/Texture2DDecoderWrapper.dll"
Set-Location $studio
[Environment]::CurrentDirectory = $studio
Add-Type -IgnoreWarnings -WarningAction SilentlyContinue -ReferencedAssemblies @("$studio/AnimeStudio.dll", "$studio/Texture2DDecoderWrapper.dll", 'netstandard', 'System.Collections', 'System.Memory', 'System.Runtime') -TypeDefinition @"
using System;
using System.IO;
using System.Text;
using AnimeStudio;
public static class CubeMaps {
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
        int stream = Encoding.ASCII.GetString(record).IndexOf("archive:/");
        string path = Encoding.ASCII.GetString(record, stream, BitConverter.ToInt32(record, stream - 4));
        var resource = new ResourceReader(path, assets, BitConverter.ToUInt32(record, stream - 12), BitConverter.ToUInt32(record, stream - 8));
        var data = resource.GetData();
        int decodedBytes = width * height * ${CUBE_PIXEL_BYTES};
        var decoded = new byte[decodedBytes * ${CUBE_FACE_COUNT}];
        for (int face = 0; face < ${CUBE_FACE_COUNT}; face++)
          if (!Texture2DDecoder.TextureDecoder.DecodeBC6(new ReadOnlySpan<byte>(data, face * faceBytes, faceBytes), width, height, new Span<byte>(decoded, face * decodedBytes, decodedBytes)))
            throw new InvalidDataException("cube map " + pathId + " is not BC6H");
        File.WriteAllBytes(output, decoded);
        return;
      }
    }
    throw new FileNotFoundException("no cube map " + pathId + " in " + file);
  }
}
"@
${cubes
  .map(
    ({ block, file, pathId }) =>
      `[CubeMaps]::Write(${quotePowerShell(join(INSTALLED_BLOCKS_DIRECTORY, block))}, ${quotePowerShell(file)}, ${pathId}, ${quotePowerShell(join(directory, `${pathId}.bgra`))})`,
  )
  .join("\n")}
`;
