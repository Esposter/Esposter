// The dialog over the middle of the screen, asking the player to confirm a delete, with its text and its two pills
export const props = {
  cancelLabel: "Cancel",
  confirmLabel: "Confirm",
  text: "Delete the read mail? This cannot be undone.",
  title: "",
};
// The dialog placed inline, with its title line, as a warning drawn in the content it sits in
export const variants = { inline: { isInline: true, title: "Delete this mail?" } };
