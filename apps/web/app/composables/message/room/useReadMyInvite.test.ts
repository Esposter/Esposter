// @vitest-environment nuxt
import type { InviteInMessage } from "@esposter/db-schema";

import { useReadMyInvite } from "#src/composables/message/room/useReadMyInvite";
import { setupSession } from "#src/services/auth/setupSession.test";
import { createInviteRow } from "#src/services/message/room/createInviteRow.test";
import { inviteTable } from "#src/services/message/room/overlay/constants";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useInviteStore } from "#src/store/message/room/invite";
import { useOverlayStore } from "#src/store/overlay";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(useReadMyInvite, () => {
  const { trpcMsw } = setupMswTrpc();
  const userId = v7();
  const roomId = v7();
  setupSession(userId);
  const heldInvite = createInviteRow({ roomId, userId });

  const mountRead = async () => {
    await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: () => {
          useReadMyInvite(roomId);
        },
      }),
    );
  };

  // The server answers the read with `answer` over the link already held, and the link the store holds for the room
  // When the read settles is what comes back
  const readOverHeldInvite = async (answer: InviteInMessage | undefined) => {
    trpcMsw.invite.readMyInvite.query(() => answer);
    const overlayStore = useOverlayStore();
    const { arrive } = overlayStore;
    arrive(inviteTable, heldInvite);
    const inviteStore = useInviteStore();
    const { inviteMap } = storeToRefs(inviteStore);
    await mountRead();
    await flushPromises();
    return inviteMap.value.get(roomId);
  };

  // A read's answer is an arrival, so the tombstone the server answers for a link it lapsed removes the link held
  // Beneath it, which the manager would otherwise go on offering
  test("removes the held link the server answers with its tombstone", async () => {
    expect.hasAssertions();

    const tombstone = { ...heldInvite, deletedAt: new Date(0), version: 1 };

    await expect(readOverHeldInvite(tombstone)).resolves.toBeUndefined();
  });

  // Absence never removes: a read that answers no link says nothing about the one held
  test("keeps the held link when the server answers with no link", async () => {
    expect.hasAssertions();

    await expect(readOverHeldInvite(undefined)).resolves.toStrictEqual(heldInvite);
  });
});
