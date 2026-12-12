<script setup lang="ts">
import type { StatTables } from "#src/models/character/StatTables";

import BookReaderScreen from "#src/components/Archive/BookReader/Index.vue";
import ArchiveScreen from "#src/components/Archive/Screen/Index.vue";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { storeToRefs } from "pinia";

interface Props {
  // The game's tables the Archive's weapon entries are read from
  statTables: StatTables;
}

defineProps<Props>();
// The Archive's entries and volumes, the defeats it counts and the book the reader shows, which the store holds
const worldArchiveStore = useWorldArchiveStore();
const { archiveData, archiveKillsMap, archiveProgressMap, bookReading } = storeToRefs(worldArchiveStore);
const { readBook } = worldArchiveStore;
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldSessionStore = useWorldSessionStore();
const { gameText } = storeToRefs(worldSessionStore);
</script>

<template>
  <template v-if="archiveData">
    <BookReaderScreen
      v-if="bookReading"
      :body="bookReading.body"
      :game-text
      :title="bookReading.title"
      @close="bookReading = undefined"
    />
    <ArchiveScreen
      v-else
      :game-text
      :kills-map="archiveKillsMap"
      :progress-map="archiveProgressMap"
      :section-entries-map="archiveData.sectionEntriesMap"
      :text-map="archiveData.textMap"
      :weapon-data-map="statTables.weaponDataMap"
      @close="closeScreen()"
      @read-book="(entryId) => readBook(entryId)"
    />
  </template>
</template>
