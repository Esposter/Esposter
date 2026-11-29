// The stored float dtypes a safetensors tensor may hold, each read as float32
export const SafetensorsDtype = { Bfloat16: "BF16", Float16: "F16", Float32: "F32" } as const;
export type SafetensorsDtype = (typeof SafetensorsDtype)[keyof typeof SafetensorsDtype];
