import { onScopeDispose } from "vue";

// The resources a scene piece created, each disposed once when its scope ends. A resource handed to the piece by
// Another Owner is never passed to `own`, so the piece leaves it alone. One created after the scope has ended is
// Disposed at Once, since nothing else would dispose it
export const useSceneOwned = () => {
  const resources = new Set<{ dispose: () => void }>();
  let isScopeDisposed = false;
  onScopeDispose(() => {
    isScopeDisposed = true;
    for (const resource of resources) resource.dispose();
  });
  return {
    own: <T extends { dispose: () => void }>(resource: T): T => {
      if (isScopeDisposed) resource.dispose();
      else resources.add(resource);
      return resource;
    },
  };
};
