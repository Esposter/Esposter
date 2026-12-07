import type { EffectScope } from "vue";

export interface OnlineSubscribableContext {
  isMounted: Readonly<Ref<boolean>>;
  scope?: EffectScope | undefined;
}
