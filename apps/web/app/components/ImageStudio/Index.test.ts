// @vitest-environment nuxt
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { VueWrapper } from "@vue/test-utils";
import type { Mock } from "vitest";

import ImageStudio from "#src/components/ImageStudio/Index.vue";
import { useAlertStore } from "#src/store/alert";
import { createMockCache } from "@esposter/db-mock/cache";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { getHostedAssetUrl } from "hosted-assets";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

const { cancel, fileBytes, generate, imageStudioLock, load } = vi.hoisted(() => {
  const size = 500_000;
  return {
    cancel: vi.fn<() => void>(),
    fileBytes: size,
    // Never settles, as a generation still running
    generate: vi.fn<() => Promise<undefined>>(() => new Promise<undefined>(() => {})),
    imageStudioLock: {
      indexes: {},
      objects: {
        "image-studio/z-image-turbo/decoder.onnx": {
          bytes: size,
          extension: ".onnx",
          scope: "image-studio",
          sha256: "1".repeat(64),
        },
        "image-studio/z-image-turbo/denoiser.onnx": {
          bytes: size,
          extension: ".onnx",
          scope: "image-studio",
          sha256: "2".repeat(64),
        },
        "image-studio/z-image-turbo/text_encoder.onnx": {
          bytes: size,
          extension: ".onnx",
          scope: "image-studio",
          sha256: "3".repeat(64),
        },
        "image-studio/z-image-turbo/tokenizer.json": {
          bytes: size,
          extension: ".json",
          scope: "image-studio",
          sha256: "4".repeat(64),
        },
        "image-studio/ort-wasm-simd-threaded.asyncify.part0.wasm": {
          bytes: size,
          extension: ".wasm",
          scope: "image-studio",
          sha256: "5".repeat(64),
        },
        "image-studio/ort-wasm-simd-threaded.asyncify.part1.wasm": {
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

vi.mock(import("#src/services/imageStudio/imageStudioLock"), () => ({ imageStudioLock }));
vi.mock(import("#src/services/imageStudio/getImageStudioClient"), () => ({
  getImageStudioClient: () => ({ cancel, generate, load }),
}));
vi.mock(import("#src/services/imageStudio/imageStudioLoraSlots"), () => ({
  imageStudioLoraSlots: [{ inputDimension: 2, outputDimension: 2, slotName: "blocks.0.attn" }],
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
// The model card's button, which names the size it downloads, opens the confirmation
const openConfirm = async (component: VueWrapper) => {
  const button = component.findAll("button").find((candidate) => candidate.text().startsWith("Download "));
  assert.exists(button);
  await button.trigger("click");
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
  const component = await mountSuspended(ImageStudio);
  await flushPromises();
  return component;
};
const startDownload = async (component: VueWrapper) => {
  await openConfirm(component);
  await findButton(component.get("dialog"), "Download").trigger("click");
  await flushPromises();
};

// A LoRA file of one slot at a rank: float32 matrices under kohya's key names, behind the safetensors header
const createLoraFile = (name: string, rank: number) => {
  const tensors: [string, number[], Float32Array<ArrayBuffer>][] = [
    ["lora_unet_blocks_0_attn.lora_down.weight", [rank, 2], new Float32Array(rank * 2)],
    ["lora_unet_blocks_0_attn.lora_up.weight", [2, rank], new Float32Array(2 * rank)],
    ["lora_unet_blocks_0_attn.alpha", [], new Float32Array([rank])],
  ];
  const header: Record<string, unknown> = {};
  let offset = 0;
  for (const [key, shape, data] of tensors) {
    header[key] = { data_offsets: [offset, offset + data.byteLength], dtype: "F32", shape };
    offset += data.byteLength;
  }
  const headerBytes = new TextEncoder().encode(JSON.stringify(header));
  const headerLength = new Uint8Array(8);
  new DataView(headerLength.buffer).setBigUint64(0, BigInt(headerBytes.byteLength), true);
  return new File([headerLength, headerBytes, ...tensors.map((tensor) => tensor[2])], name);
};
// Hands files to the LoRA field's picker, as the reader does by choosing them
const addLoraFiles = async (component: VueWrapper, files: File[]) => {
  const input = component.get('input[type="file"]');
  Object.defineProperty(input.element, "files", { configurable: true, value: files });
  await input.trigger("change");
  await flushPromises();
};

describe("imageStudio", () => {
  // The model's files and the runtime's two wasm parts, which the page downloads with the model
  const MODEL_SIZE = "3.0 MB";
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
    Reflect.deleteProperty(window.navigator, "gpu");
    Reflect.deleteProperty(window.navigator, "storage");
  });

  test("a browser without WebGPU sees the unsupported notice", async () => {
    expect.hasAssertions();

    // The test browser has no navigator.gpu, as a browser without WebGPU has none
    const component = await mountSuspended(ImageStudio);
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

  test("a size the model cannot make is refused before it generates", async () => {
    expect.hasAssertions();

    const component = await mountWithPrompt();
    await findField(component, "Size in pixels").setValue("500");
    await flushPromises();

    expect(component.text()).toContain("You must enter a multiple of 16");
    expect(findButton(component, "Generate").attributes("disabled")).toBeDefined();
  });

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

  test("the confirmation dialog states the download's cost", async () => {
    expect.hasAssertions();

    const component = await mountImageStudio();
    await openConfirm(component);

    expect(component.get("dialog").text()).toContain(MODEL_SIZE);
    expect(component.get("dialog").text()).toContain("minute");
    expect(component.get("dialog").text()).toContain("1.0 GB is free");
    expect(component.get("dialog").text()).toContain("Apache-2.0");
  });

  test("dismissing the confirmation downloads nothing", async () => {
    expect.hasAssertions();

    const component = await mountImageStudio();
    await openConfirm(component);
    await findButton(component.get("dialog"), "Cancel").trigger("click");

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("a device without room for the model cannot confirm", async () => {
    expect.hasAssertions();

    stubStorageEstimate(FREE_BYTES, 0);
    const component = await mountImageStudio();
    await openConfirm(component);

    expect(findButton(component.get("dialog"), "Download").attributes("disabled")).toBeDefined();
    expect(component.get("dialog").text()).toContain("so free 2.0 MB more");
  });

  test("a browser that does not say its free space still lets the user confirm", async () => {
    expect.hasAssertions();

    stubStorageEstimate(10 * 2 ** 30, 0);
    const component = await mountImageStudio();
    await openConfirm(component);

    expect(component.get("dialog").text()).toContain("does not say how much space is free");
    expect(findButton(component.get("dialog"), "Download").attributes("disabled")).toBeUndefined();
  });

  test("a download shows its progress", async () => {
    expect.hasAssertions();

    // Two of the six files arrive, so a third of the model is held
    fetchSpy = stubFetch([
      urlOf("image-studio/z-image-turbo/decoder.onnx"),
      urlOf("image-studio/z-image-turbo/denoiser.onnx"),
    ]);
    const component = await mountImageStudio();
    await startDownload(component);

    expect(component.text()).toContain("1.0 MB of 3.0 MB");
    expect(component.text()).toContain("1 minute left");

    // Cancelled once its progress is seen, so the two files it still waits on are not left in flight for later tests
    await findButton(component, "Cancel download").trigger("click");
  });

  test("confirming asks the browser to keep the model through storage pressure", async () => {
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

    // Every file was requested once and none again, since a cancelled file is not retried
    expect(fetchSpy).toHaveBeenCalledTimes(6);
    expect(fetchSpy.mock.calls.every(([, init]) => init?.signal?.aborted)).toBe(true);
  });

  test("an interrupted download fetches only the files it is missing", async () => {
    expect.hasAssertions();

    fetchSpy = stubFetch([
      urlOf("image-studio/z-image-turbo/decoder.onnx"),
      urlOf("image-studio/z-image-turbo/denoiser.onnx"),
      urlOf("image-studio/z-image-turbo/text_encoder.onnx"),
      urlOf("image-studio/z-image-turbo/tokenizer.json"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part0.wasm"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part1.wasm"),
    ]);
    await Promise.all(
      [urlOf("image-studio/z-image-turbo/decoder.onnx"), urlOf("image-studio/z-image-turbo/denoiser.onnx")].map((url) =>
        cache.put(url, new Response()),
      ),
    );
    const component = await mountImageStudio();
    await startDownload(component);

    expect(fetchSpy.mock.calls.map(([url]) => url)).toStrictEqual([
      urlOf("image-studio/z-image-turbo/text_encoder.onnx"),
      urlOf("image-studio/z-image-turbo/tokenizer.json"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part0.wasm"),
      urlOf("image-studio/ort-wasm-simd-threaded.asyncify.part1.wasm"),
    ]);
  });

  test("adding a LoRA sends no request", async () => {
    expect.hasAssertions();

    const component = await mountImageStudio();
    await addLoraFiles(component, [createLoraFile("style.safetensors", 4)]);

    expect(component.text()).toContain("style.safetensors");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("a file that is not safetensors is refused with the reason it was read", async () => {
    expect.hasAssertions();

    const component = await mountImageStudio();
    await addLoraFiles(component, [new File(["not safetensors"], "notes.safetensors")]);

    expect(component.text()).toContain("its header runs past the end of the file");
  });

  test("the LoRA panel says a combination over the slot's rank was truncated", async () => {
    expect.hasAssertions();

    // Two LoRAs of rank forty on one slot sum to eighty, over the slot's rank of forty-eight
    const component = await mountImageStudio();
    await addLoraFiles(component, [createLoraFile("first.safetensors", 40)]);
    await addLoraFiles(component, [createLoraFile("second.safetensors", 40)]);

    expect(component.text()).toContain("truncated");
  });
});
