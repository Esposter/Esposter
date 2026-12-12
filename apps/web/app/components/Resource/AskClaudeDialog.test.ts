// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceAskClaudeDialog from "#src/components/Resource/AskClaudeDialog.vue";
import { apiKeyList } from "#src/services/auth/authClient.test";
import { getAssistantPrompt } from "#src/services/resource/getAssistantPrompt";
import { McpScope } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { afterEach, assert, describe, expect, test } from "vitest";

describe("resourceAskClaudeDialog", () => {
  const resourcesKeyList = { data: { apiKeys: [{ permissions: { mcp: [McpScope.Resources] } }] }, error: null };

  afterEach(() => {
    document.body.innerHTML = "";
  });

  test("the steps to connect a key are shown when none holds the scope", async () => {
    expect.hasAssertions();

    apiKeyList.mockResolvedValue({ data: { apiKeys: [{ permissions: null }] }, error: null });
    await mountSuspendedInHost(ResourceAskClaudeDialog, {
      attachTo: document.body,
      props: { modelValue: true, resource: createResourceListItem() },
    });
    await flushPromises();

    expect(document.body.textContent).toMatchInlineSnapshot(
      `"Ask ClaudeFull screenClose Create an API key with the Resources scope for the agent to edit with, and keep it for its connection.  API keys "`,
    );
    expect(document.body.querySelector("input")).toBeNull();
  });

  test("the prompt naming the resource is offered for copying once a line is typed", async () => {
    expect.hasAssertions();

    apiKeyList.mockResolvedValue(resourcesKeyList);
    const resource = createResourceListItem();
    await mountSuspendedInHost(ResourceAskClaudeDialog, {
      attachTo: document.body,
      props: { modelValue: true, resource },
    });
    await flushPromises();
    const input = document.body.querySelector("input");
    assert.exists(input);

    expect(document.body.querySelector("code")).toBeNull();

    input.value = "a";
    input.dispatchEvent(new Event("input"));
    await flushPromises();

    expect(document.body.querySelector("code")?.textContent).toBe(getAssistantPrompt(resource, "a"));
  });

  test("the close control is drawn in the footer, outside the body", async () => {
    expect.hasAssertions();

    apiKeyList.mockResolvedValue(resourcesKeyList);
    await mountSuspendedInHost(ResourceAskClaudeDialog, {
      attachTo: document.body,
      props: { modelValue: true, resource: createResourceListItem() },
    });
    await flushPromises();
    const footer = document.body.querySelector("footer");

    expect(footer?.textContent).toBe("Close");
    expect(footer?.closest("[ui-region-body]")).toBeNull();
  });

  // A failed read of the keys is drawn as the failure with its retry, not as a key that holds the scope
  test("a failed read of the keys is drawn as the failure rather than offering the prompt", async () => {
    expect.hasAssertions();

    apiKeyList.mockResolvedValue({ data: null, error: { message: " " } });
    await mountSuspendedInHost(ResourceAskClaudeDialog, {
      attachTo: document.body,
      props: { modelValue: true, resource: createResourceListItem() },
    });
    await flushPromises();

    expect(document.body.textContent).toMatchInlineSnapshot(
      `"Ask ClaudeFull screenCloseSomething went wrong Try againClose"`,
    );
  });
});
