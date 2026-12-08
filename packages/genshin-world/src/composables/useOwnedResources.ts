import { onScopeDispose } from "vue";

interface Disposable {
  dispose: () => void;
}
// The resources a scene piece created, each disposed once when its scope ends. A resource handed in by another owner is
// Never passed to `own`, so the piece leaves it alone. One created after the scope has ended is disposed at once
// Nothing else would dispose it
export const useOwnedResources = () => {
  const resources = new Set<Disposable>();
  let isScopeDisposed = false;
  onScopeDispose(() => {
    isScopeDisposed = true;
    for (const resource of resources) resource.dispose();
  });
  return {
    own: <T extends Disposable>(resource: T): T => {
      if (isScopeDisposed) resource.dispose();
      else resources.add(resource);
      return resource;
    },
  };
};
