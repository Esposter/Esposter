// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import UserProfileHeader from "#src/components/User/Profile/Header.vue";
import { useSession } from "#src/services/auth/authClient.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("userProfileHeader", () => {
  const userId = v7();
  const user = { biography: "biography", image: "", name: "name" };
  const mountHeader = (viewerId: string, profileUserId: string) => {
    useSession.mockReturnValue({ data: ref({ user: { id: viewerId } }) });
    return mountSuspendedInHost(UserProfileHeader, { props: { user, userId: profileUserId } });
  };

  // The edit entry point is the one thing on this header that is about the reader rather than about the profile,
  // So it is the one thing that must not render on someone else's
  test.each([
    ["offers the edit entry point on the reader's own profile", userId, ["Edit profile"]],
    ["offers no edit entry point on another user's profile", v7(), []],
  ])("%s", async (_description, viewerId, links) => {
    expect.hasAssertions();

    const component = await mountHeader(viewerId, userId);

    expect(component.findAll("a").map((link) => link.text())).toStrictEqual(links);
  });
});
