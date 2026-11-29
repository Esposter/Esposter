// @vitest-environment nuxt
import type { SessionSummary } from "#server/models/session/SessionSummary";

import UiErrorState from "#src/components/Ui/ErrorState.vue";
import UserSessionsCardConfirmRevokeDialog from "#src/components/User/SessionsCard/ConfirmRevokeDialog.vue";
import UserSessionsCard from "#src/components/User/SessionsCard/Index.vue";
import UserSessionsCardRow from "#src/components/User/SessionsCard/Row.vue";
import UserSettingsListSkeleton from "#src/components/User/Settings/ListSkeleton.vue";
import { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { TRPCError } from "@trpc/server";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

const mountCard = () => mountSuspended(UserSessionsCard, { props: { section: UserSettingsPageSection.Sessions } });

describe("userSessionsCard", () => {
  const { trpcMsw } = setupMswTrpc();
  const session: SessionSummary = { deviceLabel: "a", id: v7(), isCurrent: false, updatedAt: new Date(0) };

  test("draws the loading rows while the sessions are out", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    trpcMsw.session.readSessions.query(async () => {
      await readGate;
      return [session];
    });
    const component = await mountCard();

    expect(component.findComponent(UserSettingsListSkeleton).exists()).toBe(true);
    expect(component.findComponent(UserSessionsCardRow).exists()).toBe(false);

    releaseRead();
    await flushPromises();
  });

  test("a failed read draws the error state, and its retry reads the sessions again", async () => {
    expect.hasAssertions();

    const readSessions = vi
      .fn<() => SessionSummary[]>()
      .mockImplementationOnce(() => {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: " " });
      })
      .mockReturnValue([session]);
    trpcMsw.session.readSessions.query(readSessions);
    const component = await mountCard();
    await flushPromises();

    expect(component.findComponent(UiErrorState).exists()).toBe(true);

    await component.findComponent(UiErrorState).get("button").trigger("click");
    await flushPromises();

    expect(readSessions).toHaveBeenCalledTimes(2);
    expect(component.findAllComponents(UserSessionsCardRow)).toHaveLength(1);
  });

  // The session stays listed while its revoke is out, and a refused revoke leaves it listed
  test("a revoke keeps the session listed until the server answers, and a refused one leaves it listed", async () => {
    expect.hasAssertions();

    const { promise: heldRevoke, reject: refuseRevoke } = Promise.withResolvers<void>();
    const { promise: revokeReceived, resolve: onRevokeReceived } = Promise.withResolvers<void>();
    trpcMsw.session.readSessions.query(() => [session]);
    trpcMsw.session.deleteSession.mutation(() => {
      onRevokeReceived();
      return heldRevoke;
    });
    const component = await mountCard();
    await flushPromises();
    component.findComponent(UserSessionsCardRow).vm.$emit("revoke");
    await flushPromises();
    const revoking = component.findComponent(UserSessionsCardConfirmRevokeDialog).props("revoke")();
    await revokeReceived;
    await flushPromises();

    expect(component.findAllComponents(UserSessionsCardRow)).toHaveLength(1);

    refuseRevoke(new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: " " }));
    await revoking;
    await flushPromises();

    expect(component.findAllComponents(UserSessionsCardRow)).toHaveLength(1);
  });
});
