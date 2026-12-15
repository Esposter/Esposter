import type { SortItem } from "#shared/models/pagination/sorting/SortItem";
import type { ResourceListItem } from "#shared/models/resource/ResourceListItem";

import { ResourceListItemPropertyNames } from "#shared/models/resource/ResourceListItem";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { SortOrder } from "@esposter/db-schema";

// One shared cadence for every edit-triggered autosave — injected by the autosave wrappers so call sites never restate
// It
export const RESOURCE_AUTOSAVE_DEBOUNCE_MS = 500;
export const RECENT_RESOURCES_LIMIT = 5;
// Enough parsed rows to recognise your own file before committing to it, without rendering the import twice
export const SHEET_IMPORT_PREVIEW_ROW_COUNT = 5;
// The string form, for the csv export and the table-header accessors that sort on it. Anything rendered for a
// Reader takes the attribute form below instead, so it formats in the reader's own locale and timezone
export const RESOURCE_DATE_FORMAT = "ddd, MMM D, YYYY h:mm A";
export const RESOURCE_DATE_TIME_ATTRIBUTES = {
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  month: "short",
  weekday: "short",
  year: "numeric",
} as const;
// Caps the chunked CSV export re-query so export cost stays bounded on huge lists
export const MAX_CSV_EXPORT_ROWS = 10_000;
export const DEFAULT_RESOURCE_SORT_BY = [
  { key: ResourceListItemPropertyNames.updatedAt, order: SortOrder.Desc },
] as const satisfies readonly SortItem<keyof ResourceListItem>[];
// What Recent means: newest open first. Rows this device — any device — has never opened are filtered out
// Of that view entirely, so the null case never reaches the sort
export const LAST_ACCESSED_RESOURCE_SORT_BY = [
  { key: ResourceListItemPropertyNames.lastAccessedAt, order: SortOrder.Desc },
] as const satisfies readonly SortItem<keyof ResourceListItem>[];
// Every list shows the same columns, and last-access is the one most readers never sort or filter by — it
// Earns its space on Recent, which pins it, and is an opt-in everywhere else
export const DEFAULT_HIDDEN_RESOURCE_COLUMN_KEYS: string[] = [ResourceListItemPropertyNames.lastAccessedAt];
// The page size a resource table reads first
export const RESOURCE_LIST_ITEMS_PER_PAGE = 10;
export const RESOURCE_LIST_ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];
// Past these a resource's time in the recycle bin reads as running out, then as nearly gone: nine days left, then three
export const RETENTION_WARNING_PERCENTAGE = 70;
export const RETENTION_ERROR_PERCENTAGE = 90;
// How many cards the summary stands in with while the counts are on their way
export const RESOURCE_SUMMARY_SKELETON_COUNT = 3;
// What the summary shows when the filters match no resource
export const RESOURCE_SUMMARY_EMPTY_STATE = {
  description: "No resources match the current filters.",
  meaning: UiIconMeaning.Summary,
  title: "Nothing to summarize",
};
// The product's name wherever it is shown: its page, the launcher, the trail's root crumb and its palette heading
export const RESOURCE_EXPLORER_DISPLAY_NAME = "Resource Explorer";
// The action a restore's or a duplicate's toast offers to open the resource it made
export const GO_TO_RESOURCE_TITLE = "Go to resource";
// The action that brings a deleted resource back, shared by the undo toast, the bin's row and the store's own undo
export const RESTORE_ACTION_TITLE = "Restore";
// The command that captures a selection as one blueprint, shared by the row menu, the selection toolbar and its dialog
export const SAVE_AS_BLUEPRINT_TITLE = "Save as blueprint";
// How often a todo's row reads the clock, so one left open past its due time turns overdue without a reload
export const TODO_DUE_CLOCK_INTERVAL_MS = Temporal.Duration.from({ minutes: 1 }).total("milliseconds");
// How long a ticked todo stays where it was, struck through, before it moves under Completed: long enough to see the
// Tick land, and the window an untick cancels the move in
export const TODO_COMPLETION_HOLD_MS = 600;
// The completion chime: two notes a fifth apart, the second a beat behind the first, each fading out over its ring
export const TODO_COMPLETION_CHIME_FREQUENCIES_HZ = [880, 1318.51];
export const TODO_COMPLETION_CHIME_NOTE_GAP_SECONDS = Temporal.Duration.from({ milliseconds: 70 }).total("seconds");
export const TODO_COMPLETION_CHIME_RING_SECONDS = Temporal.Duration.from({ milliseconds: 300 }).total("seconds");
export const TODO_COMPLETION_CHIME_GAIN = 0.15;

export const NOTE_MARKDOWN_ACCEPT = ".md";
// The functions the compressor's own exports are checked for, each by its runtime kind
export const ZSTD_FUNCTION_EXPORTS = [
  "_initialize",
  "compressWithDictionary",
  "free",
  "malloc",
  "ZSTD_compressBound",
  "ZSTD_isError",
] as const;
// The follow-ups plugin's install, from the repository's own marketplace
export const FOLLOW_UPS_INSTALL_COMMANDS: readonly string[] = [
  "claude plugin marketplace add Esposter/Esposter",
  "claude plugin install follow-ups@esposter",
];
