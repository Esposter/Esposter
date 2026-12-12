// @vitest-environment nuxt
/* oxlint-disable selector-ban/no-restricted-syntax -- exception: the exposed findings are what the tests read */
import type { EmailDocument } from "#src/models/pageBuilder/EmailDocument";

import { EmailValidationLevel } from "#shared/models/pageBuilder/EmailValidationLevel";
import { PageBuilderDevice } from "#shared/models/pageBuilder/PageBuilderDevice";
import { DEVICE_WIDTH_MAP } from "#shared/services/pageBuilder/constants";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderEmailPreview from "#src/components/PageBuilder/Email/Preview.vue";
import { EditorFindingSeverity } from "#src/models/editor/EditorFindingSeverity";
import { RESOURCE_AUTOSAVE_DEBOUNCE_MS } from "#src/services/resource/constants";
import { TRPC_CLIENT_PATH } from "#src/services/trpc/constants";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { takeOne, waitForSynchronizedFunctions } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { MjmlNodeType } from "mjml-blocks";
import http from "node:http";
import { v7 } from "uuid";
import { afterEach, describe, expect, test, vi } from "vitest";

describe("pageBuilderEmailPreview", () => {
  const { server, trpcMsw } = setupMswTrpc();

  // Hooks after run last-in first-out, so this runs before the harness's afterEach, which waits a turn on setTimeout
  afterEach(() => {
    vi.useRealTimers();
  });

  const html = "a";
  const message = "a";
  const warningMessage = "b";
  const emailDocument: EmailDocument = { content: [], root: { props: { lang: "", title: "" } } };

  test("preview shows the compiled email at mobile width", async () => {
    expect.hasAssertions();

    trpcMsw.email.compile.mutation(() => ({ html }));
    const wrapper = await mountSuspendedInHost(PageBuilderEmailPreview, {
      props: { device: PageBuilderDevice.Mobile, emailDocument },
    });
    await waitForSynchronizedFunctions();
    await flushPromises();

    const frame = wrapper.find<HTMLIFrameElement>("iframe");

    expect(frame.attributes("srcdoc")).toBe(html);
    expect(frame.element.style.width).toBe(`${DEVICE_WIDTH_MAP[PageBuilderDevice.Mobile]}px`);

    wrapper.unmount();
  });

  test("a refused compile keeps the last good message", async () => {
    expect.hasAssertions();

    trpcMsw.email.compile.mutation(() => ({ html }));
    const wrapper = await mountSuspendedInHost(PageBuilderEmailPreview, {
      props: { device: PageBuilderDevice.Desktop, emailDocument },
    });
    await waitForSynchronizedFunctions();
    await flushPromises();

    // The refusal comes back for the edit, which the preview compiles on the autosave's cadence
    const { promise: isRefused, resolve: signalRefused } = Promise.withResolvers<void>();
    trpcMsw.email.compile.mutation(() => {
      signalRefused();
      return { message, messages: [] };
    });
    const editedEmailDocument: EmailDocument = {
      ...emailDocument,
      root: { props: { lang: "", preview: html, title: "" } },
    };
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    await wrapper.setProps({ emailDocument: editedEmailDocument });
    await vi.advanceTimersByTimeAsync(RESOURCE_AUTOSAVE_DEBOUNCE_MS);
    await isRefused;
    await flushPromises();

    expect(wrapper.find("iframe").attributes("srcdoc")).toBe(html);
    expect(wrapper.findComponent(PageBuilderEmailPreview).vm.findings).toStrictEqual([
      { message, nodeId: "", severity: EditorFindingSeverity.Error },
    ]);

    wrapper.unmount();
  });

  test("a validator message becomes a finding", async () => {
    expect.hasAssertions();

    trpcMsw.email.compile.mutation(() => ({
      message,
      messages: [
        { level: EmailValidationLevel.Strict, message },
        { level: EmailValidationLevel.Soft, message: warningMessage },
      ],
    }));
    const wrapper = await mountSuspendedInHost(PageBuilderEmailPreview, {
      props: { device: PageBuilderDevice.Desktop, emailDocument },
    });
    await waitForSynchronizedFunctions();
    await flushPromises();

    expect(wrapper.findComponent(PageBuilderEmailPreview).vm.findings).toStrictEqual([
      { message, nodeId: "", severity: EditorFindingSeverity.Error },
      { message: warningMessage, nodeId: "", severity: EditorFindingSeverity.Warning },
    ]);

    wrapper.unmount();
  });

  test("the preview frame is sandboxed to scripts with no same-origin access", async () => {
    expect.hasAssertions();

    trpcMsw.email.compile.mutation(() => ({ html }));
    const wrapper = await mountSuspendedInHost(PageBuilderEmailPreview, {
      props: { device: PageBuilderDevice.Desktop, emailDocument },
    });
    await waitForSynchronizedFunctions();
    await flushPromises();

    expect(wrapper.find("iframe").attributes("sandbox")).toBe("allow-scripts");

    wrapper.unmount();
  });

  test("a long email previews as a short one", async () => {
    expect.hasAssertions();

    // Long enough that a query would carry the document in its request line, past the server's header limit
    const longText = "a".repeat(http.maxHeaderSize);
    const longEmailDocument: EmailDocument = {
      content: [
        {
          props: {
            children: [
              {
                props: {
                  children: [
                    {
                      props: {
                        content: {
                          content: [{ content: [{ text: longText, type: "text" }], type: "paragraph" }],
                          type: "doc",
                        },
                        id: v7(),
                      },
                      type: MjmlNodeType.Text,
                    },
                  ],
                  id: v7(),
                },
                type: MjmlNodeType.Column,
              },
            ],
            id: v7(),
          },
          type: MjmlNodeType.Section,
        },
      ],
      root: { props: { lang: "", title: "" } },
    };
    const compile = vi.fn<(input: unknown) => void>();
    const requests: Request[] = [];
    const onRequestStart = ({ request }: { request: Request }) => {
      requests.push(request);
    };
    trpcMsw.email.compile.mutation(({ input }) => {
      compile(input);
      return { html };
    });
    server.events.on("request:start", onRequestStart);
    const wrapper = await mountSuspendedInHost(PageBuilderEmailPreview, {
      props: { device: PageBuilderDevice.Desktop, emailDocument: longEmailDocument },
    });
    await waitForSynchronizedFunctions();
    await flushPromises();
    server.events.removeListener("request:start", onRequestStart);

    expect(encodeURIComponent(JSON.stringify(longEmailDocument)).length).toBeGreaterThan(http.maxHeaderSize);
    expect(requests.map(({ method, url }) => ({ method, url }))).toStrictEqual([
      { method: "POST", url: `${window.location.origin}${TRPC_CLIENT_PATH}/email.compile` },
    ]);
    expect(compile).toHaveBeenCalledExactlyOnceWith(longEmailDocument);
    expect(wrapper.find("iframe").attributes("srcdoc")).toBe(html);

    wrapper.unmount();
  });

  test("a run of edits compiles once", async () => {
    expect.hasAssertions();

    trpcMsw.email.compile.mutation(() => ({ html }));
    const wrapper = await mountSuspendedInHost(PageBuilderEmailPreview, {
      props: { device: PageBuilderDevice.Desktop, emailDocument },
    });
    await waitForSynchronizedFunctions();
    await flushPromises();

    // The mount's compile is answered above, so this resolver counts only the requests the edits make
    const { promise: isCompiled, resolve: signalCompiled } = Promise.withResolvers<void>();
    const compile = vi.fn<(input: unknown) => void>();
    trpcMsw.email.compile.mutation(({ input }) => {
      compile(input);
      signalCompiled();
      return { html };
    });
    const edits = ["a", "aa", "aaa"].map((preview) => ({
      ...emailDocument,
      root: { props: { lang: "", preview, title: "" } },
    }));
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    for (const edit of edits)
      // Each edit is its own watcher flush, the way a keystroke is, and the last one is the document compiled.
      /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Order is the contract: each edit must flush
         before the next */
      await wrapper.setProps({ emailDocument: edit });

    await vi.advanceTimersByTimeAsync(RESOURCE_AUTOSAVE_DEBOUNCE_MS);
    await isCompiled;
    await flushPromises();

    expect(compile).toHaveBeenCalledExactlyOnceWith(takeOne(edits, edits.length - 1));

    wrapper.unmount();
  });
});
