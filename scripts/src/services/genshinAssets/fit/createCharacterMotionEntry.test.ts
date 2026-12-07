import type { DecodedClip } from "#src/models/genshinAssets/shared/DecodedClip";
import type { DecodedCurve } from "#src/models/genshinAssets/shared/DecodedCurve";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { createCharacterMotionEntry } from "#src/services/genshinAssets/fit/createCharacterMotionEntry";
import { readSkeletonPaths } from "#src/services/genshinAssets/interface/readSkeletonPaths";
import { readComponentClips } from "#src/services/genshinAssets/shared/readComponentClips";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { readVouchedProvenance } from "#src/services/provenance/readVouchedProvenance";
import { characterMotionRecordSchema } from "genshin-world/definitions";
import { describe, expect, test, vi } from "vitest";

const { readComponentClipsMock, readGameVersionMock, readSkeletonPathsMock, readVouchedProvenanceMock } = vi.hoisted(
  () => ({
    readComponentClipsMock: vi.fn<() => Promise<unknown>>(),
    readGameVersionMock: vi.fn<() => Promise<string>>(),
    readSkeletonPathsMock: vi.fn<() => Promise<string[]>>(),
    readVouchedProvenanceMock: vi.fn<() => Promise<unknown>>(),
  }),
);
vi.mock(import("#src/services/genshinAssets/shared/readComponentClips"), () => ({
  readComponentClips: readComponentClipsMock,
}));
vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({ readGameVersion: readGameVersionMock }));
vi.mock(import("#src/services/genshinAssets/interface/readSkeletonPaths"), () => ({
  readSkeletonPaths: readSkeletonPathsMock,
}));
vi.mock(import("#src/services/provenance/readVouchedProvenance"), () => ({
  readVouchedProvenance: readVouchedProvenanceMock,
}));

describe(createCharacterMotionEntry, () => {
  const BONE = "Bip001 Fixture";
  const CLIP_NAME = "Ani_Fixture_Still";
  const RIG_ROOT = "Bip001 Root";
  const DURATION = 1;
  const FRAME_COUNT = 3;
  const RECORD_KEY = "characters/motion/traveler";
  const createCurve = (property: string, component: string, value: number): DecodedCurve => ({
    component,
    path: BONE,
    pathHash: 1,
    property,
    samples: Array.from({ length: FRAME_COUNT }, () => value),
    type: AssetType.Transform,
  });
  const clip: DecodedClip = {
    curves: [
      createCurve("position", "x", 0),
      createCurve("position", "y", 0),
      createCurve("position", "z", 0),
      createCurve("rotation", "x", 0),
      createCurve("rotation", "y", 0),
      createCurve("rotation", "z", 0),
      createCurve("rotation", "w", 1),
      createCurve("scale", "x", 1),
      createCurve("scale", "y", 1),
      createCurve("scale", "z", 1),
    ],
    duration: DURATION,
    name: CLIP_NAME,
  };

  test("The motion record is published under its component's key and parses against its schema", async () => {
    expect.hasAssertions();

    readComponentClipsMock.mockResolvedValue([clip]);
    // The rig's path to the bone starts above it, as a rig's root does, and the clip's path is the end of that path
    readSkeletonPathsMock.mockResolvedValue([`${RIG_ROOT}/${BONE}`]);
    readGameVersionMock.mockResolvedValue("a");
    readVouchedProvenanceMock.mockResolvedValue({});
    const [key, fit] = createCharacterMotionEntry(DerivedAssetComponent.Traveler);
    const { notes, objects } = await fit({ isDryRun: true });
    const record = characterMotionRecordSchema.parse(objects[key]);

    expect(key).toBe(RECORD_KEY);
    expect(Object.keys(objects)).toStrictEqual([RECORD_KEY]);
    expect(Object.keys(record)).toStrictEqual([CLIP_NAME]);
    expect(record[CLIP_NAME]?.bones[BONE]?.rotation.at(-1)).toStrictEqual([0, 0, 0, 1]);
    expect(notes.some((note) => note.includes("0 naming no rig bone"))).toBe(true);
  });
});
