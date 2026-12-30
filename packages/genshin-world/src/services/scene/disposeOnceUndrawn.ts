import { getSynchronizedFunction } from "@esposter/shared";
import { nextTick } from "vue";

// Frees what each of these holds on the GPU once Vue has taken them out of the scene, called after the change that lets
// Them go. The frame that makes the change still draws them, and a batched mesh freed before that fails the draw
export const disposeOnceUndrawn = (disposables: readonly { dispose: () => void }[]): void => {
  getSynchronizedFunction(async () => {
    await nextTick();
    for (const disposable of disposables) disposable.dispose();
  })();
};
