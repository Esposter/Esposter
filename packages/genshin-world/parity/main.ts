/* oxlint-disable-next-line no-restricted-imports -- exception: the parity page reaches a published scene's own parts
   with no prop for a host to see */
import { createApp, h, nextTick, provide, reactive, ref, shallowRef } from "vue";

/* oxlint-disable selector-ban/no-restricted-syntax -- runtime: the parity page's entry runs only in a browser, never
   under server rendering */
import type { WitnessView } from "#parity/models/witness/WitnessView";
import type { SceneContext } from "#src/models/scene/SceneContext";
import type { SceneWitness } from "#src/models/scene/SceneWitness";

import "@fontsource/signika/600.css";
import { benchLoad } from "#parity/benchLoad";
import { benchScene } from "#parity/benchScene";
import { getSceneCamera } from "#parity/getSceneCamera";
import { getSceneFog } from "#parity/getSceneFog";
import { getScenePieces } from "#parity/getScenePieces";
import { getSceneSky } from "#parity/getSceneSky";
import { getSceneSurfaceDetail } from "#parity/getSceneSurfaceDetail";
import { getSceneWhiteBalance } from "#parity/getSceneWhiteBalance";
import { getScreenBoxStyle } from "#parity/getScreenBoxStyle";
import { NuxtTimeStub } from "#parity/NuxtTimeStub";
import { pauseAnimations } from "#parity/pauseAnimations";
import { recordError } from "#parity/recordError";
import { renderMusic } from "#parity/renderMusic";
import { loadScreen, screenNames } from "#parity/screens";
import { setSceneCloudColors } from "#parity/setSceneCloudColors";
import { setSceneCloudCover } from "#parity/setSceneCloudCover";
import { setSceneCloudHeights } from "#parity/setSceneCloudHeights";
import { setSceneCloudLayer } from "#parity/setSceneCloudLayer";
import { setSceneLights } from "#parity/setSceneLights";
import { setSceneSurfaceAmplitudes } from "#parity/setSceneSurfaceAmplitudes";
import { computeLabelSimilarityFromBase64 } from "#parity/surfaceStatistics/services/computeLabelSimilarityFromBase64";
import { computeSurfaceStatisticsFromBase64 } from "#parity/surfaceStatistics/services/computeSurfaceStatisticsFromBase64";
import { claimWitnessRenderers } from "#parity/witness/claimWitnessRenderers";
import { computeWitnessParts } from "#parity/witness/computeWitnessParts";
import { computeWitnessPoints } from "#parity/witness/computeWitnessPoints";
import { getWitnessFamilyOffsets } from "#parity/witness/getWitnessFamilyOffsets";
import { renderWitnessTargets } from "#parity/witness/renderWitnessTargets";
import { setWitnessView } from "#parity/witness/setWitnessView";
import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readCharacterPackPreloadSet } from "#src/services/character/readCharacterPackPreloadSet";
import { loginStoneLight } from "#src/services/login/scene/loginStoneLight";
import { loadWitness } from "#src/services/scene/loadWitness";
import { SceneContextKey } from "#src/services/scene/SceneContextKey";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import { capitalize, InvalidOperationError, jsonDateParse, noop, Operation } from "@esposter/shared";
import { StoneNodeMaterial } from "genshin-engine";
import { checkIsGameLanguage, GameLanguageGameTextLoaderMap } from "genshin-text";
import { HostedAssetPreloadStatus, useHostedAssetsPreload } from "hosted-assets";
import { createPinia } from "pinia";

