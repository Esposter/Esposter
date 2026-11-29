<script setup lang="ts">
import { ResourceType } from "@esposter/db-schema";
import { checkIsBlankText } from "@esposter/shared";

interface Props {
  id: string;
}

const { id } = defineProps<Props>();
const { $trpc } = useNuxtApp();
const { content, name } = await useReadPublishedResourceContent(
  ResourceType.Webpage,
  id,
  () => $trpc.webpage.readPublishedResourceContent.query(id),
  (version) => $trpc.webpage.readPublishedVersionContent.query({ id, version }),
);
// The server bakes the whole document at publish, so the published webpage serves it as it is
const srcdoc = content.html ?? "";
// The share preview the owner set over the site's own: a blank one leaves the site's description and logo standing.
// The image is a relative asset url, and an Open Graph image must be absolute, so it resolves against this request
if (!checkIsBlankText(content.description))
  useSeoMeta({ description: content.description, ogDescription: content.description });
if (content.imageUrl) useSeoMeta({ ogImage: new URL(content.imageUrl, useRequestURL()).href });
// A page the owner hid from search asks crawlers not to list it; a listed page carries no robots directive
if (!content.isIndexable) useSeoMeta({ robots: "noindex" });
</script>

<template>
  <ResourceSrcdocIframe :srcdoc :title="name" />
</template>
