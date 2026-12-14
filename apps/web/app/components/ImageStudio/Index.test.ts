// @vitest-environment nuxt
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { VueWrapper } from "@vue/test-utils";
import type { GeneratedImage } from "image-diffusion";
import type { Mock } from "vitest";

import { MimeType } from "#shared/models/file/MimeType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ImageStudioPage from "#src/pages/image-studio.vue";
import {
  DEFAULT_GENERATION_STEP_COUNT,
  DEFAULT_PICTURE_STRENGTH,
  MODEL_NAME,
  NEGATIVE_PROMPT,
  SAMPLER_NAME,
  STANDARD_IMAGE_SIZE,
} from "#src/services/imageStudio/constants";
import { encodeImageStudioPng } from "#src/services/imageStudio/encodeImageStudioPng";
import { useAlertStore } from "#src/store/alert";
import { useImageStudioSettingsStore } from "#src/store/imageStudioSettings";
import { useLayoutStore } from "#src/store/layout";
import { createMockCache } from "@esposter/db-mock/cache";
import { flushPromises } from "@vue/test-utils";
import { getHostedAssetUrl, HOSTED_ASSETS_DOWNLOAD_CONCURRENCY } from "hosted-assets";
import { GUIDANCE_SCALE } from "image-diffusion";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

const { cancel, fileBytes, generate, imageStudioLock, load } = vi.hoisted(() => {
  const size = 500_000;
  return {
    cancel: vi.fn<() => void>(),
    fileBytes: size,
    // Never settles, as a generation still running
    generate: vi.fn<(request: { seed: number }) => Promise<GeneratedImage | undefined>>(
      () => new Promise<GeneratedImage | undefined>(() => {}),
    ),
    imageStudioLock: {
      indexes: {},
      objects: {
        "image-studio/neta-lumina/decoder.onnx": {
          bytes: size,
          extension: ".onnx",
          scope: "image-studio",
          sha256: "1".repeat(64),
        },
        "image-studio/neta-lumina/denoiser.onnx": {
          bytes: size,
          extension: ".onnx",
          scope: "image-studio",
          sha256: "2".repeat(64),
        },
        "image-studio/neta-lumina/encoder.onnx": {
          bytes: size,
          extension: ".onnx",
          scope: "image-studio",
          sha256: "7".repeat(64),
        },
        "image-studio/neta-lumina/text_encoder.onnx": {
          bytes: size,
          extension: ".onnx",
          scope: "image-studio",
          sha256: "3".repeat(64),
        },
        "image-studio/neta-lumina/tokenizer.json.gz": {
          bytes: size,
          extension: ".json",
          scope: "image-studio",
          sha256: "4".repeat(64),
        },
        "image-studio/ort-wasm-simd-threaded.asyncify.part0of2.wasm": {
          bytes: size,
          extension: ".wasm",
          scope: "image-studio",
          sha256: "5".repeat(64),
        },
        "image-studio/ort-wasm-simd-threaded.asyncify.part1of2.wasm": {
          bytes: size,
          extension: ".wasm",
          scope: "image-studio",
          sha256: "6".repeat(64),
        },
      },
    },
    load: vi.fn<(files: ImageStudioSessionFiles) => Promise<void>>(() => Promise.resolve()),
  };
});

// The display says how small the window is before the page mounts, which decides whether the settings drawer docks
const display = vi.hoisted(() => ({ isMobile: false }));
vi.mock(import("#src/composables/ui/useUiDisplay"), async (importOriginal) => {
  const actual = await importOriginal();

  return { ...actual, useUiDisplay: () => ({ ...actual.useUiDisplay(), isMobile: shallowRef(display.isMobile) }) };
});
vi.mock(import("#src/services/imageStudio/imageStudioLock"), () => ({ imageStudioLock }));
// A finished image is encoded to a PNG the test does not read, so the encoder is replaced
vi.mock(import("#src/services/imageStudio/encodeImageStudioPng"), () => ({
  encodeImageStudioPng: vi.fn<(image: GeneratedImage, parameters: Record<string, string>) => Promise<Blob>>(() =>
    Promise.resolve(new Blob()),
  ),
}));
vi.mock(import("#src/services/imageStudio/getImageStudioClient"), () => ({
  getImageStudioClient: () => ({ cancel, generate, load }),
}));

