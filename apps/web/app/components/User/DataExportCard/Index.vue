<script setup lang="ts">
import type { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { DATA_EXPORT_CLOCK_INTERVAL_MS } from "#src/services/user/constants";
import { DataExportOmittedItems } from "#src/services/user/settings/DataExportOmittedItems";
import { DataExportStatus } from "@esposter/db-schema";

interface Props {
  section: UserSettingsPageSection;
}

defineProps<Props>();
const { $trpc } = useNuxtApp();
const {
  data: dataExport,
  error,
  isPending,
  refresh,
} = useQuery(() => $trpc.user.readDataExport.query(), { isInlineError: true });
const isInFlight = computed(
  () =>
    dataExport.value?.dataExportStatus === DataExportStatus.Queued ||
    dataExport.value?.dataExportStatus === DataExportStatus.Building,
);
// The check the server makes before it signs a link, so a ready export past its expiry offers none. The clock is read
// Again each minute, so a link that expires while the page is open stops being offered
const now = useNow({ scheduler: (callback) => useIntervalFn(callback, DATA_EXPORT_CLOCK_INTERVAL_MS) });
const isDownloadable = computed(
  () =>
    dataExport.value?.dataExportStatus === DataExportStatus.Ready &&
    dataExport.value.expiresAt !== null &&
    dataExport.value.expiresAt > now.value,
);
</script>

<template>
  <UserSettingsSection :section>
    <template #actions>
      <UserDataExportCardRequestButton v-if="!isInFlight && !isDownloadable" :refresh />
    </template>
    <p text-muted>The archive holds your own data, and leaves out:</p>
    <ul flex flex-col>
      <li v-for="{ meaning, title } of DataExportOmittedItems" :key="title" ui-row>
        <UiItemContent :meaning :title />
      </li>
    </ul>
    <UiErrorState v-if="error" :error @retry="refresh()" />
    <UserSettingsListSkeleton v-else-if="isPending && !dataExport" />
    <p v-else-if="!dataExport" text-muted>Request the archive to have it built in the background.</p>
    <template v-else-if="isInFlight">
      <p>
        {{
          dataExport.dataExportStatus === DataExportStatus.Queued
            ? "Queued, waiting to be built."
            : "Building the archive."
        }}
      </p>
      <UiButton :is-pending @click="refresh()">
        <UiIcon :meaning="UiIconMeaning.Refresh" />
        Check status
      </UiButton>
    </template>
    <p v-else-if="dataExport.dataExportStatus === DataExportStatus.Failed" text-muted>
      The build failed. Request the archive again to start a new one.
    </p>
    <template v-else-if="isDownloadable">
      <p>Ready. Download it before it expires.</p>
      <UserDataExportCardLink :data-export-id="dataExport.id" />
    </template>
    <p v-else text-muted>This archive has expired. Request a new one.</p>
  </UserSettingsSection>
</template>
