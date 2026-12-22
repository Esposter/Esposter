import type { ResourceType } from "@esposter/db-schema";

import { createGetResourceLinkTargets } from "#server/services/resource/link/createGetResourceLinkTargets";
import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";

const readerMap = new Map<ResourceType, ReturnType<typeof createGetResourceLinkTargets>>();
// What reads a type's links from its content, or nothing for a type declaring none. It is read off the content schema,
// The only place a link is declared, so nothing here is written per type. A Blueprint declares none: its entries'
// Content is `z.unknown()`, a template whose ids are re-resolved at deploy, and each resource a deploy creates indexes
// Its own links as it is saved. A type's schema is walked once, at its first save rather than as the Worker starts,
// Whose startup time is limited
export const getResourceLinkTargetsReader = (type: ResourceType) => {
  if (!readerMap.has(type))
    readerMap.set(type, createGetResourceLinkTargets(ResourceDefinitionMap[type].contentSchema));
  return readerMap.get(type);
};