type FetchSpy = Mock<(url: string, init?: RequestInit) => Promise<Response>>;

// The origin is the one the app reads from its runtime config, so the test urls are the ones the page requests
const urlOf = (key: keyof typeof imageStudioLock.objects) =>
  getHostedAssetUrl(useRuntimeConfig().public.hostedAssets.baseUrl, imageStudioLock.objects[key]);

// The fetch answers the urls it is given, and holds every other request until that request is aborted
const stubFetch = (answeredUrls: readonly string[]): FetchSpy => {
  const fetchSpy = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>((url, init) => {
    if (answeredUrls.includes(url)) return Promise.resolve(new Response("x".repeat(fileBytes)));
    return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => {
        reject(new Error(" "));
      });
    });
  });
  vi.stubGlobal("fetch", fetchSpy);
  return fetchSpy;
};
const stubWebGpu = () =>
  Object.defineProperty(window.navigator, "gpu", {
    configurable: true,
    value: { requestAdapter: () => Promise.resolve({ features: new Set(["shader-f16"]) }) },
  });
const stubStorageEstimate = (
  quota: number,
  usage: number,
  persist = vi.fn<() => Promise<boolean>>(() => Promise.resolve(true)),
) =>
  Object.defineProperty(window.navigator, "storage", {
    configurable: true,
    value: { estimate: () => Promise.resolve({ quota, usage }), persist },
  });
const findButton = (scope: Pick<VueWrapper, "findAll">, label: string) => {
  const button = scope.findAll("button").find((candidate) => candidate.text() === label);
  assert.exists(button);
  return button;
};
// The setup card's button, which names the size it downloads
const findDownloadButton = (component: VueWrapper) => {
  const button = component.findAll("button").find((candidate) => candidate.text().startsWith("Download "));
  assert.exists(button);
  return button;
};
// The text field its label names
const findField = (component: VueWrapper, label: string) => {
  const match = component.findAll("label").find((candidate) => candidate.text() === label);
  assert.exists(match);
  return component.get(`[id="${match.attributes("for")}"]`);
};
// Mounts the page on a browser with WebGPU, which is the only kind the download is offered on
const mountImageStudio = async () => {
  stubWebGpu();
  const component = await mountSuspendedInHost(ImageStudioPage);
  await flushPromises();
  return component;
};
const startDownload = async (component: VueWrapper) => {
  await findDownloadButton(component).trigger("click");
  await flushPromises();
};
// Picks a file the way the field's own picker does, through its hidden input
const choosePicture = async (component: VueWrapper, picture: File) => {
  const input = component.get('input[type="file"]');
  Object.defineProperty(input.element, "files", { configurable: true, value: [picture] });
  await input.trigger("change");
  await flushPromises();
};

