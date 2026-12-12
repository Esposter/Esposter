import { useDrawnGeometries } from "#src/composables/useDrawnGeometries";
import { BoxGeometry } from "three";
import { describe, expect, test, vi } from "vitest";
import { computed, effectScope, nextTick, shallowRef } from "vue";

describe(useDrawnGeometries, () => {
  test("a change disposes the geometries it drops, and not the ones it draws", async () => {
    expect.hasAssertions();

    const droppedGeometry = new BoxGeometry();
    const drawnGeometry = new BoxGeometry();
    const disposeDropped = vi.spyOn(droppedGeometry, "dispose");
    const disposeDrawn = vi.spyOn(drawnGeometry, "dispose");
    const geometries = shallowRef([droppedGeometry]);
    const scope = effectScope();
    scope.run(() => {
      useDrawnGeometries(computed(() => geometries.value));
    });

    geometries.value = [drawnGeometry];
    await nextTick();

    expect(disposeDropped).toHaveBeenCalledExactlyOnceWith();
    expect(disposeDrawn).not.toHaveBeenCalled();

    scope.stop();
  });

  test("the geometries still drawn are disposed when the piece's scope ends", () => {
    expect.hasAssertions();

    const drawnGeometry = new BoxGeometry();
    const disposeDrawn = vi.spyOn(drawnGeometry, "dispose");
    const scope = effectScope();
    scope.run(() => {
      useDrawnGeometries(computed(() => [drawnGeometry]));
    });

    expect(disposeDrawn).not.toHaveBeenCalled();

    scope.stop();

    expect(disposeDrawn).toHaveBeenCalledExactlyOnceWith();
  });
});
