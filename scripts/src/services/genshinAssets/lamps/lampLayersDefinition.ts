import { SerializedClassId } from "#src/services/genshinAssets/lamps/SerializedClassId";

// What reads a block's layers, in the C# `runStudioScript` runs: of the files standing at the offsets given, each that
// Holds a light, as the raw bytes of the classes its lamps are read from (`LampLayer`)
export const LAMP_LAYERS_DEFINITION = `using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using AnimeStudio;
public static class LampLayers {
  public static void Write(string block, long[] offsets, string output) {
    var wanted = new HashSet<long>(offsets);
    var manager = new AssetsManager { Game = GameManager.GetGame(GameType.GI), Silent = true, SkipProcess = true };
    manager.LoadFiles(new[] { block }, false);
    var layers = new List<string>();
    foreach (var assets in manager.assetsFileList) {
      if (!wanted.Contains(assets.offset)) continue;
      var objects = new List<string>();
      bool isLit = false;
      foreach (var entry in assets.m_Objects) {
        int classId = (int)entry.classID;
        if (classId == ${SerializedClassId.Light}) isLit = true;
        else if (classId != ${SerializedClassId.GameObject} && classId != ${SerializedClassId.Transform} && classId != ${SerializedClassId.MonoBehaviour}) continue;
        var reader = new ObjectReader(assets.reader, assets, entry, manager.Game);
        reader.Reset();
        string bytes = Convert.ToBase64String(reader.ReadBytes((int)entry.byteSize));
        objects.Add("{\\"bytes\\":\\"" + bytes + "\\",\\"classId\\":" + classId + ",\\"pathId\\":\\"" + entry.m_PathID + "\\"}");
      }
      if (isLit) layers.Add("{\\"file\\":\\"" + assets.fileName.ToLowerInvariant() + "\\",\\"objects\\":[" + string.Join(",", objects) + "]}");
    }
    File.WriteAllText(output, "[" + string.Join(",", layers) + "]");
  }
}`;
