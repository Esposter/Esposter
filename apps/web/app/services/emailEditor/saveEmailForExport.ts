import { ResourceSaveState } from "#src/models/resource/ResourceSaveState";
import { EMAIL_NOT_SAVED_MESSAGE } from "#src/services/emailEditor/constants";
import { useAlertStore } from "#src/store/alert";
import { useResourceStore } from "#src/store/resource/index";

// An export reads the email the server holds, so the open email's latest edit is saved first. A save the server refuses
// Leaves the stored copy behind the editor, so the export stops and says so rather than downloading the older copy
export const saveEmailForExport = async (resourceId: string): Promise<boolean> => {
  /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- exception: the email store reaches the starter
     email's MJML reader, which the export menu on every resource page would otherwise keep in the entry chunk */
  const { useEmailEditorStore } = await import("#src/store/emailEditor/index");
  const emailEditorStore = useEmailEditorStore();
  const { saveEmail } = emailEditorStore;
  const resourceStore = useResourceStore();
  const { saveState } = storeToRefs(resourceStore);
  const { whenContentSaved } = resourceStore;
  saveEmail(resourceId);
  await whenContentSaved(resourceId);
  // The save is refused when it failed, or when another session moved the resource on
  const isRefused = saveState.value === ResourceSaveState.Failed || saveState.value === ResourceSaveState.Stale;
  if (!isRefused) return true;

  const alertStore = useAlertStore();
  const { createAlert } = alertStore;
  createAlert(EMAIL_NOT_SAVED_MESSAGE, "error");
  return false;
};
