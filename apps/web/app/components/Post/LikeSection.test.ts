// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PostLikeSection from "#src/components/Post/LikeSection.vue";
import { createPost } from "#src/services/post/createPost.test";
import { describe, expect, test } from "vitest";

describe("postLikeSection", () => {
  // The default session is a guest's, so no sign-in is set up here
  test("a guest sees both vote buttons", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(PostLikeSection, { props: { post: createPost() } });

    expect(component.findAll("button")).toHaveLength(2);
  });
});
