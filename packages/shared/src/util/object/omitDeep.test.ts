import { omitDeep } from "#src/util/object/omitDeep";
import { describe, expect, test } from "vitest";
import { reactive } from "vue";

describe(omitDeep, () => {
  const clickerId = "id";
  const laterDate = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds"));

  // Mirrors the clicker's in-memory state: a class whose fields are its save fields and its ticking counters
  class Clicker {
    boughtBuildings: { amount: number; producedValue: number }[] = [{ amount: 1, producedValue: 2 }];
    createdAt = new Date(0);
    id = clickerId;
    pointCount = 3;
    producedValue = 4;
    updatedAt = laterDate;
  }

  test("omits keys at every depth of plain objects and arrays", () => {
    expect.hasAssertions();

    expect(
      omitDeep(
        {
          boughtBuildings: [{ amount: 5, producedValue: 6 }],
          id: clickerId,
          nested: [[{ pointCount: 2, value: 3 }]],
          pointCount: 4,
        },
        "pointCount",
        "producedValue",
      ),
    ).toStrictEqual({ boughtBuildings: [{ amount: 5 }], id: clickerId, nested: [[{ value: 3 }]] });
  });

  test("keeps Dates as values", () => {
    expect.hasAssertions();

    expect(omitDeep({ createdAt: new Date(0), name: "name", updatedAt: laterDate }, "name", "updatedAt")).toStrictEqual(
      { createdAt: new Date(0) },
    );
  });

  test("keeps Map and Set by reference", () => {
    expect.hasAssertions();

    const map = new Map([["key", 1]]);
    const set = new Set([1]);

    expect(omitDeep({ map, pointCount: 2, set }, "pointCount")).toStrictEqual({ map, set });
  });

  test("keeps null and undefined values", () => {
    expect.hasAssertions();

    expect(omitDeep({ missing: undefined, nothing: null, pointCount: 1 }, "pointCount")).toStrictEqual({
      missing: undefined,
      nothing: null,
    });
  });

  test("walks a null-prototype object", () => {
    expect.hasAssertions();

    expect(omitDeep(Object.assign(Object.create(null), { id: clickerId, pointCount: 2 }), "pointCount")).toStrictEqual({
      id: clickerId,
    });
  });

  test("returns primitives and null unchanged", () => {
    expect.hasAssertions();

    expect(omitDeep("1", "pointCount")).toBe("1");
    expect(omitDeep(null, "pointCount")).toBeNull();
  });

  test("omits the same keys from a reactive state as from its raw state", () => {
    expect.hasAssertions();

    expect(
      omitDeep(reactive({ id: clickerId, pointCount: 2, producedValue: 3 }), "pointCount", "producedValue"),
    ).toStrictEqual({ id: clickerId });
  });

  test("walks a reactive class instance, so its keys are omitted", () => {
    expect.hasAssertions();

    expect(omitDeep(reactive(new Clicker()), "pointCount", "producedValue", "updatedAt")).toStrictEqual({
      boughtBuildings: [{ amount: 1 }],
      createdAt: new Date(0),
      id: clickerId,
    });
  });

  test("walks a class instance inside an array", () => {
    expect.hasAssertions();

    expect(omitDeep({ items: [new Clicker()] }, "pointCount")).toStrictEqual({
      items: [
        {
          boughtBuildings: [{ amount: 1, producedValue: 2 }],
          createdAt: new Date(0),
          id: clickerId,
          producedValue: 4,
          updatedAt: laterDate,
        },
      ],
    });
  });
});