// One screen at a time, by `?screen=<Name>`, or the list of them. `&motion` asks for a motion held at its start for the
// Tool that shoots it to set each moment: `entry` holds the screen's own animations as it mounts, and `props` lets
// Those finish, then applies the fixture's motion props and holds the transitions they start. `data-parity-ready` marks
// The page drawn, holding the screen's name, or nothing for the list, so a name with no fixture is told apart, and
// `data-parity-error` a failure nothing caught, so a tool waiting on a screen that will never be ready fails with it.
// `&backdrop=<file>` draws that image under the screen, for an overlay shot over the frame it is judged against,
// `&backdropBlurred` says it is that frame itself, whose world the game has blurred already, so the screen blurs none,
// `&variant=<name>` renders the fixture's variant of that name, and `&witness=<layout>` draws a scene's exports in
// Place of its own parts, from the layout the shooting browser serves there, claimed by the fixture's
// `witnessComponents` entry `&witnessComponent=<name>` names, failing on a name it lacks. A tool sets the screen's
// Props as it runs, to play a motion at known moments, benches a scene's frames or its load from a moment on, and
// Renders a segment of the Login's music to score it. `&windowLeft=<px>` mounts the screen's box that many pixels from
// The left edge, as a frame that pillarboxes the game window draws it, 1920 pixels wide
window.addEventListener("error", ({ error }) => {
  recordError(error);
});
window.addEventListener("unhandledrejection", ({ reason }) => {
  recordError(reason);
});
// A surface's statistics, reduced on the GPU for the host, which hands each array over as base64 and keeps the rest
Reflect.set(window, "computeSurfaceStatistics", computeSurfaceStatisticsFromBase64);
Reflect.set(window, "computeLabelSimilarity", computeLabelSimilarityFromBase64);
// The page's long frames from its start, which the load bench reads the main thread's time held by, those the observer
// Has yet to hand over among them, so the frame just drawn is never left out
const longFrames: PerformanceEntry[] = [];
const longFrameObserver = new PerformanceObserver((list) => {
  longFrames.push(...list.getEntries());
});
if (PerformanceObserver.supportedEntryTypes.includes("long-animation-frame"))
  longFrameObserver.observe({ buffered: true, type: "long-animation-frame" });
