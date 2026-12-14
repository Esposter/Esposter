// @TODO: no upstream issue — vuetifyjs/0: a disabled radio group or item never takes its model's selection, so it
// Reads as no choice made. Drop this once a disabled group draws its choice
// The checked state of a choice, taken from the model rather than from the library's own selection
export const getCheckedAttributes = (isChecked: boolean) => ({
  "aria-checked": isChecked,
  "data-state": isChecked ? "checked" : "unchecked",
});
