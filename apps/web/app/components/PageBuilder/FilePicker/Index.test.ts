// @vitest-environment nuxt
import type { ResourceFile } from "#shared/models/resource/ResourceFile";
import type { VueWrapper } from "@vue/test-utils";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderFilePicker from "#src/components/PageBuilder/FilePicker/Index.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { MimeCategory, ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

// The file choices as the select lists them once it is opened: each option's title and the address it carries
const readOptions = async (component: Pick<VueWrapper, "findAll" | "get">) => {
  await component.get('[role="combobox"]').trigger("click");
  await flushPromises();
  return component
    .findAll('[role="option"]')
    .map((option) => ({ title: option.text(), value: option.attributes("data-id") }));
};

describe("pageBuilderFilePicker", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const IMAGE_FILE: ResourceFile = { mimetype: "image/png", size: 2048, url: "/api/resource-assets/a" };
  const OTHER_IMAGE_FILE: ResourceFile = { mimetype: "image/webp", size: 1024, url: "/api/resource-assets/b" };
  const VIDEO_FILE: ResourceFile = { mimetype: "video/mp4", size: 4096, url: "/api/resource-assets/c" };

  test("the picker lists the files the resource holds", async () => {
    expect.hasAssertions();

    trpcMsw.webpage.readResourceFiles.query(() => [IMAGE_FILE, OTHER_IMAGE_FILE]);
    const component = await mountSuspendedInHost(PageBuilderFilePicker, {
      props: { category: MimeCategory.Image, resourceId, type: ResourceType.Webpage },
    });
    await flushPromises();

    await expect(readOptions(component)).resolves.toStrictEqual([
      { title: "image/png, 2 KB", value: IMAGE_FILE.url },
      { title: "image/webp, 1 KB", value: OTHER_IMAGE_FILE.url },
    ]);
  });

  test("a video picker lists videos alone", async () => {
    expect.hasAssertions();

    trpcMsw.webpage.readResourceFiles.query(() => [IMAGE_FILE, VIDEO_FILE]);
    const component = await mountSuspendedInHost(PageBuilderFilePicker, {
      props: { category: MimeCategory.Video, resourceId, type: ResourceType.Webpage },
    });
    await flushPromises();

    await expect(readOptions(component)).resolves.toStrictEqual([{ title: "video/mp4, 4 KB", value: VIDEO_FILE.url }]);
  });
});
