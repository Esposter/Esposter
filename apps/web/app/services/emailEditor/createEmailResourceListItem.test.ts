import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { ResourceType } from "@esposter/db-schema";
import { describe } from "vitest";

// The list item of an email resource, at the content version a new email starts from
export const createEmailResourceListItem = (id: string) =>
  createResourceListItem({ contentVersion: 0, id, resourceType: ResourceType.Email });

describe.todo("createEmailResourceListItem");
