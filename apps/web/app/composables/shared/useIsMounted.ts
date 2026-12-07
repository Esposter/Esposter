// A flag the owner's mount hook sets, registered while the setup frame is still active. VueUse's own reads the instance
// To register its hook, which a component of the other rendering mode does not have, so this is the one the app uses.
// What continues after an await reads the flag and never registers a hook of its own
export const useIsMounted = () => {
  const isMounted = ref(false);
  onMounted(() => {
    isMounted.value = true;
  });
  return readonly(isMounted);
};
