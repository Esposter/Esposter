import type { GesturePointerEvent } from "#src/models/whiteboard/GesturePointerEvent";
import type { GestureWheelEvent } from "#src/models/whiteboard/GestureWheelEvent";

import { GesturePhase } from "#src/models/whiteboard/GesturePhase";
import { reduceWhiteboardGesture } from "#src/services/whiteboard/gesture/reduceWhiteboardGesture";
import { getWheelViewport } from "#src/services/whiteboard/viewport/getWheelViewport";
import { useWhiteboardEditorStore } from "#src/store/resource/whiteboard/editor";
import { useWhiteboardStore } from "#src/store/resource/whiteboard/index";
import { v7 } from "uuid";

// Each pointer event is read by the gesture reducer over the stores' own document, selection, tool and viewport, and
// What it leaves is written back to the stores: the gesture and its preview, the tool, the selection and the viewport.
// A release's operations are one edit, so they are committed together, as one undo step. A commit the document refuses
// Keeps the selected ids the document still holds. A wheel turn is not a gesture, so it only moves the viewport
export const useWhiteboardGesture = () => {
  const whiteboardStore = useWhiteboardStore();
  const { commitOperations } = whiteboardStore;
  const { editState } = storeToRefs(whiteboardStore);
  const whiteboardEditorStore = useWhiteboardEditorStore();
  const { gesture, isSpaceHeld, isToolLocked, preview, selectedIds, shapeKind, tool, viewport } =
    storeToRefs(whiteboardEditorStore);
  const onPointer = (event: GesturePointerEvent) => {
    // The originals of an Alt drag, which a refused release restores as the selection, since its copies were never
    // Inserted
    const originalIdCopyIdMap =
      gesture.value?.phase === GesturePhase.Moving ? gesture.value.originalIdCopyIdMap : undefined;
    const result = reduceWhiteboardGesture(
      {
        createId: () => v7(),
        document: editState.value.document,
        gesture: gesture.value,
        isSpaceHeld: isSpaceHeld.value,
        isToolLocked: isToolLocked.value,
        preview: preview.value,
        selectedIds: selectedIds.value,
        shapeKind: shapeKind.value,
        tool: tool.value,
        viewport: viewport.value,
      },
      event,
    );
    gesture.value = result.state.gesture;
    preview.value = result.state.preview;
    tool.value = result.state.tool;
    viewport.value = result.state.viewport;
    const isCommitted = result.operations.length === 0 || commitOperations(result.operations);
    if (isCommitted) selectedIds.value = result.state.selectedIds;
    else if (originalIdCopyIdMap) selectedIds.value = Object.keys(originalIdCopyIdMap);
    else
      selectedIds.value = selectedIds.value.filter((id) =>
        editState.value.document.elements.some((element) => element.id === id),
      );
  };
  const onWheel = (event: GestureWheelEvent) => {
    viewport.value = getWheelViewport(viewport.value, event);
  };
  return { onPointer, onWheel };
};
