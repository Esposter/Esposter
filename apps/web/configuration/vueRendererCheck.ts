import type { Plugin } from "vite";

// The Vue render mode an app declares. Interop keeps the virtual-DOM renderer, which the client bundle needs while any
// component still renders through it. Vapor-only forbids it, since every component then compiles as Vapor.
export type VueRenderMode = "interop" | "vapor-only";

interface RenderedModule {
  code?: string | null;
  renderedExports?: readonly string[];
}
type RenderedBundle = Record<string, { modules?: Record<string, RenderedModule>; type: string }>;

const RENDERER_EXPORT = "createRenderer";
// A renderer's declaration starts its own line. A comment naming the function does not: a kept function's comment
// survives tree-shaking, so reading the text alone would report a renderer that the build dropped.
const RENDERER_DECLARATION_REGEX = /^\s*function\s+baseCreateRenderer\s*\(/mu;

// Whether a module of the client bundle keeps the virtual-DOM renderer, judged from the bundler's own record: the export
// it kept, or the declaration it rendered
export const isRendererKept = ({ code, renderedExports = [] }: RenderedModule): boolean =>
  renderedExports.includes(RENDERER_EXPORT) || RENDERER_DECLARATION_REGEX.test(code ?? "");

// The failure a build's client bundle raises under its declared mode, naming each module that keeps the renderer, or
// none when the mode allows it. Only the client environment is checked: the server render is virtual DOM whatever the
// client declares.
export const readRendererCheckFailure = (mode: VueRenderMode, bundle: RenderedBundle): string | undefined => {
  if (mode !== "vapor-only") return undefined;
  const rendererModuleIds = Object.values(bundle).flatMap((chunk) =>
    chunk.type === "chunk"
      ? Object.entries(chunk.modules ?? {})
          .filter(([, module]) => isRendererKept(module))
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
