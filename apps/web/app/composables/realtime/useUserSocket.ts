import { getOnlineSubscribableContext } from "#src/services/shared/getOnlineSubscribableContext";
import { useConnectionStore } from "#src/store/realtime/connection";

// The person's own socket, held while someone is signed in. The subscribable closes it on sign-out or unmount.
// It opens again once the browser is back online, the same way every other subscription on the app does
export const useUserSocket = async () => {
  const connectionStore = useConnectionStore();
  const { closeUser, openUser } = connectionStore;
  // Captured before the await, which leaves no current instance or scope behind it
  const onlineSubscribableContext = getOnlineSubscribableContext();
  const { data: session } = await useAuthSession();

  useOnlineSubscribable(
    () => session.value?.user.id,
    (userId) => {
      if (!userId) return undefined;
      openUser();
      return closeUser;
    },
    onlineSubscribableContext,
  );
};
