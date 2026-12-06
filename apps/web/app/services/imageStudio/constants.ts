// The strength a LoRA is added at, a half of its full effect, until the reader moves its slider
export const LORA_DEFAULT_STRENGTH = 0.5;
// The scope the image studio's hosted files sit under, which its files product declares in `scripts`
export const IMAGE_STUDIO_SCOPE = "image-studio";
// The connection speed a download's time is quoted at, in megabits a second, so a reader can scale it to their own
export const REFERENCE_DOWNLINK_MBPS = 100;
// The folder under the scope holding the model's build as the converter writes it: each graph, the weight shards it
// Reads by bare file name, and the tokenizer
export const Z_IMAGE_TURBO_FOLDER = "z-image-turbo/";
// The parts ONNX Runtime Web's asyncify wasm is cut into, each under the hosted object cap, in the order they join into
// The installed file. The name carries the runtime's version
export const ORT_WASM_PART_KEYS: readonly string[] = [
  "ort-wasm-simd-threaded.asyncify.1.31.1.part0.wasm",
  "ort-wasm-simd-threaded.asyncify.1.31.1.part1.wasm",
];
