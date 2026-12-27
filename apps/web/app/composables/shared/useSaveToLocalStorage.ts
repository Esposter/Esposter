import { useAlertStore } from "#src/store/alert";
import { getResult } from "@esposter/shared";
import { z } from "zod";

export const useSaveToLocalStorage = () => {
  const alertStore = useAlertStore();
  const { createAlert } = alertStore;
  return <T extends z.ZodType>(key: string, schema: T, value: z.infer<T>) => {
    const parsedResult = schema.safeParse(value);
    if (!parsedResult.success) {
      createAlert(z.prettifyError(parsedResult.error), "error");
      return false;
    }
    // The writer half of the offline save system: the key is a parameter, so there is no ref to own it — see
    // `openspec/specs/architecture/browser-execution/design.md`
    return getResult(() => {
      /* oxlint-disable-next-line no-restricted-properties -- runtime: the writer's key is a parameter, so there
         is no ref to own it in the offline save system */
      window.localStorage.setItem(key, JSON.stringify(parsedResult.data));
      return true;
    })
      .orTee(console.error)
      .orTee(() => {
        createAlert("Could not save progress. Check that browser storage is enabled and has space available.", "error");
      })
      .unwrapOr(false);
  };
};
