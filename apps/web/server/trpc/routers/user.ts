import type { CallBackgroundBlob } from "#server/models/message/call/CallBackgroundBlob";
import type { CallBackground } from "#shared/models/message/call/CallBackground";
import type {
  ApiKeyPermissions,
  DataExportInUser,
  DeleteAccountQueueMessage,
  ExportUserDataQueueMessage,
  UserInAuth,
  UserSettingsInMessage,
  UserStatusInMessage,
} from "@esposter/db-schema";
import type { SetNonNullable } from "type-fest";

import { auth } from "#server/auth";
import { checkIsServableCallBackground } from "#server/services/message/call/checkIsServableCallBackground";
import { getCallBackgroundBlobName } from "#server/services/message/call/getCallBackgroundBlobName";
import { readCallBackgroundBlobs } from "#server/services/message/call/readCallBackgroundBlobs";
import { getJobQueue } from "#server/services/queue/getJobQueue";
import { publishBlobDeletion } from "#server/services/queue/publishBlobDeletion";
import { publishBlobPrefixDeletion } from "#server/services/queue/publishBlobPrefixDeletion";
import { callUserObjects } from "#server/services/realtime/callUserObjects";
import { confirmBlobUpload } from "#server/services/storage/confirmBlobUpload";
import { deleteOversizedUpload } from "#server/services/storage/deleteOversizedUpload";
import { getBucket } from "#server/services/storage/getBucket";
import { getPublicAssetUrl } from "#server/services/storage/getPublicAssetUrl";
import { getStorageCredentials } from "#server/services/storage/getStorageCredentials";
import { deleteAccountSessions } from "#server/services/user/deleteAccountSessions";
import { getDataExportLink } from "#server/services/user/getDataExportLink";
import { getStatusVisibleWhere } from "#server/services/user/getStatusVisibleWhere";
import { getInvalidOperationError } from "#server/trpc/guards/getInvalidOperationError";
import { requireEntity } from "#server/trpc/guards/requireEntity";
import { requireMutation } from "#server/trpc/guards/requireMutation";
import { router } from "#server/trpc/index";
import { standardAuthedProcedure } from "#server/trpc/procedure/standardAuthedProcedure";
import { standardRateLimitedProcedure } from "#server/trpc/procedure/standardRateLimitedProcedure";
import { generateCallBackgroundUploadUrlInputSchema } from "#shared/models/db/user/GenerateCallBackgroundUploadUrlInput";
import { generateDataExportLinkInputSchema } from "#shared/models/db/user/GenerateDataExportLinkInput";
import { generateProfileImageUploadUrlInputSchema } from "#shared/models/db/user/GenerateProfileImageUploadUrlInput";
import { readUserInputSchema } from "#shared/models/db/user/ReadUserInput";
import { updateUserInputSchema } from "#shared/models/db/user/UpdateUserInput";
import { upsertStatusInputSchema } from "#shared/models/db/user/UpsertStatusInput";
import { userStatusIdsInputSchema } from "#shared/models/db/user/UserStatusIdsInput";
import { updateUserSettingsInputSchema } from "#shared/models/db/userSettings/UpdateUserSettingsInput";
import { callBackgroundSlotSchema } from "#shared/models/message/call/CallBackgroundSlot";
import { MAX_FILE_REQUEST_SIZE } from "#shared/services/app/constants";
import { IMAGE_UPLOAD_MIME_TYPES } from "#shared/services/file/constants";
import { MAX_CALL_BACKGROUND_SIZE_BYTES } from "#shared/services/message/constants";
import {
  createPresignedGetUrl,
  createPresignedPutUrl,
  inJsonArray,
  readActiveDataExport,
  readDataExport,
} from "@esposter/db";
import {
  createApiKeyInputSchema,
  DatabaseEntityType,
  dataExportsInUser,
  DataExportStatus,
  DEFAULT_AUTO_IDLE_THRESHOLD_MS,
  DEFAULT_INPUT_SENSITIVITY_DECIBELS,
  DEFAULT_MICROPHONE_VOLUME_PERCENTAGE,
  DEFAULT_PUSH_TO_TALK_RELEASE_DELAY_MS,
  DEFAULT_SPEAKER_VOLUME_PERCENTAGE,
  getDetectedUserStatus,
  getUserProfileImageBlobName,
  NO_ROW_VERSION,
  NoiseSuppressionMode,
  QueueJob,
  StorageBucket,
  userSettingsInMessage,
  usersInAuth,
  UserStatus,
  userStatusesInMessage,
  VoiceInputMode,
} from "@esposter/db-schema";
import { getResultAsync, noop, Operation } from "@esposter/shared";
import { and, eq } from "drizzle-orm";

