import type { ButtonNode } from "#shared/models/pageBuilder/ButtonNode";
import type { NodeStyle } from "#shared/models/pageBuilder/NodeStyle";

import { ButtonTarget } from "#shared/models/pageBuilder/ButtonTarget";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { TEST_LABEL, TEST_URL } from "#shared/services/pageBuilder/constants.test";
import { describe } from "vitest";

export const createButton = (id: string, style?: NodeStyle): ButtonNode => ({
  props: { elementId: "", href: TEST_URL, id, label: TEST_LABEL, style, target: ButtonTarget.SameTab },
  type: WebpageNodeType.Button,
});

describe.todo("createButton");
