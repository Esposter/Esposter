// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import UserDeleteAccountCard from "#src/components/User/DeleteAccountCard/Index.vue";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";
import { signOutOfBrowser } from "#src/services/auth/signOutOfBrowser";
import { useSession } from "#src/services/auth/useSession.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { RoutePath } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { afterEach, assert, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/auth/signOutOfBrowser"));

const getDialog = () => {
  const dialog = document.body.querySelector<HTMLElement>('[role="alertdialog"]');
  assert.exists(dialog);
  return dialog;
};
const getConfirmButton = () => {
  const button = getDialog().querySelector<HTMLButtonElement>(`button[data-variant="${UiButtonVariant.Danger}"]`);
  assert.exists(button);
  return button;
};
const typeName = (value: string) => {
  const input = getDialog().querySelector<HTMLInputElement>("input");
  assert.exists(input);
  input.value = value;
  input.dispatchEvent(new Event("input"));
};

describe("userDeleteAccountCard", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  const { trpcMsw } = setupMswTrpc();
  const name = "name";
  const mountCard = () => {
    useSession.mockReturnValue({ data: ref({ user: { name } }) });
    return mountSuspendedInHost(UserDeleteAccountCard, {
      attachTo: document.body,
      props: { section: UserSettingsPageSection.DeleteAccount },
    });
  };

  test("does not delete on a click alone", async () => {
    expect.hasAssertions();

    const deleteAccount = vi.fn<() => void>();
    trpcMsw.user.deleteAccount.mutation(deleteAccount);
    const component = await mountCard();
    await component.get("button").trigger("click");
    await flushPromises();

    expect(getConfirmButton().disabled).toBe(true);

    getConfirmButton().click();
    await flushPromises();

    expect(deleteAccount).not.toHaveBeenCalled();
  });

  test("deletes only once the typed name matches the display name", async () => {
    expect.hasAssertions();

    const { promise: signedOutGate, resolve: onSignedOut } = Promise.withResolvers<void>();
    const deleteAccount = vi.fn<() => void>();
    trpcMsw.user.deleteAccount.mutation(deleteAccount);
    vi.mocked(signOutOfBrowser).mockImplementation(() => {
      onSignedOut();
      return Promise.resolve();
    });
    const component = await mountCard();
    await component.get("button").trigger("click");
    await flushPromises();

    // The match is exact, so the name with a trailing space is not it
    typeName(`${name} `);
    await flushPromises();
    getConfirmButton().click();
    await flushPromises();

    expect(deleteAccount).not.toHaveBeenCalled();

    typeName(name);
    await flushPromises();
    getConfirmButton().click();
    await signedOutGate;

    expect(deleteAccount).toHaveBeenCalledTimes(1);
    expect(signOutOfBrowser).toHaveBeenCalledExactlyOnceWith(RoutePath.Login);
  });

  test("stays open and does not sign out when the deletion fails", async () => {
    expect.hasAssertions();

    trpcMsw.user.deleteAccount.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    const component = await mountCard();
    await component.get("button").trigger("click");
    await flushPromises();
    typeName(name);
    await flushPromises();

    getConfirmButton().click();
    await flushPromises();

    // The refused delete keeps the dialog open with the name still typed, so the reader can try again
    expect(getDialog().querySelector<HTMLInputElement>("input")?.value).toBe(name);
    expect(signOutOfBrowser).not.toHaveBeenCalled();
  });
});
