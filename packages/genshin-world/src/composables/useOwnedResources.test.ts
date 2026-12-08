import { useOwnedResources } from "#src/composables/useOwnedResources";
import { BoxGeometry, Mesh, MeshBasicMaterial } from "three";
import { assert, describe, expect, test, vi } from "vitest";
import { effectScope } from "vue";

describe(useOwnedResources, () => {
  test("a scene piece disposes the resources it created when it unmounts", () => {
    expect.hasAssertions();

    const geometry = new BoxGeometry();
    const material = new MeshBasicMaterial();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    const disposeMaterial = vi.spyOn(material, "dispose");
    const scope = effectScope();
    scope.run(() => {
      const { own } = useOwnedResources();
      own(geometry);
      own(material);
    });

    scope.stop();

    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
    expect(disposeMaterial).toHaveBeenCalledExactlyOnceWith();
  });

  test("a scene piece never disposes a resource handed to it", () => {
    expect.hasAssertions();

    const handedGeometry = new BoxGeometry();
    const disposeHandedGeometry = vi.spyOn(handedGeometry, "dispose");
    const scope = effectScope();
    scope.run(() => {
      const { own } = useOwnedResources();
      const material = own(new MeshBasicMaterial());
      // The piece draws the handed geometry, and owns only the material it made for it
      const mesh = new Mesh(handedGeometry, material);

      expect(mesh.geometry).toBe(handedGeometry);
    });

    scope.stop();

    expect(disposeHandedGeometry).not.toHaveBeenCalled();
  });

  test("a resource created after the scene piece has unmounted is disposed at once", () => {
    expect.hasAssertions();

    const geometry = new BoxGeometry();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    const scope = effectScope();
    const resources = scope.run(() => useOwnedResources());
    assert.exists(resources);

    scope.stop();
    resources.own(geometry);

    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
  });
});
