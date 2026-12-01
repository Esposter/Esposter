// The findings one selector ban entry reports on the copy, split by whether the file is generated; a list of "" is a
// Message no listed entry holds
export interface SelectorEntryFindings {
  generated: number;
  handWritten: number;
  list: string;
  message: string;
}
