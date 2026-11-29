import { withFinalizer } from "@esposter/shared";

// The items the run in flight collects, set while the run starts its calls
export const createCollector = <TItem>() => {
  let activeItems: TItem[] | undefined;

  return {
    collect: async <T>(run: () => Promise<T>): Promise<{ items: TItem[]; result: T }> => {
      const items: TItem[] = [];
      const previousItems = activeItems;
      activeItems = items;
      const runPromise = withFinalizer(run, () => {
        activeItems = previousItems;
      });
      const result = await runPromise;
      return { items, result };
    },
    readActive: () => activeItems,
  };
};
