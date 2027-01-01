import type { ArchiveBook } from "#src/models/archive/ArchiveBook";
import type { ArchiveEntry } from "#src/models/archive/ArchiveEntry";
import type { ArchiveSection } from "#src/models/archive/ArchiveSection";
import type { ArchiveViewpoint } from "#src/models/archive/ArchiveViewpoint";
import type { TravelLogEntry } from "#src/models/archive/TravelLogEntry";

// Every section's entries in the codex's order, the Books' volumes each with the item it is picked up as and its body,
// The Geography's viewpoints with their placement and the Travel Log entries with their quest ids
export type ArchiveSectionEntriesMap = Record<
  Exclude<
    ArchiveSection,
    typeof ArchiveSection.Books | typeof ArchiveSection.Geography | typeof ArchiveSection.TravelLog
  >,
  ArchiveEntry[]
> &
  Record<typeof ArchiveSection.Books, ArchiveBook[]> &
  Record<typeof ArchiveSection.Geography, ArchiveViewpoint[]> &
  Record<typeof ArchiveSection.TravelLog, TravelLogEntry[]>;
