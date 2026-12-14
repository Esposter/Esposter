// @vitest-environment nuxt
import type { SessionSummary } from "#server/models/session/SessionSummary";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { clickDialogButton } from "#src/components/Ui/clickDialogButton.test";
import UserSessionsCard from "#src/components/User/SessionsCard/Index.vue";
import { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

const mountCard = () =>
  mountSuspendedInHost(UserSessionsCard, { props: { section: UserSettingsPageSection.Sessions } });

// The card draws its revoke dialog among its own children, so the dialog's answer is found there by its label
describe("userSessionsCard", () => {
  const { trpcMsw } = setupMswTrpc();
  const session: SessionSummary = { deviceLabel: "deviceLabel", id: v7(), isCurrent: false, updatedAt: new Date(0) };

  test("draws the loading rows while the sessions are out", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    trpcMsw.session.readSessions.query(async () => {
      await readGate;
      return [session];
    });
    const component = await mountCard();

    expect(component.find('[aria-busy="true"]').exists()).toBe(true);
    expect(component.find("li").exists()).toBe(false);

    releaseRead();
    await flushPromises();
  });

  test("a failed read draws the error state, and its retry reads the sessions again", async () => {
    expect.hasAssertions();

    const readSessions = vi
      .fn<() => SessionSummary[]>()
      .mockImplementationOnce(() => {
        throw TEST_TRPC_ERROR;
      })
      .mockReturnValue([session]);
    trpcMsw.session.readSessions.query(readSessions);
    const component = await mountCard();
    await flushPromises();

    expect(component.get('[role="alert"]').get("p").text()).toBe("Something went wrong");

    await component.get('[role="alert"]').get("button").trigger("click");
    await flushPromises();

    expect(readSessions).toHaveBeenCalledTimes(2);
    expect(component.findAll("li")).toHaveLength(1);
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
    await component.get("li button").trigger("click");
    await flushPromises();
    await clickDialogButton(component, "Revoke");
    await revokeReceived;
    await flushPromises();

    expect(component.findAll("li")).toHaveLength(1);

    refuseRevoke(TEST_TRPC_ERROR);
    await flushPromises();

    expect(component.findAll("li")).toHaveLength(1);
  });
});
