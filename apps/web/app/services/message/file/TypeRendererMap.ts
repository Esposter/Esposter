import { MimeType } from "#shared/models/file/MimeType";
import { MimeCategory } from "@esposter/db-schema";

export const TypeRendererMap: Record<string, Component> = {
  [MimeCategory.Audio]: defineAsyncComponent(() => import("#src/components/Message/Model/FileRenderer/Audio.vue")),
  [MimeCategory.Image]: defineAsyncComponent(() => import("#src/components/Message/Model/FileRenderer/Image.vue")),
  [MimeType.Pdf]: defineAsyncComponent(() => import("#src/components/Message/Model/FileRenderer/Pdf.vue")),
  [MimeCategory.Video]: defineAsyncComponent(() => import("#src/components/Message/Model/FileRenderer/Video.vue")),
};
