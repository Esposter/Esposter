import type { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import type { ItemEntityType } from "@esposter/shared";

import { ANamedItemEntity, aNamedItemEntitySchema } from "#shared/models/entity/ANamedItemEntity";
import { descriptionSchema } from "#shared/models/entity/Description";
import { MAX_RESOURCE_CONTENT_SIZE } from "#shared/services/resource/constants";
import { RESERVED_RECORD_KEY } from "@esposter/shared";
import { z } from "zod";

export abstract class AColumn<TColumnType extends ColumnType = ColumnType>
  extends ANamedItemEntity
  implements ItemEntityType<TColumnType>
{
  description = "";
  isHidden = false;
  size = 0;
  readonly sourceName: string = "";
  abstract readonly type: TColumnType;

  constructor(init?: Partial<AColumn<TColumnType>>) {
    super();
    Object.assign(this, init);
  }
}

export const createAColumnSchema = <T extends z.ZodType<ColumnType>>(typeSchema: T) =>
  z.object({
    ...aNamedItemEntitySchema.shape,
    ...descriptionSchema.shape,
    isHidden: z.boolean(),
    name: aNamedItemEntitySchema.shape.name.refine((name) => name !== RESERVED_RECORD_KEY, {
      error: `A column cannot be named ${RESERVED_RECORD_KEY}`,
    }),
    size: z.int().nonnegative(),
    sourceName: z.string().max(MAX_RESOURCE_CONTENT_SIZE).readonly(),
    type: typeSchema.readonly(),
  });