export const userRouter = router({
  // The upload lands in R2 without the bucket binding, so the listing it changes is woken by this confirm, which the
  // Client sends once the upload has landed. The cap is still checked by the listing, as it was before
  confirmCallBackgroundUpload: standardAuthedProcedure
    .input(callBackgroundSlotSchema)
    .mutation<void>(({ ctx, input: { slot } }) => {
      confirmBlobUpload(StorageBucket.UserAssets, getCallBackgroundBlobName(ctx.user.id, slot));
    }),
  // Made here rather than by the plugin's own client call, which may not set a key's permissions: the server is the one
  // Side that can, so the scopes a key holds are the ones its owner ticked. Answers with the whole key, which is stored
  // Only hashed, so the owner is shown it once
  createApiKey: standardAuthedProcedure
    .meta({
      staticReason:
        "The key list is read through the auth client rather than a tRPC query, and the new key is shown to its owner once",
    })
    .input(createApiKeyInputSchema)
    .mutation<string>(async ({ ctx, input: { mcpScopes, name } }) => {
      const { key } = await auth.api.createApiKey({
        body: { name, permissions: { mcp: mcpScopes } satisfies ApiKeyPermissions, userId: ctx.user.id },
      });
      return key;
    }),
  // Takes no input: the typed confirmation is the settings page's, and nothing here could be a way round it. The
  // Marker is set first, then the sweep is published, and the sessions end last, so a failed publish leaves the person
  // Signed in to ask again: that retry sets the same marker and publishes again, and each step is idempotent
  deleteAccount: standardAuthedProcedure
    .meta({ staticReason: "Ends the owner's sessions, so no reader is left signed in to refetch the change" })
    .mutation<void>(async ({ ctx }) => {
      const userId = ctx.user.id;
      await ctx.db.update(usersInAuth).set({ deletionRequestedAt: new Date() }).where(eq(usersInAuth.id, userId));
      const data: DeleteAccountQueueMessage = { userId };
      // Fatal, unlike the best-effort publishes after a write: this message is the only thing that starts the sweep, so
      // A send that only logged its failure would leave a marked account that nothing sweeps
      await getResultAsync(() => getJobQueue(QueueJob.DeleteAccount).send(data)).match(noop, (error) => {
        throw error;
      });
      await deleteAccountSessions(ctx);
    }),
  deleteCallBackground: standardAuthedProcedure
    .input(callBackgroundSlotSchema)
    .mutation<void>(async ({ ctx, input: { slot } }) => {
      const userId = ctx.user.id;
      // Published as a bounded prefix rather than as the name itself, because a slot's name is fixed: a replace
      // And a delete address the same blob, so a redelivered delete would take the replacement with it. The
      // Bound is the instant the delete was decided, so a slot re-uploaded after it keeps its new image and the
      // Worst case is a blob nothing points at rather than a background that vanishes after being replaced.
      // The settings row keeps naming a slot that no longer resolves, which the picker already renders as no
      // Background - so there is nothing to unwind here and no cleanup pass to schedule
      await publishBlobPrefixDeletion(
        StorageBucket.UserAssets,
        getCallBackgroundBlobName(userId, slot),
        new Date(),
      ).match(noop, console.error);
    }),
  generateCallBackgroundUploadUrl: standardAuthedProcedure
    .meta({
      staticReason:
        "A presigned upload url: the blob changes when the client uploads to it, which confirmCallBackgroundUpload publishes",
    })
    .input(generateCallBackgroundUploadUrlInputSchema)
    .mutation<string>(({ ctx, input: { mimetype, size, slot } }) => {
      if (size > MAX_CALL_BACKGROUND_SIZE_BYTES || !IMAGE_UPLOAD_MIME_TYPES.includes(mimetype))
        throw getInvalidOperationError(
          Operation.Create,
          DatabaseEntityType.CallBackground,
          JSON.stringify({ mimetype, size }),
        );

      // No listing stands between the request and the target: the slot is already bounded by its schema, and a
      // Count read here could only ever be out of date - a delete is reclaimed by a worker, so a slot freed a
      // Moment ago would still read as taken and refuse the replacement the user just made room for
      return createPresignedPutUrl(
        getStorageCredentials(),
        StorageBucket.UserAssets,
        getCallBackgroundBlobName(ctx.user.id, slot),
        mimetype,
      );
    }),
  // An export that is another person's is not found rather than refused, so its existence is not disclosed. The
  // Readiness and expiry checks are the service's, since they read the row the same way for every caller
  generateDataExportLink: standardAuthedProcedure
    .meta({ staticReason: "A presigned download link to an export the owner holds, which changes no state" })
    .input(generateDataExportLinkInputSchema)
    .mutation<string>(async ({ ctx, input }) => {
      const dataExport = await requireEntity(
        ctx.db.query.dataExportsInUser.findFirst({ where: { id: { eq: input }, userId: { eq: ctx.user.id } } }),
        DatabaseEntityType.DataExport,
        input,
      );
      return getDataExportLink(dataExport);
    }),
  generateProfileImageUploadUrl: standardAuthedProcedure
    .meta({
      staticReason:
        "A presigned upload url: the image changes when the client saves it through updateUser, which publishes the topic",
    })
    .input(generateProfileImageUploadUrlInputSchema)
    .mutation<{ presignedUrl: string; publicUrl: string }>(async ({ ctx, input: { mimetype, size } }) => {
      // Refused before a write url is signed, as a call background's is: the signed type keeps the object an image, and
      // The size is the cap the client already checks before it asks
      if (size > MAX_FILE_REQUEST_SIZE || !IMAGE_UPLOAD_MIME_TYPES.includes(mimetype))
        throw getInvalidOperationError(Operation.Create, DatabaseEntityType.File, JSON.stringify({ mimetype, size }));

      const blobName = getUserProfileImageBlobName(ctx.user.id);
      const presignedUrl = await createPresignedPutUrl(
        getStorageCredentials(),
        StorageBucket.PublicUserAssets,
        blobName,
        mimetype,
      );
      return { presignedUrl, publicUrl: getPublicAssetUrl(StorageBucket.PublicUserAssets, blobName) };
    }),
  readCallBackgrounds: standardAuthedProcedure.query<CallBackground[]>(async ({ ctx }) => {
    const userId = ctx.user.id;
    const bucket = getBucket(StorageBucket.UserAssets);
    const callBackgroundBlobs = await readCallBackgroundBlobs(bucket, userId);
    // Partitioned in one pass rather than filtered twice, so the cap is applied to each slot exactly once
    const servableCallBackgroundBlobs: CallBackgroundBlob[] = [];
    const unservableBlobNames: string[] = [];
    for (const callBackgroundBlob of callBackgroundBlobs)
      if (checkIsServableCallBackground(callBackgroundBlob)) servableCallBackgroundBlobs.push(callBackgroundBlob);
      else unservableBlobNames.push(callBackgroundBlob.name);
    // A slot that came back over the cap is dropped from what the picker receives and reclaimed through the
    // Same event every other blob delete goes through. Best-effort: a dropped publish only leaves a slot
    // Occupied by a blob nothing will ever hand out
    await publishBlobDeletion(StorageBucket.UserAssets, unservableBlobNames).match(noop, console.error);
    return Promise.all(
      servableCallBackgroundBlobs.map(async ({ name, slot }) => ({
        presignedUrl: await createPresignedGetUrl(getStorageCredentials(), StorageBucket.UserAssets, name),
        slot,
      })),
    );
  }),
  // The export the settings page shows, read by the reader the jobs' export test reads the same way
  readDataExport: standardAuthedProcedure.query<DataExportInUser | undefined>(({ ctx }) =>
    readDataExport(ctx.db, ctx.user.id),
  ),
  readStatuses: standardAuthedProcedure
    .meta({ staticReason: "The user object pushes each status change to its sockets as a typed event" })
    .input(userStatusIdsInputSchema)
    .query<SetNonNullable<UserStatusInMessage, "status">[]>(async ({ ctx, input }) => {
      // A user the caller may not see is left out, not answered with the default below, which is for a visible user
      const visibleUserStatuses = await ctx.db
        .select({ status: userStatusesInMessage, userId: usersInAuth.id })
        .from(usersInAuth)
        .leftJoin(userStatusesInMessage, eq(userStatusesInMessage.userId, usersInAuth.id))
        .where(and(inJsonArray(usersInAuth.id, input), getStatusVisibleWhere(ctx.db, ctx.user.id)));

      return visibleUserStatuses.map(({ status, userId }): SetNonNullable<UserStatusInMessage, "status"> => {
        if (status) return { ...status, status: getDetectedUserStatus(status) };
        // A user with no status row is treated as online: a row is inserted the moment they go offline, so
        // Its absence is the only state left
        return {
          createdAt: new Date(),
          deletedAt: null,
          expiresAt: null,
          isConnected: true,
          message: "",
          status: UserStatus.Online,
          updatedAt: new Date(),
          userId,
          version: NO_ROW_VERSION,
        };
      });
    }),
  // Public profile identity — projects only the allowlisted columns so private fields (email) never
  // Leave the database, and runs unauthenticated on the rate-limited procedure
  readUser: standardRateLimitedProcedure
    .input(readUserInputSchema)
    .query<Pick<UserInAuth, "biography" | "image" | "name">>(({ ctx, input }) =>
      requireEntity(
        ctx.db.query.usersInAuth.findFirst({
          columns: { biography: true, image: true, name: true },
          where: { id: { eq: input } },
        }),
        DatabaseEntityType.User,
        input,
      ),
    ),
  readUserSettings: standardAuthedProcedure.query<UserSettingsInMessage>(async ({ ctx }) => {
    const foundUserSettings = await ctx.db.query.userSettingsInMessage.findFirst({
      where: { userId: { eq: ctx.user.id } },
    });
    if (foundUserSettings) return foundUserSettings;
    // No row yet — return the defaults without persisting; the first update upserts the row
    else
      return {
        autoIdleThresholdMs: DEFAULT_AUTO_IDLE_THRESHOLD_MS,
        createdAt: new Date(),
        deletedAt: null,
        inputSensitivityDecibels: DEFAULT_INPUT_SENSITIVITY_DECIBELS,
        isDeafenOnJoin: false,
        isMuteOnJoin: false,
        microphoneVolumePercentage: DEFAULT_MICROPHONE_VOLUME_PERCENTAGE,
        noiseSuppressionMode: NoiseSuppressionMode.Custom,
        pushToTalkKeybind: "",
        pushToTalkReleaseDelayMs: DEFAULT_PUSH_TO_TALK_RELEASE_DELAY_MS,
        speakerVolumePercentage: DEFAULT_SPEAKER_VOLUME_PERCENTAGE,
        updatedAt: new Date(),
        userId: ctx.user.id,
        version: NO_ROW_VERSION,
        virtualBackground: "",
        voiceInputMode: VoiceInputMode.VoiceActivity,
      } satisfies UserSettingsInMessage;
  }),
  // A request while one is queued or building conflicts with that export's row, so nothing is inserted and the
  // Active one comes back unpublished. The event goes out after the row lands; a refused publish deletes the row, so
  // The retry queues a new export rather than returning one that nothing will build
  requestDataExport: standardAuthedProcedure.mutation<DataExportInUser>(async ({ ctx }) => {
    const userId = ctx.user.id;
    const [insertedDataExport] = await ctx.db
      .insert(dataExportsInUser)
      .values({ dataExportStatus: DataExportStatus.Queued, userId })
      .onConflictDoNothing()
      .returning();
    if (insertedDataExport) {
      const data: ExportUserDataQueueMessage = { dataExportId: insertedDataExport.id };
      await getResultAsync(() => getJobQueue(QueueJob.ExportUserData).send(data)).match(noop, async (error) => {
        await ctx.db.delete(dataExportsInUser).where(eq(dataExportsInUser.id, insertedDataExport.id));
        throw error;
      });
      return insertedDataExport;
    } else {
      const activeDataExport = readActiveDataExport(ctx.db, userId);
      return requireEntity(activeDataExport, DatabaseEntityType.DataExport, userId);
    }
  }),
  // A save's row names the person, so the rooms, requests, blocks and posts that show them are woken by the write
  // Itself
  updateUser: standardAuthedProcedure.input(updateUserInputSchema).mutation<UserInAuth>(async ({ ctx, input }) => {
    // A save naming the profile image checks the bytes it holds, since the presigned PUT bounds none of them: an object
    // Over the cap is deleted and the save refused, so the row never names an image the cap does not allow
    const profileImageBlobName = getUserProfileImageBlobName(ctx.user.id);
    if (
      input.image === getPublicAssetUrl(StorageBucket.PublicUserAssets, profileImageBlobName) &&
      (await deleteOversizedUpload(StorageBucket.PublicUserAssets, profileImageBlobName, MAX_FILE_REQUEST_SIZE))
    )
      throw getInvalidOperationError(Operation.Update, DatabaseEntityType.User, ctx.user.id);

    return requireMutation(
      (await ctx.db.update(usersInAuth).set(input).where(eq(usersInAuth.id, ctx.user.id)).returning())[0],
      Operation.Update,
      DatabaseEntityType.User,
      ctx.user.id,
    );
  }),
  upsertStatus: standardAuthedProcedure
    .meta({ staticReason: "The user object pushes each status change to its sockets as a typed event" })
    .input(upsertStatusInputSchema)
    .mutation<SetNonNullable<UserStatusInMessage, "status">>(async ({ ctx, input }) => {
      const upsertedStatus = requireMutation(
        (
          await ctx.db
            .insert(userStatusesInMessage)
            .values({ ...input, userId: ctx.user.id })
            .onConflictDoUpdate({ set: input, target: userStatusesInMessage.userId })
            .returning()
        )[0],
        Operation.Update,
        DatabaseEntityType.UserStatus,
        JSON.stringify(input),
      );

      const detectedStatus = { ...upsertedStatus, status: getDetectedUserStatus(upsertedStatus) };
      await callUserObjects([ctx.user.id], (userObject) => userObject.upsertStatus(detectedStatus));
      return detectedStatus;
    }),
  upsertUserSettings: standardAuthedProcedure
    .input(updateUserSettingsInputSchema)
    .mutation<UserSettingsInMessage>(async ({ ctx, input }) =>
      requireMutation(
        (
          await ctx.db
            .insert(userSettingsInMessage)
            .values({ ...input, userId: ctx.user.id })
            .onConflictDoUpdate({ set: input, target: userSettingsInMessage.userId })
            .returning()
        )[0],
        Operation.Update,
        DatabaseEntityType.UserSettings,
        JSON.stringify(input),
      ),
    ),
});
