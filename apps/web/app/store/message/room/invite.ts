import type { CreateInviteInput } from "#shared/models/db/room/CreateInviteInput";
import type { InviteInMessage, RoomInMessage } from "@esposter/db-schema";

import { checkIsInviteUsable } from "#shared/services/room/invite/checkIsInviteUsable";
import { DEFAULT_INVITE_EXPIRE_AFTER_MINUTES, INVITE_MAX_USES_OPTIONS } from "#shared/services/room/invite/constants";
import { AwaitedReason } from "#src/models/shared/AwaitedReason";
import { getInviteLink } from "#src/services/message/room/invite/getInviteLink";
import { inviteCreateHooks } from "#src/services/message/room/invite/inviteCreateHooks";
import { inviteTable } from "#src/services/message/room/overlay/constants";
import { checkIsVersioned } from "#src/services/shared/overlay/checkIsVersioned";
import { createArrival } from "#src/services/shared/overlay/createArrival";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { useUserStore } from "#src/store/message/user/index";
import { useOverlayStore } from "#src/store/overlay";
import { getResultAsync, withFinalizerAsync } from "@esposter/shared";

export const useInviteStore = defineStore("message/room/invite", () => {
  const { $trpc } = useNuxtApp();
  const runtimeConfig = useRuntimeConfig();
  const userId = useSessionUserId();
  const overlayStore = useOverlayStore();
  const { arrive, view, writeAwaited } = overlayStore;
  const userStore = useUserStore();
  const { storeUsers } = userStore;
  const inviteRows = view(inviteTable);
  // The reader's own link of each room. The server keeps one live link per member per room, so a room with no live link
  // Holds no entry, and `has` answers only for a link that exists
  const inviteMap = computed(
    () =>
      new Map<RoomInMessage["id"], InviteInMessage>(
        inviteRows.value
          .filter((invite): invite is InviteInMessage => invite.userId === userId.value && checkIsVersioned(invite))
          .map((invite) => [invite.roomId, invite]),
      ),
  );
  // The rooms whose link is being created. An awaited create has no entry to show it pending, so its room is held here
  // From the issue until the answer lands
  const createInvitePendingRoomIds = ref(new Set<RoomInMessage["id"]>());
  const checkIsCreateInvitePending = (roomId: RoomInMessage["id"]) => createInvitePendingRoomIds.value.has(roomId);
  const createInvite = async (input: CreateInviteInput) => {
    createInvitePendingRoomIds.value.add(input.roomId);
    await withFinalizerAsync(
      () =>
        writeAwaited(
          async () => {
            // The link is the server's to mint, so it is shown once the server issues it. The link it replaced is
            // Answered as a tombstone, so the link the reader held before is removed on the same answer
            const { invite, replacedInvites } = await $trpc.invite.createInvite.mutate(input);
            storeUsers([invite.user]);
            await inviteCreateHooks.run(input.roomId, invite);
            return [...replacedInvites, invite].map((row) => createArrival(inviteTable, row));
          },
          { awaitedBecause: AwaitedReason.ServerIssuedValue, onError: createErrorAlert },
        ),
      () => {
        createInvitePendingRoomIds.value.delete(input.roomId);
      },
    );
  };
  // The link the reader holds is read from the server, since a live link may already be in someone's inbox and a create
  // Would replace it. The read's answer arrives like any other, so a stored link that has lapsed or been revoked since
  // Is replaced by the tombstone the server returns
  const readStoredInvite = async (roomId: RoomInMessage["id"]) => {
    const readInvite = await $trpc.invite.readMyInvite.query({ roomId });
    if (readInvite) arrive(inviteTable, readInvite);
    return inviteMap.value.get(roomId);
  };
  // The absolute link of the invite given while it is usable, else of one minted in its place at the default expiry and
  // The same use limit. Undefined when the create did not land
  const getSendableInviteLink = async (roomId: RoomInMessage["id"], invite: InviteInMessage | undefined) => {
    if (invite && checkIsInviteUsable(invite)) return getInviteLink(runtimeConfig.public.baseUrl, invite.id);

    await createInvite({
      expireAfterMinutes: DEFAULT_INVITE_EXPIRE_AFTER_MINUTES,
      maxUses: INVITE_MAX_USES_OPTIONS.find((uses) => uses === invite?.maxUses) ?? 0,
      roomId,
    });
    const newInvite = inviteMap.value.get(roomId);
    return newInvite && checkIsInviteUsable(newInvite)
      ? getInviteLink(runtimeConfig.public.baseUrl, newInvite.id)
      : undefined;
  };
  // The link a friend is sent. Undefined when no usable link can be sent: the room is paused, the create did not land,
  // Or the read of the member's link failed, since a create then could replace a live link already in someone's inbox
  const readUsableInviteLink = async ({ id, isInvitePaused }: Pick<RoomInMessage, "id" | "isInvitePaused">) => {
    if (isInvitePaused) return undefined;

    const invite = inviteMap.value.get(id);
    if (invite) return getSendableInviteLink(id, invite);
    return getResultAsync(() => readStoredInvite(id)).match(
      (storedInvite) => getSendableInviteLink(id, storedInvite),
      (error) => {
        createErrorAlert(error);
        return undefined;
      },
    );
  };

  return { checkIsCreateInvitePending, createInvite, inviteMap, readUsableInviteLink, readStoredInvite };
});
