<script setup lang="ts">
import MailScreen from "#src/components/Mail/Screen/Index.vue";
import { useWorldMailStore } from "#src/store/economy/mail";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const emit = defineEmits<{ close: [] }>();
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { gameText, materialDataMap, nameText } = storeToRefs(worldTablesStore);
const { worldNow } = storeToRefs(worldSessionStore);
const worldFriendshipStore = useWorldFriendshipStore();
const { friendshipLevels } = storeToRefs(worldFriendshipStore);
const worldMailStore = useWorldMailStore();
const { isBagFull, mailData, mails } = storeToRefs(worldMailStore);
const { claim, claimAll, deleteGift, deleteRead, markMailRead, toggleMailPin } = worldMailStore;
</script>

<template>
  <!-- oxlint-disable vue/no-restricted-syntax -- exception: the Mail screen's own confirm dialog asks first and emits a
       delete only once the player confirms -->
  <MailScreen
    v-if="mailData"
    :birthday-mail-ids="mailData.birthdayMailIds"
    :can-claim="friendshipLevels !== undefined"
    :game-text
    :is-bag-full
    :mail-rows="mailData.mailRows"
    :max-mail-count="mailData.maxMailCount"
    :mails
    :material-data-map
    :names="nameText"
    :now="worldNow"
    :text-map="mailData.textMap"
    @claim="(mail) => claim(mail)"
    @claim-all="claimAll()"
    @close="emit('close')"
    @delete-gift="(mail) => deleteGift(mail)"
    @delete-read="deleteRead()"
    @read="(mail) => markMailRead(mail)"
    @pin="(mail) => toggleMailPin(mail)"
  />
  <!-- oxlint-enable vue/no-restricted-syntax -->
</template>
