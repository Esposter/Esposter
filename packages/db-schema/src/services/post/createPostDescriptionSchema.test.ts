import { createPostDescriptionSchema } from "#src/services/post/createPostDescriptionSchema";
import { describe, expect, test } from "vitest";
import { z } from "zod";

describe(createPostDescriptionSchema, () => {
  test("refuses a required description whose markup shows no text, and accepts one that shows some", () => {
    expect.hasAssertions();

    const schema = createPostDescriptionSchema(z.string(), 1);

    expect(schema.safeParse("<p></p>").success).toBe(false);
    expect(schema.safeParse("<p> </p>").success).toBe(false);
    expect(schema.safeParse("<p>a</p>").success).toBe(true);
    expect(createPostDescriptionSchema(z.string(), 0).safeParse("<p></p>").success).toBe(true);
  });
});
