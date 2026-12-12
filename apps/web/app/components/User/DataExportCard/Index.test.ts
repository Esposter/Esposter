// @vitest-environment nuxt
import type { DataExportInUser } from "@esposter/db-schema";
import type { VueWrapper } from "@vue/test-utils";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import UserDataExportCard from "#src/components/User/DataExportCard/Index.vue";
import { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { DataExportStatus } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

const checkHasButton = (component: VueWrapper, label: string) =>
  component.findAll("button").some((button) => button.text() === label);
const getButton = (component: VueWrapper, label: string) => {
  const button = component.findAll("button").find((element) => element.text() === label);
  assert.exists(button);
  return button;
};
const mountCard = () =>
  mountSuspendedInHost(UserDataExportCard, {
    attachTo: document.body,
    props: { section: UserSettingsPageSection.DataExport },
  });

describe("userDataExportCard", () => {
  // Only the date is pinned: the card's expiry check reads the clock, and the flushes between steps still run on real
  // Timers
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  const { trpcMsw } = setupMswTrpc();
  const id = v7();
  const epoch = new Date(0);
  const nextDay = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds"));
  const link = "https://example.com";
  const failureReason = "failureReason";
  const baseDataExport: DataExportInUser = {
    blobName: "blobName",
    createdAt: epoch,
    dataExportStatus: DataExportStatus.Queued,
    deletedAt: null,
    expiresAt: null,
    failureReason: null,
    id,
    readyAt: null,
    requestedAt: epoch,
    updatedAt: epoch,
    userId: "userId",
    version: 0,
  };

  test("requests no export until the reader asks for one", async () => {
    expect.hasAssertions();

    const requestDataExport = vi.fn<() => DataExportInUser>(() => baseDataExport);
    trpcMsw.user.readDataExport.query(() => undefined);
    trpcMsw.user.requestDataExport.mutation(requestDataExport);
    await mountCard();
    await flushPromises();

    expect(requestDataExport).not.toHaveBeenCalled();
  });

  test.each([DataExportStatus.Queued, DataExportStatus.Building, DataExportStatus.Failed])(
    "withholds the link while the export is %s",
    async (dataExportStatus) => {
      expect.hasAssertions();

      const generateDataExportLink = vi.fn<(input: string) => string>(() => link);
      trpcMsw.user.readDataExport.query(() => ({ ...baseDataExport, dataExportStatus }));
      trpcMsw.user.generateDataExportLink.mutation(({ input }) => generateDataExportLink(input));
      const component = await mountCard();
      await flushPromises();

      expect(checkHasButton(component, "Get download link")).toBe(false);
      expect(component.find("a").exists()).toBe(false);
      expect(generateDataExportLink).not.toHaveBeenCalled();
    },
  );

  test("shows a failed export without the reason the build recorded", async () => {
    expect.hasAssertions();

    trpcMsw.user.readDataExport.query(() => ({
      ...baseDataExport,
      dataExportStatus: DataExportStatus.Failed,
      failureReason,
    }));
    const component = await mountCard();
    await flushPromises();

    expect(checkHasButton(component, "Request export")).toBe(true);
    expect(component.text()).not.toContain(failureReason);
  });

  test("offers the link once the export is ready and unexpired", async () => {
    expect.hasAssertions();

    const generateDataExportLink = vi.fn<(input: string) => string>(() => link);
    trpcMsw.user.readDataExport.query(() => ({
      ...baseDataExport,
      dataExportStatus: DataExportStatus.Ready,
      expiresAt: nextDay,
      readyAt: epoch,
    }));
    trpcMsw.user.generateDataExportLink.mutation(({ input }) => generateDataExportLink(input));
    const component = await mountCard();
    await flushPromises();
    await getButton(component, "Get download link").trigger("click");
    await flushPromises();

    expect(generateDataExportLink).toHaveBeenCalledExactlyOnceWith(id);
    expect(component.get("a").attributes("href")).toBe(link);
  });

  test("withholds the link once the ready export has expired", async () => {
    expect.hasAssertions();

    const generateDataExportLink = vi.fn<(input: string) => string>(() => link);
    // Expiry at the instant of the check is already expired, the server's own boundary
    trpcMsw.user.readDataExport.query(() => ({
      ...baseDataExport,
      dataExportStatus: DataExportStatus.Ready,
      expiresAt: epoch,
      readyAt: epoch,
    }));
    trpcMsw.user.generateDataExportLink.mutation(({ input }) => generateDataExportLink(input));
    const component = await mountCard();
    await flushPromises();

    expect(checkHasButton(component, "Get download link")).toBe(false);
    expect(component.find("a").exists()).toBe(false);
    expect(generateDataExportLink).not.toHaveBeenCalled();
  });

  test("requests an export when none is in flight", async () => {
    expect.hasAssertions();

    const requestDataExport = vi.fn<() => DataExportInUser>(() => baseDataExport);
    trpcMsw.user.readDataExport.query(() => undefined);
    trpcMsw.user.requestDataExport.mutation(requestDataExport);
    const component = await mountCard();
    await flushPromises();
    await getButton(component, "Request export").trigger("click");
    await flushPromises();

    expect(requestDataExport).toHaveBeenCalledTimes(1);
  });
});
