import { achievementsInAchievement } from "#src/schema/achievement/achievementsInAchievement";
import { userAchievementsInAchievement } from "#src/schema/achievement/userAchievementsInAchievement";
import { bookmarksInApp } from "#src/schema/app/bookmarksInApp";
import { accountsInAuth } from "#src/schema/auth/accountsInAuth";
import { apiKeysInAuth } from "#src/schema/auth/apiKeysInAuth";
import { sessionsInAuth } from "#src/schema/auth/sessionsInAuth";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { verificationsInAuth } from "#src/schema/auth/verificationsInAuth";
import { appUsersInMessage } from "#src/schema/message/appUsersInMessage";
import { bansInMessage } from "#src/schema/message/bansInMessage";
import { callSessionsInMessage } from "#src/schema/message/callSessionsInMessage";
import { invitesInMessage } from "#src/schema/message/invitesInMessage";
import { moderationLogsInMessage } from "#src/schema/message/moderationLogsInMessage";
import { moderationNotesInMessage } from "#src/schema/message/moderationNotesInMessage";
import { roomCategoriesInMessage } from "#src/schema/message/roomCategoriesInMessage";
import { roomEmojisInMessage } from "#src/schema/message/roomEmojisInMessage";
import { roomFiltersInMessage } from "#src/schema/message/roomFiltersInMessage";
import { roomMemberPermissionsInMessage } from "#src/schema/message/roomMemberPermissionsInMessage";
import { roomRolesInMessage } from "#src/schema/message/roomRolesInMessage";
import { roomsInMessage } from "#src/schema/message/roomsInMessage";
import { searchHistoriesInMessage } from "#src/schema/message/searchHistoriesInMessage";
import { threadFollowsInMessage } from "#src/schema/message/threadFollowsInMessage";
import { userSettingsInMessage } from "#src/schema/message/userSettingsInMessage";
import { userStatusesInMessage } from "#src/schema/message/userStatusesInMessage";
import { usersToRoomRolesInMessage } from "#src/schema/message/usersToRoomRolesInMessage";
import { usersToRoomsInMessage } from "#src/schema/message/usersToRoomsInMessage";
import { webhooksInMessage } from "#src/schema/message/webhooksInMessage";
import { notificationsInNotification } from "#src/schema/notification/notificationsInNotification";
import { pushSubscriptionsInNotification } from "#src/schema/notification/pushSubscriptionsInNotification";
import { likesInPost } from "#src/schema/post/likesInPost";
import { postsInPost } from "#src/schema/post/postsInPost";
import { programParticipantsInResource } from "#src/schema/resource/programParticipantsInResource";
import { resourceAccessesInResource } from "#src/schema/resource/resourceAccessesInResource";
import { resourceActivitiesInResource } from "#src/schema/resource/resourceActivitiesInResource";
import { resourceFavoritesInResource } from "#src/schema/resource/resourceFavoritesInResource";
import { resourceLinksInResource } from "#src/schema/resource/resourceLinksInResource";
import { resourceObjectLocksInResource } from "#src/schema/resource/resourceObjectLocksInResource";
import { resourcePublicationsInResource } from "#src/schema/resource/resourcePublicationsInResource";
import { resourcesInResource } from "#src/schema/resource/resourcesInResource";
import { resourceVersionAssetsInResource } from "#src/schema/resource/resourceVersionAssetsInResource";
import { resourceVersionsInResource } from "#src/schema/resource/resourceVersionsInResource";
import { resourceViewsInResource } from "#src/schema/resource/resourceViewsInResource";
import { resourceWorkingAssetsInResource } from "#src/schema/resource/resourceWorkingAssetsInResource";
import { surveyResponsesInResource } from "#src/schema/resource/surveyResponsesInResource";
import { blocksInSocial } from "#src/schema/social/blocksInSocial";
import { friendRequestsInSocial } from "#src/schema/social/friendRequestsInSocial";
import { friendsInSocial } from "#src/schema/social/friendsInSocial";
import { storageLedgerInStorage } from "#src/schema/storage/storageLedgerInStorage";
import { dataExportsInUser } from "#src/schema/user/dataExportsInUser";

export const schema = {
  accountsInAuth,
  achievementsInAchievement,
  apiKeysInAuth,
  appUsersInMessage,
  bansInMessage,
  blocksInSocial,
  bookmarksInApp,
  callSessionsInMessage,
  dataExportsInUser,
  friendRequestsInSocial,
  friendsInSocial,
  invitesInMessage,
  likesInPost,
  moderationLogsInMessage,
  moderationNotesInMessage,
  notificationsInNotification,
  postsInPost,
  programParticipantsInResource,
  pushSubscriptionsInNotification,
  resourceAccessesInResource,
  resourceActivitiesInResource,
  resourceFavoritesInResource,
  resourceLinksInResource,
  resourceObjectLocksInResource,
  resourcePublicationsInResource,
  resourcesInResource,
  resourceVersionAssetsInResource,
  resourceVersionsInResource,
  resourceViewsInResource,
  resourceWorkingAssetsInResource,
  roomCategoriesInMessage,
  roomEmojisInMessage,
  roomFiltersInMessage,
  roomMemberPermissionsInMessage,
  roomRolesInMessage,
  roomsInMessage,
  searchHistoriesInMessage,
  sessionsInAuth,
  storageLedgerInStorage,
  surveyResponsesInResource,
  threadFollowsInMessage,
  userAchievementsInAchievement,
  userSettingsInMessage,
  usersInAuth,
  userStatusesInMessage,
  usersToRoomRolesInMessage,
  usersToRoomsInMessage,
  verificationsInAuth,
  webhooksInMessage,
};
// The D1 tables whose soft deletes the overlay reads back as tombstones, so the nightly purge removes their tombstones.
// A table under schema/ joins the list by calling createTombstoneIndex in its definition, the index the purge reads.
// An object's table calls it too, but its alarm purges it inside the object, and this purge reads D1 alone, so it is
// Not listed. A D1 table's deletedAt column comes from the metadata, so that column alone cannot tell them apart.
// The recycle bin's table is soft-deleted too, but its own purge destroys it on its own retention, so it is not listed.
// The registry test fails when a server statement soft-deletes a table this list does not name.
export const OVERLAY_TOMBSTONE_TABLES = [
  appUsersInMessage,
  bansInMessage,
  blocksInSocial,
  bookmarksInApp,
  friendRequestsInSocial,
  friendsInSocial,
  invitesInMessage,
  likesInPost,
  notificationsInNotification,
  postsInPost,
  resourceFavoritesInResource,
  resourcePublicationsInResource,
  roomCategoriesInMessage,
  roomEmojisInMessage,
  roomMemberPermissionsInMessage,
  roomRolesInMessage,
  roomsInMessage,
  usersToRoomRolesInMessage,
  usersToRoomsInMessage,
  webhooksInMessage,
] as const;
