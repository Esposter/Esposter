import { getComponentName } from "#src/services/getComponentName";
import { describe, expect, test } from "vitest";

describe(getComponentName, () => {
  test.each([
    ["a component at the root", "Button.vue", "Button"],
    ["the folders prefixing the file name", "base/foo-bar/Button.vue", "BaseFooBarButton"],
    ["a file name repeating its folder", "Login/LoginScreen.vue", "LoginScreen"],
    ["a file name repeating the last of its folders", "Ab/Bc/BcCd.vue", "AbBcCd"],
    ["a file name repeating two folders", "Ab/Bc/AbBcCd.vue", "AbBcCd"],
    ["a file named after its folder", "Ab/Ab.vue", "Ab"],
    ["a file name starting with a folder's word only in part", "Ab/Abc.vue", "AbAbc"],
    ["a file named after a folder nested in a folder of its name", "Foo/Foo/Foo.vue", "Foo"],
    ["an index file", "Ab/Bc/Index.vue", "AbBc"],
    [
      "a file name repeating a camel-cased folder's last word",
      "Resource/Sheet/FindReplace/ReplaceButton.vue",
      "ResourceSheetFindReplaceButton",
    ],
    ["a client mode suffix", "Message/Layout.client.vue", "MessageLayout"],
  ])("derives %s", (_title, componentPath, name) => {
    expect.hasAssertions();

    expect(getComponentName(componentPath)).toBe(name);
  });
});
