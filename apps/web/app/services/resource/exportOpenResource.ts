import { useResourceStore } from "#src/store/resource/index";

// Hands a format's export the open resource's name once its content has loaded, and does nothing when the owner moved
// To another resource meanwhile, so a download never names one resource while holding another's content
export const exportOpenResource = async (loadContent: () => Promise<void>, exportContent: (name: string) => void) => {
  const resourceStore = useResourceStore();
  const { currentResourceId, resource } = storeToRefs(resourceStore);
  const resourceId = currentResourceId.value;
  await loadContent();
  if (currentResourceId.value !== resourceId || !resource.value) return;

  exportContent(resource.value.name);
};
