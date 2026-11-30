import type { ResourceListItem } from "#shared/models/resource/ResourceListItem";

import { ResourceType } from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe } from "vitest";

// The resource row every test pages, selects, renames, deletes and opens a blade on. A `ResourceListItem` is a
// `Resource` plus the caller's own last-access join, so it stands in wherever a plain `Resource` is wanted
// Without a cast
export const createResourceListItem = (overrides: Partial<ResourceListItem> = {}): ResourceListItem => ({
  contentHash: "",
  contentSize: 0,
  contentVersion: 0,
  createdAt: new Date(0),
  deletedAt: null,
  id: v7(),
  lastAccessedAt: null,
  name: "name",
  resourceType: ResourceType.Sheet,
  revisionTakenAt: null,
  revisionVersion: 0,
  tags: {},
  updatedAt: new Date(0),
  userId: v7(),
  version: 0,
  ...overrides,
});

describe.todo("createResourceListItem");
