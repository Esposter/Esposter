import { onScopeDispose } from "vue";

interface Disposable {
  dispose: () => void;
}

// The resources a scene piece created, each disposed once when its scope ends. A resource handed in by another owner is
// never passed to `own`, so the piece leaves it alone
export const useOwnedResources = () => {
  const resources = new Set<Disposable>();
  onScopeDispose(() => {
    for (const resource of resources) resource.dispose();
    resources.clear();
  });
  return {
    own: <T extends Disposable>(resource: T): T => {
      resources.add(resource);
      return resource;
    },
  };
};
