// @vitest-environment nuxt
import type { ProgramStatusRow } from "#shared/models/resource/program/ProgramStatusRow";

import { DatasetProviderType } from "#shared/models/dataset/DatasetProviderType";
import { ProgramInviteScope } from "#shared/models/resource/program/ProgramInviteScope";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { useProgramStatus } from "#src/composables/resource/program/useProgramStatus";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useProgramStore } from "#src/store/resource/program/index";
import { ResourceType } from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(useProgramStatus, () => {
  const { trpcMsw } = setupMswTrpc();
  const resource = createResourceListItem({ resourceType: ResourceType.Program });
  const keyColumn = "keyColumn";
  const keyValue = "keyValue";
  const surveyId = v7();
  const statusRow: ProgramStatusRow = { addedAt: new Date(0), isResponded: false, keyValue };

  // Both writes issue links the server refuses, and each answers false so the dialog that asked stays open to be tried
  // Again rather than closing over a refusal
  test("a refused export or regeneration resolves false, so its dialog stays open", async () => {
    expect.hasAssertions();

    trpcMsw.resource.readResource.query(() => ({ ...resource, favorite: null, publication: null }));
    trpcMsw.program.readResourceContent.query(() => ({
      audience: { id: v7(), type: DatasetProviderType.Sheet },
      emailId: v7(),
      keyColumn,
      surveyId,
    }));
    trpcMsw.program.readProgramStatus.query(() => ({
      isParticipantsPartial: false,
      isRespondedPartial: false,
      rows: [statusRow],
    }));
    trpcMsw.program.issueProgramInvites.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    trpcMsw.program.regenerateProgramParticipantToken.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    Object.assign(useRouter().currentRoute.value.params, { id: resource.id });
    const { readResource } = useReadOpenResource();
    await readResource();
    const programStore = useProgramStore();
    const { loadContent } = programStore;
    await loadContent();
    const { exportInvites, readStatus, regenerateParticipantLink } = useProgramStatus();
    await readStatus();

    const isExported = await exportInvites(ProgramInviteScope.All);
    const isRegenerated = await regenerateParticipantLink(keyValue);

    expect(isExported).toBe(false);
    expect(isRegenerated).toBe(false);
  });
});
