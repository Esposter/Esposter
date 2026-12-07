import type { ExportedClipData } from "#src/models/genshinAssets/interface/ExportedClipData";
import type { ExportedGenericBinding } from "#src/models/genshinAssets/interface/ExportedGenericBinding";

// An animation clip as AnimeStudio exports it, as far as its curves are read: its Mecanim clip's streamed, dense and
// Constant curves and its span, and its bindings
export interface ExportedAnimationClip {
  m_ClipBindingConstant: { genericBindings: ExportedGenericBinding[] };
  m_MuscleClip: { m_Clip: { data: ExportedClipData } | ExportedClipData; m_StartTime: number; m_StopTime: number };
  m_Name: string;
}
