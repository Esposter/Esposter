import type { UiSchemaFormTrailingAction } from "#src/models/ui/schemaForm/UiSchemaFormTrailingAction";
import type { CoreActions, Dispatch, JsonFormsState } from "@jsonforms/core";

// What a schema form's root hands every renderer: the core state its mapping functions read, the dispatch its
// Changes go through, and the actions a field draws at its end, by path
export interface UiSchemaFormBinding {
  dispatch: Dispatch<CoreActions>;
  state: JsonFormsState;
  trailingActions: Record<string, UiSchemaFormTrailingAction>;
}
