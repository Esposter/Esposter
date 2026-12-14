import type { ComponentMountingOptions, VueWrapper } from "@vue/test-utils";
import type { Component } from "vue";

import { InjectionKeyMap } from "#src/services/shared/InjectionKeyMap";
import { getTestPinia } from "#src/test/fixtures/getTestPinia.test";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { mountInHost } from "#src/test/mountInHost.test";
import { afterEach, describe } from "vitest";

// Mount returns a wrapper typed against the concrete component instance, which is not assignable
// To the default VueWrapper<ComponentPublicInstance>; teardown only ever needs unmount.
type UnmountableWrapper = Pick<VueWrapper, "unmount">;

export const setupGameObjectSuite = () => {
  const sceneKey = "a";
  let wrapper: undefined | UnmountableWrapper;

  const mountGameObject = <TComponent extends Component>(
    component: TComponent,
    options?: ComponentMountingOptions<TComponent>,
  ) => {
    const mountedWrapper = mountInHost(component, {
      ...options,
      global: { plugins: [getTestPinia()], provide: { [InjectionKeyMap.SceneKey]: sceneKey } },
    });
    wrapper = mountedWrapper;
    return mountedWrapper;
  };

  const unmountGameObject = () => {
    wrapper?.unmount();
    wrapper = undefined;
  };

  afterEach(() => {
    unmountGameObject();
    removeTestScene(sceneKey);
  });

  return { mountGameObject, sceneKey, unmountGameObject };
};

describe.todo("setupGameObjectSuite");
