# Pure Vapor App

An application root created as a Vapor app, with no interop plugin installed, so the virtual-DOM runtime leaves the client bundle and the baseline size drops with it. The [Vapor program](../vapor-mode-program/design.md) converts the components the repo owns beneath a virtual-DOM root instead, and this page is the stop sign for going further before its triggers hold.

## Why deferred

Four things outside the repo hold it, and each is named by its owner's own words.

- **Nuxt cannot host it.** Its documentation lists "full Vapor apps are not yet supported", its page and layout outlets, error boundary and client-only wrapper are virtual-DOM components, and its server build has no Vapor exports under Vue's node condition.
- **Suspense has no Vapor form.** Vue's release notes say Suspense is unsupported in Vapor-only mode, and the roadmap leaves its Vapor implementation unchecked. Nuxt wraps every page in one.
- **Vuetify 0's components are virtual DOM.** Its guide calls Vapor-native builds the real fix, and every wrapper in the repo's `Ui*` layer holds one.
- **Custom renderers have no Vapor form.** TresJS renders through one, so the Genshin world's scene components stay virtual DOM until the [scene components change](../../../changes/architecture-scene-components/design.md) removes TresJS, and a Vapor root that holds them needs the interop plugin that this idea exists to drop.

A fifth, smaller thing sits behind them: the test utilities have no Vapor mount, and Vize documents Vapor as experimental.

## Revisit when

All five blockers in the sections above must hold at once: Nuxt documents full Vapor apps as supported, Vue ships a Vapor Suspense, Vuetify 0 ships Vapor-native components, the test utilities mount Vapor components and Vize stops documenting Vapor as experimental, and the main app holds no custom-renderer component, which the scene components change makes true once its last phase removes TresJS. Until then the interop tree stays the answer.

## Cheaper interim

The interop tree the program builds. Every component the repo owns is Vapor and only the root and the renderer-bound components stay in the virtual DOM, which gives the per-component rendering gain and leaves the bundle-size gain for this idea.
