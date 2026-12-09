import { getOnlineSubscribableContext } from "#src/services/shared/getOnlineSubscribableContext";
import { useCallStore } from "#src/store/message/room/call/index";
import { useKnockerStore } from "#src/store/message/room/call/knocker";
import { useMediaStore } from "#src/store/message/room/call/media";
import { useConnectionStore } from "#src/store/realtime/connection";
import { getResultAsync } from "@esposter/shared";

export const useCallIdSubscribables = async (callId: string) => {
  const onlineSubscribableContext = getOnlineSubscribableContext();
  const { $trpc } = useNuxtApp();
  const callStore = useCallStore();
  const { activeCallSessionId } = storeToRefs(callStore);
  const { leaveCall } = callStore;
  const knockerStore = useKnockerStore();
  const { cancelKnock, checkIsKnockingCall } = knockerStore;
  const mediaStore = useMediaStore();
  const { isPoppedOut } = storeToRefs(mediaStore);
  const connectionStore = useConnectionStore();
  const { closeCall } = connectionStore;
  // The page renders its own "call not found" for an absent session, so a failed read degrades to the same
  // Screen rather than an error one — but a read that failed is not a call that is missing, and only the log
  // Tells the two apart
  const callSession = await getResultAsync(() => $trpc.callSession.readCallSession.query({ id: callId }))
    .orTee(console.error)
    .unwrapOr(undefined);
  if (!callSession) return undefined;

  useCallJoinedSubscribables(onlineSubscribableContext);
  useCallKnockingSubscribables(callId, onlineSubscribableContext);
  // The page is torn down with its scope, which this runs in because the await above left no active one
  onlineSubscribableContext.scope?.run(() => {
    onScopeDispose(() => {
      // Popping out keeps a standalone call alive while the user navigates away; the PiP window owns the call surface.
      if (isPoppedOut.value) return;
      if (!activeCallSessionId.value && checkIsKnockingCall(callId)) cancelKnock();
      // A socket a knock opened has no joined call whose leave would close it
      if (!activeCallSessionId.value) closeCall();
      leaveCall();
    });
  });
  return callSession;
};
