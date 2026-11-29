import { getResult, InvalidOperationError, jsonDateParse, Operation } from "@esposter/shared";
import { z } from "zod";

// The header's object of tensor entries, refused when its text is not a JSON object. The reviver only restores values
// Shaped as a date, which no dtype, shape or offset is
export const readSafetensorsHeader = (text: string): Record<string, unknown> =>
  getResult(() => jsonDateParse(text)).match(
    (header) => {
      const object = z.record(z.string(), z.unknown()).safeParse(header);
      if (!object.success)
        throw new InvalidOperationError(Operation.Read, readSafetensorsHeader.name, "its header is not a JSON object");
      return object.data;
    },
    () => {
      throw new InvalidOperationError(Operation.Read, readSafetensorsHeader.name, "its header is not JSON");
    },
  );
