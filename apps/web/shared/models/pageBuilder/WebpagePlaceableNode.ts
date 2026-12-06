import type { ColumnNode } from "#shared/models/pageBuilder/ColumnNode";
import type { TabNode } from "#shared/models/pageBuilder/TabNode";
import type { WebpageNode } from "#shared/models/pageBuilder/WebpageNode";

// Every node a webpage slot may hold but a Column, which only Columns holds, and a Tab, which only Tabs holds
export type WebpagePlaceableNode = Exclude<WebpageNode, ColumnNode | TabNode>;
