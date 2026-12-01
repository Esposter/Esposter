import type { RoomMessage } from "#src/models/realtime/RoomMessage";
import type { UndefinedOnPartial } from "type-fest";
import type { z } from "zod";

import { checkIsBlankText } from "@esposter/shared";

// A body holds text that is not blank, or at least one file. A schema's optional fields parse to `T | undefined`,
// So the constraint takes that shape
export const refineMessageSchema = <
  T extends z.ZodType<UndefinedOnPartial<Partial<Pick<RoomMessage, "files" | "message">>>>,
>(
  schema: T,
): T => schema.refine(({ files, message }) => !checkIsBlankText(message) || (files?.length ?? 0) > 0);
