/* oxlint-disable typescript/no-generated-empty-object-type -- limit: a node with no slots takes `{}`, which the port
   returns for it */
import type { BlockChildren } from "#src/models/BlockChildren";
import type { BlockSlots } from "#src/models/BlockSlots";
import type { SectionNode, TestNode } from "#src/services/constants.test";

export type PortReturnForSection = ReturnType<BlockChildren<SectionNode>>["children"];
// The port's per-type return over the whole node union, read to one node type's children
export type RecordPortReturnOverUnion = Readonly<Record<string, readonly TestNode[]>>[string][number];
export type SlotsOfUnion = Extract<BlockSlots<TestNode>, { children: unknown }>["children"][number];
