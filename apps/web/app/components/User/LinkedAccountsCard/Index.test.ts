// @vitest-environment nuxt
import { SocialProvider } from "#shared/models/auth/SocialProvider";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { clickDialogButton } from "#src/components/Ui/clickDialogButton.test";
import UserLinkedAccountsCard from "#src/components/User/LinkedAccountsCard/Index.vue";
import { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";
import { listAccounts } from "#src/services/auth/listAccounts.test";
import { unlinkAccount } from "#src/services/auth/unlinkAccount.test";
import { toTitleCase } from "#src/util/text/toTitleCase";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, test } from "vitest";

const mountCard = () =>
  mountSuspendedInHost(UserLinkedAccountsCard, { props: { section: UserSettingsPageSection.LinkedAccounts } });

// A row is named by its provider's title, which it draws first
const getRow = (component: Awaited<ReturnType<typeof mountCard>>, provider: SocialProvider) => {
  const row = component.findAll("li").find((item) => item.text().startsWith(toTitleCase(provider)));
  assert.exists(row);
  return row;
};

// The unlink dialog is answered by the button of its footer that says Unlink
describe("userLinkedAccountsCard", () => {
  const accountId = v7();
  const otherAccountId = v7();

  test("draws the loading rows while the accounts are out", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    listAccounts.mockImplementationOnce(async () => {
      await readGate;
      return { data: [], error: null };
    });
    const component = await mountCard();

    expect(component.find('[aria-busy="true"]').exists()).toBe(true);
    expect(component.find("li").exists()).toBe(false);

    releaseRead();
    await flushPromises();
  });

  test("a failed read draws the error state, and its retry reads the accounts again", async () => {
    expect.hasAssertions();

    listAccounts
      .mockResolvedValueOnce({ data: null, error: { message: " " } })
      .mockResolvedValueOnce({ data: [], error: null });
    const component = await mountCard();
    await flushPromises();

    expect(component.get('[role="alert"]').get("p").text()).toBe("Something went wrong");

    await component.get('[role="alert"]').get("button").trigger("click");
    await flushPromises();

    expect(component.find('[role="alert"]').exists()).toBe(false);
    expect(listAccounts).toHaveBeenCalledTimes(2);
  });

  // The account stays linked while its unlink is out, and a refused unlink leaves it linked
  test("an unlink keeps the account linked until the server answers, and a refused one leaves it linked", async () => {
    expect.hasAssertions();

    const provider = SocialProvider.Github;
    const { promise: heldUnlink, reject: refuseUnlink } = Promise.withResolvers<unknown>();
    const { promise: unlinkReceived, resolve: onUnlinkReceived } = Promise.withResolvers<void>();
    listAccounts.mockResolvedValue({
      data: [
        { id: accountId, providerId: provider },
        { id: otherAccountId, providerId: SocialProvider.Google },
      ],
      error: null,
    });
    unlinkAccount.mockImplementationOnce(async () => {
      onUnlinkReceived();
      return heldUnlink;
    });
    const component = await mountCard();
    await flushPromises();
    await getRow(component, provider).get("button").trigger("click");
    await flushPromises();
    await clickDialogButton(component, "Unlink");
    await unlinkReceived;
    await flushPromises();

    expect(getRow(component, provider).get("button").text()).toBe("Unlink");

    refuseUnlink(new Error(" "));
    await flushPromises();

    expect(getRow(component, provider).get("button").text()).toBe("Unlink");
  });
});
