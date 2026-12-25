import { props } from "#src/components/Archive/Screen/Index.fixture";
import ArchiveScreen from "#src/components/Archive/Screen/Index.vue";
import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";

// Whether the screen, opened on its first entry, hangs that entry's weapon once it is ready
const checkIsWeaponHung = async (openEntryIds: readonly number[]) => {
  const { promise, resolve } = Promise.withResolvers<void>();
  const { container } = await render(ArchiveScreen, {
    props: { ...props, onReady: resolve, progressMap: new Map([[ArchiveSection.Equipment, new Set(openEntryIds)]]) },
  });
  await promise;
  return Boolean(container.querySelector(".picked-weapon canvas"));
};

describe("archiveScreen", () => {
  const [openEntry, lockedEntry] = props.sectionEntriesMap[ArchiveSection.Equipment];

  test("an open weapon's tile draws the weapon, and a locked one's draws none", async () => {
    expect.hasAssertions();

    assert.exists(openEntry);
    assert.exists(lockedEntry);

    const { container } = await render(ArchiveScreen, {
      props: { ...props, progressMap: new Map([[ArchiveSection.Equipment, new Set([openEntry.id])]]) },
    });
    const tiles = container.querySelectorAll(".tile");
    const paths = takeOne([...tiles]).querySelectorAll(".art path");

    // The locked weapon's art is read too, so only its entry keeps it off the tile
    expect(props.weaponIdArtMap.has(lockedEntry.id)).toBe(true);
    expect(Array.from(paths, (path) => path.getAttribute("d"))).toStrictEqual(
      props.weaponIdArtMap.get(openEntry.id)?.map(({ path }) => path),
    );
    expect(takeOne([...tiles], 1).querySelector(".art")).toBeNull();
  });

  test("the picked weapon hangs at the right once its entry is open, and a locked one hangs nothing", async () => {
    expect.hasAssertions();

    assert.exists(openEntry);

    // The first entry is the one picked as the screen opens
    await expect(checkIsWeaponHung([openEntry.id])).resolves.toBe(true);
    await expect(checkIsWeaponHung([])).resolves.toBe(false);
  });
});
