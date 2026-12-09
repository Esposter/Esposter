import { ResourceType } from "@esposter/db-schema";

// Explorer-creatable types: the ones the create gallery offers, each backed by createResourceProcedures on the
// Resources table, so a create immediately shows up in resource.readResources. Program is backed that way too and is
// Not offered here, so this list is not every backed type
export const CreatableResourceTypes = [
  ResourceType.Sheet,
  ResourceType.TodoList,
  ResourceType.Dashboard,
  ResourceType.Webpage,
  ResourceType.Email,
  ResourceType.Note,
  ResourceType.Survey,
  ResourceType.Blueprint,
  ResourceType.Whiteboard,
] as const;

export type CreatableResourceType = (typeof CreatableResourceTypes)[number];