describe("imageStudio", () => {
  // The model's files and the runtime's two wasm parts, which the page downloads with the model
  const MODEL_SIZE = "3.5 MB";
  const FREE_BYTES = 1_000_000;
  let cache: ReturnType<typeof createMockCache>;
  let fetchSpy: FetchSpy;

  beforeEach(() => {
    cache = createMockCache();
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });
    stubStorageEstimate(1_000_000_000, 0);
    fetchSpy = stubFetch([]);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    load.mockClear();
    generate.mockClear();
    display.isMobile = false;
    Reflect.deleteProperty(window.navigator, "gpu");
    Reflect.deleteProperty(window.navigator, "sendBeacon");
    Reflect.deleteProperty(window.navigator, "storage");
  });

  test("a browser without WebGPU sees the unsupported notice", async () => {
    expect.hasAssertions();

    // The test browser has no navigator.gpu, as a browser without WebGPU has none
    const component = await mountSuspendedInHost(ImageStudioPage);
    await flushPromises();

    expect(component.text()).toContain("WebGPU");
    expect(component.text()).toContain("Chrome");
    expect(component.text()).toContain("Edge");
    expect(component.text()).not.toContain("Download");
  });

  test("opening the page downloads no model", async () => {
    expect.hasAssertions();

    const component = await mountImageStudio();

    expect(component.text()).toContain(MODEL_SIZE);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("a plan that cannot be read downloads nothing", async () => {
    expect.hasAssertions();

    // The plan's cache read is the first one the page makes, and it fails. The reads after it succeed, so a download
    // Started on the unread plan would go ahead
    vi.stubGlobal("caches", {
      open: vi.fn<() => Promise<typeof cache>>().mockRejectedValueOnce(new Error(" ")).mockResolvedValue(cache),
    });
    await mountImageStudio();

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  const holdFiles = () =>
    Promise.all(
      Object.values(imageStudioLock.objects).map((object) =>
        cache.put(getHostedAssetUrl(useRuntimeConfig().public.hostedAssets.baseUrl, object), new Response()),
      ),
    );
  // A visit that holds the model and has a prompt written, so only the form's own rules can hold a generation back
  const mountWithPrompt = async () => {
    await holdFiles();
    const component = await mountImageStudio();
    await findField(component, "Prompt").setValue("a");
    return component;
  };

  test("leaving the page stops the generation", async () => {
    expect.hasAssertions();

    const component = await mountWithPrompt();
    await component.get("form").trigger("submit");
    await flushPromises();
    component.unmount();

    expect(cancel).toHaveBeenCalledExactlyOnceWith();
  });

  test("a model that fails to load says why, and can be tried again", async () => {
    expect.hasAssertions();

    // Every file is held, so the page loads the model without downloading it, and the load rejects
    load.mockRejectedValueOnce(new Error(" "));
    await holdFiles();
    const component = await mountImageStudio();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);

    expect(alerts.value.map(({ text, type }) => ({ text, type }))).toStrictEqual([{ text: " ", type: "error" }]);

    await findButton(component, "Try again").trigger("click");
    await flushPromises();

    expect(load).toHaveBeenCalledTimes(2);
  });

  test("a device without room for the model cannot download", async () => {
    expect.hasAssertions();

    stubStorageEstimate(FREE_BYTES, 0);
    const component = await mountImageStudio();

    expect(findDownloadButton(component).attributes("disabled")).toBeDefined();
    expect(component.text()).toContain("so free 2.5 MB more");
  });

  test("a browser that does not say its free space still lets the user download", async () => {
    expect.hasAssertions();

    stubStorageEstimate(10 * 2 ** 30, 0);
    const component = await mountImageStudio();

    expect(component.text()).toContain("does not say how much space is free");
    expect(findDownloadButton(component).attributes("disabled")).toBeUndefined();
  });

  test("a download shows its progress", async () => {
    expect.hasAssertions();

    // Two of the seven files arrive, so 1.0 MB of the model is held
    fetchSpy = stubFetch([
      urlOf("image-studio/neta-lumina/decoder.onnx"),
      urlOf("image-studio/neta-lumina/denoiser.onnx"),
    ]);
    const component = await mountImageStudio();
    await startDownload(component);

    expect(component.text()).toContain("1.0 MB of 3.5 MB");
    expect(component.text()).toContain("1 minute left");

    // Cancelled once its progress is seen, so the two files it still waits on are not left in flight for later tests
    await findButton(component, "Cancel download").trigger("click");
  });

  test("pressing Download asks the browser to keep the model through storage pressure", async () => {
    expect.hasAssertions();

    const persist = vi.fn<() => Promise<boolean>>(() => Promise.resolve(true));
    stubStorageEstimate(1_000_000_000, 0, persist);
    const component = await mountImageStudio();
    await startDownload(component);

    expect(persist).toHaveBeenCalledExactlyOnceWith();

    await findButton(component, "Cancel download").trigger("click");
  });

  test("cancelling a download stops it", async () => {
    expect.hasAssertions();

    const component = await mountImageStudio();
    await startDownload(component);
    await findButton(component, "Cancel download").trigger("click");

    // Only the files in flight were requested, each once, and the file queued behind them is never requested
    expect(fetchSpy).toHaveBeenCalledTimes(HOSTED_ASSETS_DOWNLOAD_CONCURRENCY);
    expect(fetchSpy.mock.calls.every(([, init]) => init?.signal?.aborted)).toBe(true);
  });

  test("an interrupted download fetches only the files it is missing", async () => {
    expect.hasAssertions();

    fetchSpy = stubFetch([
      urlOf("image-studio/neta-lumina/decoder.onnx"),
      urlOf("image-studio/neta-lumina/denoiser.onnx"),
      urlOf("image-studio/neta-lumina/text_encoder.onnx"),
      urlOf("image-studio/neta-lumina/tokenizer.json.gz"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part0of2.wasm"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part1of2.wasm"),
    ]);
    await Promise.all(
      [urlOf("image-studio/neta-lumina/decoder.onnx"), urlOf("image-studio/neta-lumina/denoiser.onnx")].map((url) =>
        cache.put(url, new Response()),
      ),
    );
    const component = await mountImageStudio();
    await startDownload(component);

    expect(fetchSpy.mock.calls.map(([url]) => url)).toStrictEqual([
      urlOf("image-studio/neta-lumina/encoder.onnx"),
      urlOf("image-studio/neta-lumina/text_encoder.onnx"),
      urlOf("image-studio/neta-lumina/tokenizer.json.gz"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part0of2.wasm"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part1of2.wasm"),
    ]);
  });

  test("the page holds one status at a time, from a download to a generation", async () => {
    expect.hasAssertions();

    // Every file is answered, so the download completes and the model loads from the cache it is held in
    const { baseUrl } = useRuntimeConfig().public.hostedAssets;
    fetchSpy = stubFetch(Object.values(imageStudioLock.objects).map((object) => getHostedAssetUrl(baseUrl, object)));
    const component = await mountImageStudio();

    expect(component.text()).toContain("to download");

    await startDownload(component);
    await flushPromises();

    expect(component.text()).not.toContain("to download");

    findButton(component, "Create");

    await findField(component, "Prompt").setValue("a");
    await component.get("form").trigger("submit");
    await flushPromises();

    expect(generate).toHaveBeenCalledTimes(1);
    expect(component.text()).toContain("Cancel generation");
    expect(component.findAll("button").some((candidate) => candidate.text() === "Create")).toBe(false);
  });

  test("a generation the GPU stops says why and keeps the prompt", async () => {
    expect.hasAssertions();

    generate.mockRejectedValueOnce(new Error("the GPU stopped the generation, so try again"));
    const component = await mountWithPrompt();
    await component.get("form").trigger("submit");
    await flushPromises();

    expect(component.text()).toContain("the GPU stopped the generation, so try again");
    expect(findField(component, "Prompt").element).toHaveProperty("value", "a");

    findButton(component, "Create");
  });

  test("the page fills a wide window", async () => {
    expect.hasAssertions();

    const component = await mountWithPrompt();

    // The studio's own box is the one the composer's form sits in, since the form is its direct child
    const studio = component.get("form").element.parentElement;
    assert.exists(studio);

    expect(studio.classList.contains("max-w-3xl")).toBe(false);
  });

  test("the settings sit in a panel beside the image on a wide window", async () => {
    expect.hasAssertions();

    const component = await mountWithPrompt();

    const layoutStore = useLayoutStore();

    expect(storeToRefs(layoutStore).isRightDrawerOpen.value).toBe(true);
    expect(component.text()).toContain("Image Size");
    expect(component.text()).toContain("Steps");
    expect(component.find('button[aria-label="Generation settings"]').exists()).toBe(false);
  });

  test("a narrow window opens the settings from a button", async () => {
    expect.hasAssertions();

    display.isMobile = true;
    const component = await mountWithPrompt();
    const layoutStore = useLayoutStore();
    const { isRightDrawerOpen } = storeToRefs(layoutStore);

    expect(isRightDrawerOpen.value).toBe(false);

    await component.get('button[aria-label="Generation settings"]').trigger("click");

    expect(isRightDrawerOpen.value).toBe(true);
  });

  test("an image is made with the panel's settings", async () => {
    expect.hasAssertions();

    const component = await mountWithPrompt();
    const imageStudioSettingsStore = useImageStudioSettingsStore();
    const { settings } = storeToRefs(imageStudioSettingsStore);
    settings.value = { ...settings.value, seed: 42, size: 1024, steps: 4 };
    await component.get("form").trigger("submit");
    await flushPromises();

    expect(generate.mock.calls.map(([request]) => request)).toStrictEqual([
      {
        guidanceScale: GUIDANCE_SCALE,
        height: 1024,
        negativePrompt: NEGATIVE_PROMPT,
        prompt: "a",
        seed: 42,
        steps: 4,
        width: 1024,
      },
    ]);
  });

  // A cleared field is written as undefined, which the schema's default would fill in, so Create holds back instead
  test.each(["Seed", "Steps"])("clearing %s holds the generation back", async (label) => {
    expect.hasAssertions();

    const component = await mountWithPrompt();
    await findField(component, label).setValue("");

    expect(findButton(component, "Create").attributes("disabled")).toBeDefined();

    await component.get("form").trigger("submit");
    await flushPromises();

    expect(generate).not.toHaveBeenCalled();
  });

  // Enter that confirms an IME candidate is composing, not submitting, so only the plain Enter after it creates
  test("an Enter that commits an IME candidate does not create the image", async () => {
    expect.hasAssertions();

    const component = await mountWithPrompt();
    await findField(component, "Prompt").trigger("keydown", { isComposing: true, key: "Enter" });
    await flushPromises();

    expect(generate).not.toHaveBeenCalled();

    await findField(component, "Prompt").trigger("keydown", { key: "Enter" });
    await flushPromises();

    expect(generate).toHaveBeenCalledTimes(1);
  });

  test("a new random seed replaces the panel's seed", async () => {
    expect.hasAssertions();

    const component = await mountWithPrompt();
    const imageStudioSettingsStore = useImageStudioSettingsStore();
    const { settings } = storeToRefs(imageStudioSettingsStore);
    const { seed } = settings.value;
    await component.get('button[aria-label="New random seed"]').trigger("click");

    expect(settings.value.seed).not.toBe(seed);
  });

  test("a saved image's settings name its sampler, guidance and the build of the model it was made from", async () => {
    expect.hasAssertions();

    const image: GeneratedImage = { height: 16, pixels: new Uint8ClampedArray(16 * 16 * 4), width: 16 };
    generate.mockResolvedValueOnce(image);
    // The encoder's stand-in Blob is not one the browser's object URL takes, so the URL is stood in for too
    const createObjectUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:image");
    const encode = vi.mocked(encodeImageStudioPng);
    encode.mockClear();
    const component = await mountWithPrompt();
    const imageStudioSettingsStore = useImageStudioSettingsStore();
    const { settings } = storeToRefs(imageStudioSettingsStore);
    await component.get("form").trigger("submit");
    await flushPromises();

    expect(encode).toHaveBeenCalledExactlyOnceWith(image, {
      guidance: String(GUIDANCE_SCALE),
      lockVersion: expect.stringMatching(/^[0-9a-f]{64}$/u),
      model: MODEL_NAME,
      negativePrompt: NEGATIVE_PROMPT,
      prompt: "a",
      sampler: SAMPLER_NAME,
      seed: String(settings.value.seed),
      size: String(STANDARD_IMAGE_SIZE),
      steps: String(DEFAULT_GENERATION_STEP_COUNT),
    });

    createObjectUrl.mockRestore();
  });

  test("creates use the panel's seed", async () => {
    expect.hasAssertions();

    const image: GeneratedImage = { height: 16, pixels: new Uint8ClampedArray(16 * 16 * 4), width: 16 };
    generate.mockResolvedValueOnce(image).mockResolvedValueOnce(image);
    // The encoder's stand-in Blob is not one the browser's object URL takes, so the URL is stood in for too
    const createObjectUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:image");
    const component = await mountWithPrompt();
    await component.get("form").trigger("submit");
    await flushPromises();
    await component.get("form").trigger("submit");
    await flushPromises();

    const seeds = generate.mock.calls.map(([request]) => request.seed);

    expect(seeds).toHaveLength(2);
    expect(seeds[0]).toBe(seeds[1]);

    createObjectUrl.mockRestore();
  });

  test("a picture is never sent or saved", async () => {
    expect.hasAssertions();

    const image: GeneratedImage = { height: 16, pixels: new Uint8ClampedArray(16 * 16 * 4), width: 16 };
    generate.mockResolvedValueOnce(image);
    // The encoder's stand-in Blob is not one the browser's object URL takes, so the URL is stood in for too
    const createObjectUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:image");
    const component = await mountWithPrompt();
    const imageStudioSettingsStore = useImageStudioSettingsStore();
    const { settings } = storeToRefs(imageStudioSettingsStore);
    // Watched from here on, so only the choice, the generation and the save are counted
    const sendBeacon = vi.fn<(url: string | URL, data?: BodyInit | null) => boolean>(() => true);
    Object.defineProperty(window.navigator, "sendBeacon", { configurable: true, value: sendBeacon });
    const xmlHttpRequest = vi.fn<() => void>();
    vi.stubGlobal("XMLHttpRequest", xmlHttpRequest);
    const webSocket = vi.fn<() => void>();
    vi.stubGlobal("WebSocket", webSocket);
    const indexedDbOpen = vi.fn<() => void>();
    vi.stubGlobal("indexedDB", { open: indexedDbOpen });
    const cachePut = vi.spyOn(cache, "put");
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const picture = new File([new Uint8Array(1)], "", { type: MimeType.Png });

    await choosePicture(component, picture);
    await component.get("form").trigger("submit");
    await flushPromises();

    // The picture reaches the generation as the chosen file, so the checks below cover a picture that was used
    expect(generate.mock.calls.map(([request]) => request)).toStrictEqual([
      {
        guidanceScale: GUIDANCE_SCALE,
        height: STANDARD_IMAGE_SIZE,
        negativePrompt: NEGATIVE_PROMPT,
        picture: { file: picture, strength: DEFAULT_PICTURE_STRENGTH },
        prompt: "a",
        seed: settings.value.seed,
        steps: DEFAULT_GENERATION_STEP_COUNT,
        width: STANDARD_IMAGE_SIZE,
      },
    ]);

    // The saved PNG records the strength the picture was used at, and nothing of the picture itself
    const encode = vi.mocked(encodeImageStudioPng);

    expect(encode).toHaveBeenCalledExactlyOnceWith(image, {
      guidance: String(GUIDANCE_SCALE),
      lockVersion: expect.stringMatching(/^[0-9a-f]{64}$/u),
      model: MODEL_NAME,
      negativePrompt: NEGATIVE_PROMPT,
      prompt: "a",
      sampler: SAMPLER_NAME,
      seed: String(settings.value.seed),
      size: String(STANDARD_IMAGE_SIZE),
      steps: String(DEFAULT_GENERATION_STEP_COUNT),
      strength: DEFAULT_PICTURE_STRENGTH.toFixed(2),
    });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(sendBeacon).not.toHaveBeenCalled();
    expect(xmlHttpRequest).not.toHaveBeenCalled();
    expect(webSocket).not.toHaveBeenCalled();
    expect(indexedDbOpen).not.toHaveBeenCalled();
    expect(cachePut).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();

    createObjectUrl.mockRestore();
    cachePut.mockRestore();
    setItem.mockRestore();
  });
});
