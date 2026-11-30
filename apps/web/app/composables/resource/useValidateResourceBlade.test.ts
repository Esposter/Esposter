// @vitest-environment nuxt
import type { ResourceInResource } from "@esposter/db-schema";

import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { ResourceBladeSlug } from "#src/models/resource/ResourceBladeSlug";
import { ResourceType } from "@esposter/db-schema";
import { mockNuxtImport } from "@nuxt/test-utils/runtime";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

const showErrorMock = vi.hoisted(() => vi.fn<() => void>());

mockNuxtImport("showError", () => showErrorMock);

describe(useValidateResourceBlade, () => {
  const resource = createResourceListItem({ resourceType: ResourceType.Note });

  test("404s a blade the loaded resource's type does not have", () => {
    expect.hasAssertions();

    Object.assign(useRouter().currentRoute.value.params, { id: resource.id });
    const scope = effectScope();
    scope.run(() => {
      useValidateResourceBlade(
        ref<ResourceInResource | undefined>(resource),
        ref<ResourceBladeSlug>(ResourceBladeSlug.Items),
      );
    });

    expect(showErrorMock).toHaveBeenCalledExactlyOnceWith(
      createError({ status: 404, statusText: "Resource blade not found" }),
    );

    scope.stop();
  });

  // A segment no blade is named by 404s on every type, so a typo never opens a blade by falling back to Overview
  test("404s a segment no blade is named by", () => {
    expect.hasAssertions();

    Object.assign(useRouter().currentRoute.value.params, { id: resource.id });
    const scope = effectScope();
    scope.run(() => {
      useValidateResourceBlade(ref<ResourceInResource | undefined>(resource), ref("calender"));
    });

    expect(showErrorMock).toHaveBeenCalledExactlyOnceWith(
      createError({ status: 404, statusText: "Resource blade not found" }),
    );

    scope.stop();
  });

  // Swapping to another resource keeps the page it leaves mounted until the next one resolves, while the route
  // Already names the next resource's blade — a todo list's Items judged against the note still loaded
  test("leaves a blade alone while the route names another resource", () => {
    expect.hasAssertions();

    Object.assign(useRouter().currentRoute.value.params, { id: v7() });
    const scope = effectScope();
    scope.run(() => {
      useValidateResourceBlade(
        ref<ResourceInResource | undefined>(resource),
        ref<ResourceBladeSlug>(ResourceBladeSlug.Items),
      );
    });

    expect(showErrorMock).not.toHaveBeenCalled();

    scope.stop();
  });
});
