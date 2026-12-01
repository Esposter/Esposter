import type { FileEntity } from "#src/models/streams/FileEntity";

import { fileEntitySchema } from "#src/models/streams/FileEntity";
import { refineMessageSchema } from "#src/services/message/refineMessageSchema";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { z } from "zod";

describe(refineMessageSchema, () => {
  const message = "a";
  const files: FileEntity[] = [
    { filename: "a", hasThumbnail: false, id: v7(), isSpoiler: false, mimetype: "", size: 1 },
  ];

  test("accepts a message or files, alone or together, and refuses a body with neither", () => {
    expect.hasAssertions();

    const schema = refineMessageSchema(
      z.object({ files: fileEntitySchema.array().optional(), message: z.string().optional() }),
    );

    expect(schema.safeParse({}).success).toBe(false);
    expect(schema.safeParse({ message: "" }).success).toBe(false);
    expect(schema.safeParse({ files: [] }).success).toBe(false);
    expect(schema.safeParse({ message }).success).toBe(true);
    expect(schema.safeParse({ files }).success).toBe(true);
    expect(schema.safeParse({ files, message }).success).toBe(true);
  });
});
