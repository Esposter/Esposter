import type { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

// An icon button a schema form draws inside a text field's box at its end, keyed in the form by the field's path. Its
// Label is the button's accessible name, and what it does is whatever the form's owner gives
export interface UiSchemaFormTrailingAction {
  label: string;
  meaning: UiIconMeaning;
  onClick: () => void;
}
