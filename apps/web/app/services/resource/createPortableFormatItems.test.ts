import type { PortableFormat } from "#src/models/resource/PortableFormat";

import { PortableFormatKind } from "#src/models/resource/PortableFormatKind";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { createPortableFormatItems } from "#src/services/resource/createPortableFormatItems";
import { describe, expect, test, vi } from "vitest";

const createFormat = (label: string): PortableFormat => ({
  icon: `i-test:${label}`,
  import: vi.fn<() => Promise<void>>(),
  label,
});

describe(createPortableFormatItems, () => {
  test("lists nothing for a resource with no formats", () => {
    expect.hasAssertions();

    expect(createPortableFormatItems("Import", UiIconMeaning.Upload, [], PortableFormatKind.Import)).toStrictEqual([]);
  });

  test("is the command itself for a lone format", () => {
    expect.hasAssertions();

    const [item] = createPortableFormatItems(
      "Import",
      UiIconMeaning.Upload,
      [createFormat("a")],
      PortableFormatKind.Import,
    );

    expect(item?.title).toBe("Import a");
    expect(item?.children).toBeUndefined();
  });

  test("is one group named by its verb for several formats, each child running its own format against its own icon", async () => {
    expect.hasAssertions();

    const csv = createFormat("a");
    const items = createPortableFormatItems(
      "Import",
      UiIconMeaning.Upload,
      [csv, createFormat("")],
      PortableFormatKind.Import,
    );
    const [item] = items;
    await item?.children?.[0]?.onClick?.();

    expect(items).toHaveLength(1);
    expect(item?.title).toBe("Import");
    expect(item?.children?.map(({ icon, title }) => ({ icon, title }))).toStrictEqual([
      { icon: "i-test:a", title: "a" },
      { icon: "i-test:", title: "" },
    ]);
    expect(csv.import).toHaveBeenCalledExactlyOnceWith();
  });
});
