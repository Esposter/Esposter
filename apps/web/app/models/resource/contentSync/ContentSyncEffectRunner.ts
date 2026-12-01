import type { ContentSnapshot } from "#src/models/resource/contentSync/ContentSnapshot";
import type { ResourceType } from "@esposter/db-schema";

// What the store runs for each effect the reducer asks for. Each member is the store's own read or write, so the runner
// Holds the order the effects run in and the routing to each one, and none of the store's state
// (openspec/specs/architecture/content-sync/design.md)
export interface ContentSyncEffectRunner {
  // Read another writer's content, the row first, and let each content store adopt it
  adoptContent: () => Promise<void>;
  // The type of the open resource, whose content stores are asked to keep their content on a Keep mine
  getResourceType: () => ResourceType | undefined;
  // Read the open row again, to learn the version a save refused as stale says moved on
  readRow: () => Promise<void>;
  // Send one save's content, as the version the server last confirmed
  send: (syncOpening: symbol, snapshot: ContentSnapshot, version: number) => void;
}
