// @vitest-environment nuxt
import { useImageStudioLoras } from "#src/composables/imageStudio/useImageStudioLoras";
import { readLoraFile } from "#src/services/imageStudio/readLoraFile";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/imageStudio/readLoraFile"), () => ({ readLoraFile: vi.fn<typeof readLoraFile>() }));

describe(useImageStudioLoras, () => {
  // Two picks in flight at once would each append as its own file finished reading, so a LoRA could land out of the
  // Order it was picked in
  test("a pick made while an earlier one is still reading lands after it", async () => {
    expect.hasAssertions();

    const mapping = { layers: [], skipped: [] };
    const firstRead = Promise.withResolvers<typeof mapping>();
    vi.mocked(readLoraFile).mockReturnValueOnce(firstRead.promise).mockResolvedValueOnce(mapping);
    const { add, loras } = useImageStudioLoras();

    const first = add([new File([], "first.safetensors")]);
    const second = add([new File([], "second.safetensors")]);
    firstRead.resolve(mapping);
    await Promise.all([first, second]);

    expect(loras.value.map(({ name }) => name)).toStrictEqual(["first.safetensors", "second.safetensors"]);
  });
});