const readLongFrames = (): readonly PerformanceEntry[] => {
  longFrames.push(...longFrameObserver.takeRecords());
  return longFrames;
};
const searchParameters = new URLSearchParams(window.location.search);
const name = searchParameters.get("screen");
const motion = searchParameters.get("motion");
const screen = await loadScreen(name);
const root = window.document.querySelector("#app");
const sceneContext = shallowRef<SceneContext>();
// The window the character packs download in, which the app runs in the opening before the world loads, so the load
// Bench leaves it out of the world's requests
let packWindow: { from: number; to: number } | undefined;
// A world screen draws its characters from the packs the cache holds, so the page fills the cache before the screen
// Mounts. A download that fails throws, so the page records it and the screen never mounts with no character in it
if (screen?.directory.startsWith("World/")) {
  const from = performance.now();
  const { preload, status } = useHostedAssetsPreload(() => readCharacterPackPreloadSet(GAME_DATA_LOCAL_BASE_URL), noop);
  await preload();
  if (status.value === HostedAssetPreloadStatus.Failed)
    throw new InvalidOperationError(Operation.Read, "character packs", "failed to download");
  packWindow = { from, to: performance.now() };
}
if (screen && root) {
  const { component } = screen;
  // A reference judging the screen in another state than its fixture's hands its own props, as JSON, over the fixture's
  const referenceProps = searchParameters.get("props");
  const variant = searchParameters.get("variant");
  const props = reactive({
    ...screen.props,
    ...(variant ? screen.variants?.[variant] : {}),
    ...(referenceProps ? jsonDateParse<Record<string, unknown>>(referenceProps) : {}),
  });
  // A reference in another language hands a screen taking the game's words that language's own, as its reader sees them
  const { language } = props;
  if ("gameText" in props && typeof language === "string" && checkIsGameLanguage(language))
    props.gameText = await GameLanguageGameTextLoaderMap[language]();
  // A frame that pillarboxes the game window draws the screen from that window's left edge: its usual 1920 by 1080
  // Canvas, at a unit of one, as the game draws its interface at the window's height. The frame clips what overflows
  // Its right
  const windowLeft = searchParameters.get("windowLeft");
  const backdrop = searchParameters.get("backdrop");
  // Drawn pixel for pixel, since it is scaled by the page's device ratio alone, so it matches its reference exactly
  if (backdrop) {
    Object.assign(window.document.body.style, {
      background: `url("${backdrop}") center / 100% 100% no-repeat`,
      imageRendering: "pixelated",
    });
    // A backdrop that is the reference's own frame is the world as the game shows it behind the screen, its blur and
    // Wash already in it, so a screen's own world blur and wash are not drawn over it a second time
    if (searchParameters.has("backdropBlurred"))
      window.document.head.append(
        Object.assign(window.document.createElement("style"), { textContent: ".world-backdrop { display: none; }" }),
      );
  }
  const { promise: ready, resolve: resolveReady } = Promise.withResolvers<void>();
  const readyProps = screen.readyEvent ? { [`on${capitalize(screen.readyEvent)}`]: resolveReady } : {};
  if (!screen.readyEvent) resolveReady();
  const witnessLayoutUrl = searchParameters.get("witness");
  // A component the fixture does not list is a typo in the tool's URL, or a scene that claims none of its exports
  const getClaims = (witnessComponent: string) => {
    const claims = screen.witnessComponents?.[witnessComponent];
    if (!claims)
      throw new InvalidOperationError(Operation.Read, witnessComponent, "not a witness component of the screen");
    return claims;
  };
  // Lit as the login's stone is, by the game's deferred pass from its stone light, whichever scene draws the exports
  const parts = witnessLayoutUrl
    ? (
        await loadWitness(
          witnessLayoutUrl,
          () => new StoneNodeMaterial(loginStoneLight),
          getClaims(searchParameters.get("witnessComponent") ?? "").witnessFamilies,
        )
      ).parts
    : undefined;
  const witness: SceneWitness | undefined = parts
    ? {
        families: ref(parts.children.map(({ name: family }) => family)),
        isAlone: ref(false),
        isClockHeld: ref(false),
        parts,
      }
    : undefined;
  const app = createApp({
    setup: () => {
      provide(SceneContextKey, sceneContext);
      if (witness) provide(SceneWitnessKey, witness);
      return () => {
        const screenNode = h(component, { ...props, ...readyProps });
        return windowLeft === null
          ? screenNode
          : h("div", { style: getScreenBoxStyle(Number(windowLeft)) }, screenNode);
      };
    },
  });
  // A component's failure Vue would only log, recorded like any other
  app.config.errorHandler = (error) => {
    console.error(error);
    recordError(error);
  };
  // NuxtTime is the Nuxt app's component, which the page has no Nuxt app to register, so the stub stands in for it
  app.component("NuxtTime", NuxtTimeStub);
  // The session keeps what its features share in a store, which the host installs
  app.use(createPinia());
  app.mount(root);
  Reflect.set(window, "setScreenProps", (screenProps: Record<string, unknown>) => Object.assign(props, screenProps));
  Reflect.set(window, "checkSceneRendered", () => sceneContext.value !== undefined);
  Reflect.set(window, "benchScene", (frameCount: number) => benchScene(sceneContext.value, frameCount));
  Reflect.set(window, "benchLoad", (since = 0) => benchLoad(sceneContext.value, readLongFrames(), since));
  Reflect.set(window, "getSceneCamera", () => getSceneCamera(sceneContext.value));
  Reflect.set(window, "getSceneSky", () => getSceneSky(sceneContext.value));
  Reflect.set(window, "getSceneFog", () => getSceneFog(sceneContext.value));
  Reflect.set(window, "getSceneWhiteBalance", () => getSceneWhiteBalance(sceneContext.value));
  Reflect.set(window, "getScenePieces", (family: string) => getScenePieces(sceneContext.value, family));
  Reflect.set(window, "renderMusic", renderMusic);
  Reflect.set(window, "setSceneCloudColors", (colors: Parameters<typeof setSceneCloudColors>[1]) => {
    setSceneCloudColors(sceneContext.value, colors);
  });
  Reflect.set(window, "setSceneCloudCover", (covers?: Parameters<typeof setSceneCloudCover>[1]) =>
    setSceneCloudCover(sceneContext.value, covers),
  );
  Reflect.set(window, "setSceneCloudLayer", (layer: Parameters<typeof setSceneCloudLayer>[1]) =>
    setSceneCloudLayer(sceneContext.value, layer),
  );
  Reflect.set(window, "setSceneCloudHeights", (heights?: Parameters<typeof setSceneCloudHeights>[1]) =>
    setSceneCloudHeights(sceneContext.value, heights),
  );
  Reflect.set(window, "setSceneLights", (shares: Parameters<typeof setSceneLights>[1]) =>
    setSceneLights(sceneContext.value, shares),
  );
  // A family's grain, its octave amplitudes set on the live scene, which the grain fit solves against the frame
  Reflect.set(window, "getSceneSurfaceDetail", (family: string) => getSceneSurfaceDetail(sceneContext.value, family));
  Reflect.set(window, "setSceneSurfaceAmplitudes", (family: string, amplitudes: number[]) => {
    setSceneSurfaceAmplitudes(sceneContext.value, family, amplitudes);
  });
  // Each renderer of a component's exports with what of the scene claims it, the inventory pass's measure, from the
  // Placements the host reads out of the exports' layout, so no witness is loaded for it
  Reflect.set(
    window,
    "claimWitnessRenderers",
    (placements: Parameters<typeof claimWitnessRenderers>[0], witnessComponent: string) =>
      claimWitnessRenderers(placements, getClaims(witnessComponent)),
  );
  // The camera solve and the ranking set the witness's view from the shooting browser, one view a call
  if (witness) {
    Reflect.set(window, "setWitnessView", (view: WitnessView) => setWitnessView(witness, view));
    // Its G-buffer at the view last set, which the pose, the overlay, the layers' scores and calibration read, the sun
    // Cast from a direction given for the light pass's shadows
    Reflect.set(
      window,
      "renderWitnessTargets",
      (
        targets?: Parameters<typeof renderWitnessTargets>[2],
        isScene?: boolean,
        lightDirection?: Parameters<typeof renderWitnessTargets>[4],
      ) => renderWitnessTargets(witness, sceneContext.value, targets, isScene, lightDirection),
    );
    // Each part of a family with where it lands on the screen, which a reference's landmarks are matched to
    Reflect.set(window, "computeWitnessParts", (family: string) =>
      computeWitnessParts(witness, sceneContext.value, family),
    );
    // Its landmarks' places in the world, which a pose is solved from
    Reflect.set(window, "computeWitnessPoints", (landmarks: Parameters<typeof computeWitnessPoints>[1]) =>
      computeWitnessPoints(witness, landmarks),
    );
    // How far the scene stands each family off its laid-out place, the layout pass's measure
    Reflect.set(window, "getWitnessFamilyOffsets", () => getWitnessFamilyOffsets(witness));
    // The families the witness draws, which the ranking hands back to the scene
    window.document.body.dataset.witnessFamilies = witness.families.value.join(",");
  }
  if (motion === "entry") pauseAnimations();
  await window.document.fonts.ready;
  await ready;
  if (motion === "props" && screen.motionProps) {
    await Promise.all(window.document.getAnimations().map(({ finished }) => finished));
    // A style flush now records the entry's end as the state the motion transitions from; without one the browser folds
    // The ended entry and the new props into one style change and starts no transition at all
    window.document.body.getBoundingClientRect();
    Object.assign(props, screen.motionProps);
    await nextTick();
    pauseAnimations();
  }
} else if (root)
  root.innerHTML = screenNames.map((screenName) => `<a href="?screen=${screenName}">${screenName}</a>`).join("<br>");
// The load as the page signals ready, taken at that moment so a fetch the page issues after it is not in the reading
// Which a tool reads back
Reflect.set(window, "loadAtReady", {
  bench: benchLoad(sceneContext.value, readLongFrames(), 0, packWindow),
  readyMs: performance.now(),
});
window.document.body.dataset.parityReady = screen?.name ?? "";
