<script setup lang="ts">
import { pluralize } from "#shared/util/text/pluralize";
import { createRouteParamValidator } from "#src/services/router/createRouteParamValidator";
import { createEntityNotFoundError } from "#src/services/shared/error/createEntityNotFoundError";
import { DatabaseEntityType, selectInviteInMessageSchema } from "@esposter/db-schema";
import { RoutePath } from "@esposter/shared";

definePageMeta({
  middleware: "auth",
  validate: createRouteParamValidator(selectInviteInMessageSchema.shape.id, "code"),
});

const { $trpc } = useNuxtApp();
const route = useRoute();
const { code } = route.params;
const invite = await $trpc.invite.readInvite.query(code);
if (!invite) throw createEntityNotFoundError(DatabaseEntityType.Invite, code);
else if (invite.isMember) await navigateTo(RoutePath.Messages(invite.roomId));
</script>

<!-- The invite is the page, so it stands in the middle of it rather than in a modal over nothing: who asks, where to,
     How many are there, and the one thing to do -->
<template>
  <NuxtLayout>
    <Head>
      <Title>Invite</Title>
    </Head>
    <div p-4 flex h-full items-center justify-center ui-body>
      <section p-8 text-center flex flex-col gap-4 max-w-sm w-full items-center ui-frame>
        <UiAvatar :image="invite.user.image ?? ''" :name="invite.user.name" is-large />
        <div flex flex-col gap-1>
          <p text-muted>{{ invite.user.name }} invited you to join</p>
          <h1 ui-title>{{ invite.room.name }}</h1>
          <p text-sm text-muted>
            {{ invite.room.memberCount }}
            {{ pluralize("Member", invite.room.memberCount) }}
          </p>
        </div>
        <MessageModelRoomInviteAcceptButton :code />
      </section>
    </div>
  </NuxtLayout>
</template>
