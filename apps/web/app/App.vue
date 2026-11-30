<script setup lang="ts">
import { useLayoutStore } from "#src/store/layout";
import { useReadableTextStore } from "#src/store/ui/readableText";

const { currentRoute } = useRouter();
const layoutStore = useLayoutStore();
const { isDockSteppedAside } = storeToRefs(layoutStore);
const readableTextStore = useReadableTextStore();
const { isReadableText } = storeToRefs(readableTextStore);
// On the root, so the one token swap reaches every page, and in the first response, so the page never paints in the
// Other face before hydration
useHead({ htmlAttrs: { "data-readable-text": () => (isReadableText.value ? "" : undefined) } });
const { data: session } = await useAuthSession();
// An immersive page is a place of its own and brings its own way back, so it takes neither the dock nor the room
// The dock would take from it
const isDockShown = computed(() => currentRoute.value.meta.layout !== "immersive");
// Where the dock sits at this width, for every fixed region to start past it: the bottom bar on a narrow screen,
// Unless a touch screen's keyboard is up for the page's composer, and the left rail on a wide one
const dockInsetClass = computed(() => {
  if (!isDockShown.value) return undefined;
  else if (isDockSteppedAside.value) return "md:[--dock-inset-inline-start:var(--dock-size)]";
  else
    return "[--dock-inset-block-end:var(--dock-size)] md:[--dock-inset-block-end:0rem] md:[--dock-inset-inline-start:var(--dock-size)]";
});
</script>

<template>
  <NuxtTheme>
    <NuxtSEO>
      <div :class="dockInsetClass" flex flex-col min-h-dvh>
        <template v-if="isDockShown">
          <AppDock />
          <AppLoadingIndicator />
        </template>
        <NuxtPage />
        <AppToastStack />
        <UiContextMenuHost />
        <AppCommandPalette />
        <AppShortcutsDialog />
        <!-- The host carries the call's engine, so it loads once the page is idle rather than with the entry -->
        <!-- @TODO: https://github.com/ubugeeei-prod/vize/issues/14187 — drop the directive below once the content
             mapper's declaration keeps the hydration strategies Nuxt's `LazyComponent` intersects in; it fails the
             typecheck once it suppresses nothing -->
        <!-- @vue-expect-error -->
        <LazyMessageContentCallPictureInPictureHost v-if="session" hydrate-on-idle />
        <MessageModelUserSettingsDialog v-if="session" />
      </div>
    </NuxtSEO>
  </NuxtTheme>
</template>
