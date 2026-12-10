import type { Plugin } from "vite";

// The Vue render mode an app declares. Interop keeps the virtual-DOM renderer, which the client bundle needs while any
// Component still renders through it. Vapor-only forbids it, since every component then compiles as Vapor.
export const VueRenderMode = { Interop: "interop", VaporOnly: "vapor-only" } as const;
export type VueRenderMode = (typeof VueRenderMode)[keyof typeof VueRenderMode];

type RenderedBundle = Record<string, { modules?: Record<string, RenderedModule>; type: string }>;
interface RenderedModule {
  code?: null | string;
  renderedExports?: readonly string[];
}

const RENDERER_EXPORT = "createRenderer";
// A renderer's declaration starts its own line. A comment naming the function does not: a kept function's comment
// Survives tree-shaking, so reading the text alone would report a renderer that the build dropped.
const RENDERER_DECLARATION_REGEX = /^\s*function\s+baseCreateRenderer\s*\(/mu;
// Whether a module of the client bundle keeps the virtual-DOM renderer, judged from the bundler's own record: the
// Export It kept, or the declaration it rendered
const checkRendererKept = ({ code, renderedExports = [] }: RenderedModule): boolean =>
  renderedExports.includes(RENDERER_EXPORT) || RENDERER_DECLARATION_REGEX.test(code ?? "");
// The failure a build's client bundle raises under its declared mode, naming each module that keeps the renderer, or
// None when the mode allows it. Only the client environment is checked: the server render is virtual DOM whatever the
// Client declares.
export const readRendererCheckFailure = (mode: VueRenderMode, bundle: RenderedBundle): string | undefined => {
  if (mode !== VueRenderMode.VaporOnly) return undefined;
  const rendererModuleIds = Object.values(bundle).flatMap((chunk) =>
    chunk.type === "chunk"
      ? Object.entries(chunk.modules ?? {})
          .filter(([, module]) => checkRendererKept(module))
          .map(([id]) => id)
      : [],
  );
  return rendererModuleIds.length === 0
    ? undefined
    : `The app declares vapor-only, but its client bundle keeps the virtual-DOM renderer in: ${rendererModuleIds.join(", ")}`;
};

export const vueRendererCheckPlugin = (mode: VueRenderMode): Plugin => ({
  generateBundle(_options, bundle) {
    if (this.environment.name !== "client") return;
    const failure = readRendererCheckFailure(mode, bundle);
    if (failure !== undefined) this.error(failure);
  },
  name: "vue-renderer-check",
});
