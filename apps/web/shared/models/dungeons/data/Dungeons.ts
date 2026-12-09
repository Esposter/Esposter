import type { Save } from "#shared/models/dungeons/data/Save";
import type { ToData } from "@esposter/shared";

import { saveSchema } from "#shared/models/dungeons/data/Save";
import { settingsSchema } from "#shared/models/dungeons/data/settings/Settings";
import { AItemEntity, aItemEntitySchema } from "#shared/models/entity/AItemEntity";
import { getInitialSettings } from "#shared/services/dungeons/data/settings/Settings";
import { z } from "zod";

export class Dungeons extends AItemEntity {
  save?: Save | undefined;
  settings = getInitialSettings();

  constructor(init?: Partial<Dungeons>) {
    super();
    Object.assign(this, init);
  }
}

export const dungeonsSchema = z.object({
  ...aItemEntitySchema.shape,
  save: saveSchema.optional(),
  settings: settingsSchema,
}) satisfies z.ZodType<ToData<Dungeons>>;
