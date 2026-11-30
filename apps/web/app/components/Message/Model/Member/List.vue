<script setup lang="ts">
import type { MemberDialogType } from "#src/models/message/user/MemberDialogType";
import type { Item } from "#src/models/shared/Item";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { getMemberGroups } from "#src/services/message/member/getMemberGroups";
import { getMemberListItems } from "#src/services/message/member/getMemberListItems";
import { getTopRole } from "#src/services/message/member/getTopRole";
import { LEFT_SPAN_BOTTOM_POSITION_AREA } from "#src/services/shared/constants";
import { useRoomStore } from "#src/store/message/room/index";
import { useRoleStore } from "#src/store/message/room/role";
import { useMemberStore } from "#src/store/message/user/member";
import { useStatusStore } from "#src/store/message/user/status";
import { DEFAULT_PAGE_LIMIT } from "@esposter/db-schema";

const { readMembers, readMoreMembers } = useReadMembers();
const { isError, isPending, refresh } = await readMembers();
const memberStore = useMemberStore();
const { hasMore, memberCount, memberCountsByTopRole, members } = storeToRefs(memberStore);
const roomStore = useRoomStore();
const { currentRoom } = storeToRefs(roomStore);
const roleStore = useRoleStore();
const { getMemberRoles } = roleStore;
const statusStore = useStatusStore();
const { getStatusMessage } = statusStore;
const memberMap = computed(() => new Map(members.value.map((member) => [member.id, member])));
const memberItems = computed(() => {
  const room = currentRoom.value;
  if (!room) return [];
  return getMemberListItems(
    getMemberGroups(members.value, (userId) => getMemberRoles(room.id, userId)),
    memberCount.value,
    memberCountsByTopRole.value,
    getStatusMessage,
  );
});
// Discord tints the display name with the member's top role color
const getTopRoleColor = (userId: string) => {
  const room = currentRoom.value;
  return room ? getTopRole(getMemberRoles(room.id, userId))?.color || undefined : undefined;
};
// One profile for the whole list, hung off the row that opened it, and open only while its member is listed: one who
// Leaves takes the row it hung off with them
const profileMemberId = ref("");
const profileMember = computed(() => memberMap.value.get(profileMemberId.value));
const isProfileOpen = computed({
  get: () => profileMember.value !== undefined,
  set: (newIsProfileOpen) => {
    if (!newIsProfileOpen) profileMemberId.value = "";
  },
});
const profileAnchor = ref<HTMLElement>();
// The member whose actions were last asked for, from a right-click or their profile: a dialog an action opens outlives
// The profile's popover
const memberId = ref("");
const member = computed(() => memberMap.value.get(memberId.value));
const openedDialogType = ref<MemberDialogType>();
// Kept apart from the member above, which a right-click on another row moves while the dialog is still open
const dialogMember = ref<typeof member.value>();
const openDialog = (type: MemberDialogType) => {
  dialogMember.value = member.value;
  openedDialogType.value = type;
};
const { copyUserIdItem, friendItem, moderationItems } = useMemberActionItems(
  () => member.value ?? { displayName: "", id: "", name: "" },
  () => currentRoom.value?.id ?? "",
  openDialog,
);
const openProfile = (userId: string) => {
  const row = window.document.querySelector(`[data-member-id="${userId}"]`);
  if (!(row instanceof HTMLElement)) return;
  memberId.value = userId;
  profileAnchor.value = row;
  profileMemberId.value = userId;
};
const { getContextMenuProps } = useContextMenu();
// Everything the profile offers, and the profile itself, which the row opens on a click as well
const getContextMenuItems = (userId: string): Item[] => {
  memberId.value = userId;
  return [
    {
      meaning: UiIconMeaning.Person,
      onClick: () => {
        openProfile(userId);
      },
      title: "Profile",
    },
    ...(friendItem.value ? [friendItem.value] : []),
    copyUserIdItem,
    ...moderationItems.value,
  ];
};
</script>

<template>
  <div p-2 flex flex-col gap-2>
    <ul v-if="isPending" aria-busy="true" aria-label="Members" flex flex-col>
      <MessageModelMemberListItemSkeleton v-for="index of DEFAULT_PAGE_LIMIT" :key="index" />
    </ul>
    <UiErrorState v-else-if="isError" error="The members could not be loaded." @retry="refresh()" />
    <template v-else-if="currentRoom">
      <UiList
        :get-row-props="
          ({ value }) => ({ ...getContextMenuProps(value, () => getContextMenuItems(value)), 'data-member-id': value })
        "
        :items="memberItems"
        label="Members"
        @select="openProfile($event)"
      >
        <template #mark="{ item }">
          <MessageModelMemberStatusAvatar
            :id="item.value"
            :image="memberMap.get(item.value)?.image ?? null"
            :name="item.title"
            is-small
          />
        </template>
        <template #title="{ item }">
          <span :style="{ color: getTopRoleColor(item.value) }">{{ item.title }}</span>
        </template>
        <template #append="{ item }">
          <UiIcon
            v-if="currentRoom.userId === item.value"
            label="Room owner"
            :meaning="UiIconMeaning.Owner"
            text-warning
          />
        </template>
      </UiList>
      <UiPopover
        v-model:is-open="isProfileOpen"
        :anchor="profileAnchor"
        :label="profileMember?.displayName ?? ''"
        :position-area="LEFT_SPAN_BOTTOM_POSITION_AREA"
        width="18rem"
      >
        <MessageModelUserProfileCard v-if="profileMember" :user="profileMember" @open:dialog="openDialog($event)" />
      </UiPopover>
      <MessageModelMemberActionDialog
        v-if="openedDialogType && dialogMember"
        v-model:type="openedDialogType"
        :display-name="dialogMember.displayName"
        :room-id="currentRoom.id"
        :user="dialogMember"
      />
      <StyledWaypoint :is-active="hasMore" @change="(onComplete) => readMoreMembers(onComplete)">
        <ul aria-busy="true" aria-label="More members" flex flex-col>
          <MessageModelMemberListItemSkeleton v-for="index of DEFAULT_PAGE_LIMIT" :key="index" />
        </ul>
      </StyledWaypoint>
    </template>
  </div>
</template>
