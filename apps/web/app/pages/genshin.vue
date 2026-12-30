<script setup lang="ts">
definePageMeta({ layout: "immersive" });
useHead({ title: "Genshin" });
// The world reads its save once, so its lifetime follows the player.
const { data: session } = await useAuthSession();
</script>

<template>
  <NuxtLayout>
    <Genshin :key="session?.user.id ?? ''" />
  </NuxtLayout>
</template>
