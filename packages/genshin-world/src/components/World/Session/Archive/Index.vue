<script setup lang="ts">
import BookReaderScreen from "#src/components/Archive/BookReader/Index.vue";
import ArchiveScreen from "#src/components/Archive/Screen/Index.vue";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldWeaponArtStore } from "#src/store/session/weaponArt";
import { storeToRefs } from "pinia";

// The Archive's entries and volumes, the defeats it counts and the book the reader shows, which the store holds
const worldArchiveStore = useWorldArchiveStore();
const { archiveData, archiveKillsMap, archiveProgressMap, bookReading } = storeToRefs(worldArchiveStore);
const { readBook } = worldArchiveStore;
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldTablesStore = useWorldTablesStore();
const { gameDataBaseUrl, gameText, statTables } = storeToRefs(worldTablesStore);
const worldWeaponArtStore = useWorldWeaponArtStore();
const { weaponIdArtMap } = storeToRefs(worldWeaponArtStore);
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
      :game-data-base-url
      :game-text
      :kills-map="archiveKillsMap"
      :progress-map="archiveProgressMap"
      :section-entries-map="archiveData.sectionEntriesMap"
      :text-map="archiveData.textMap"
      :weapon-data-map="statTables.weaponDataMap"
      :weapon-id-art-map
      @close="closeScreen()"
      @read-book="(entryId) => readBook(entryId)"
    />
  </template>
</template>
