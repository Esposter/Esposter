// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { clickDialogButton } from "#src/components/Ui/clickDialogButton.test";
import UserApiKeysCard from "#src/components/User/ApiKeysCard/Index.vue";
import { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";
import { apiKeyDelete } from "#src/services/auth/apiKeyDelete.test";
import { apiKeyList } from "#src/services/auth/apiKeyList.test";
import { DOMWrapper, flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

const mountCard = () =>
  mountSuspendedInHost(UserApiKeysCard, {
    attachTo: document.body,
    props: { section: UserSettingsPageSection.ApiKeys },
  });

// The delete dialog is drawn in the body, outside the card, so its confirm is found there by its label
describe("userApiKeysCard", () => {
  const apiKey = { createdAt: new Date(0), id: v7(), name: "name", permissions: null, start: "start" };

  test("draws the loading rows while the keys are out", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    apiKeyList.mockImplementationOnce(async () => {
      await readGate;
      return { data: { apiKeys: [] }, error: null };
    });
    const component = await mountCard();

    expect(component.find('[aria-busy="true"]').exists()).toBe(true);
    expect(component.text()).not.toContain("No API keys");

    releaseRead();
    await flushPromises();
  });

  test("a failed read draws the error state, and its retry reads the keys again", async () => {
    expect.hasAssertions();

    apiKeyList
      .mockResolvedValueOnce({ data: null, error: { message: " " } })
      .mockResolvedValueOnce({ data: { apiKeys: [apiKey] }, error: null });
    const component = await mountCard();
    await flushPromises();

    expect(component.get('[role="alert"]').get("p").text()).toBe("Something went wrong");

    await component.get('[role="alert"]').get("button").trigger("click");
    await flushPromises();

    expect(component.findAll("li")).toHaveLength(1);
  });

  test("a read that holds no keys says so", async () => {
    expect.hasAssertions();

    apiKeyList.mockResolvedValueOnce({ data: { apiKeys: [] }, error: null });
    const component = await mountCard();
    await flushPromises();

    expect(component.get("p[ui-heading]").text()).toBe("No API keys");
  });

  // The key stays listed while its delete is out, and a refused delete leaves it listed rather than putting it back
  test("a delete keeps the key listed until the server answers, and a refused one leaves it listed", async () => {
    expect.hasAssertions();

    const { promise: heldDelete, resolve: answerDelete } = Promise.withResolvers<unknown>();
    const { promise: deleteReceived, resolve: onDeleteReceived } = Promise.withResolvers<void>();
    apiKeyList.mockResolvedValue({ data: { apiKeys: [apiKey] }, error: null });
    apiKeyDelete.mockImplementationOnce(async () => {
      onDeleteReceived();
      return heldDelete;
    });
    const component = await mountCard();
    await flushPromises();
    await component.get("li button").trigger("click");
    await flushPromises();
    await clickDialogButton(new DOMWrapper(document.body), "Delete");
    await deleteReceived;
    await flushPromises();

    expect(component.findAll("li")).toHaveLength(1);

    answerDelete({ data: null, error: { message: " " } });
    await flushPromises();

    expect(component.findAll("li")).toHaveLength(1);
  });
});
