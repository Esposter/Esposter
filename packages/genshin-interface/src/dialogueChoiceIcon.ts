// The dialogue choice's mark, as a pure entry: the scripts read it in Node, where the root's Vapor components
// Cannot load.
// The root barrel exports the same module, so the components and the entry share one file
export { DialogueChoiceIcon } from "#src/models/DialogueChoiceIcon";
