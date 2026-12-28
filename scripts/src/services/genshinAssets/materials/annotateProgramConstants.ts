import type { ShaderConstantLayout } from "#src/models/genshinAssets/materials/ShaderConstantLayout";

import { computeRegisters } from "#src/services/genshinAssets/materials/computeRegisters";
import { COMPONENT_BYTES, REGISTER_BYTES } from "#src/services/genshinAssets/materials/constants";

const COMPONENTS = "xyzw";
// Each constant buffer and its size as an assembly declares it, or as decompiled HLSL does where the program carries no
// Names of its own. A shader model 6 program's assembly declares the buffer's binding range first and reads each
// Register under the range's index, `cb0[0:0][size]` and `cb0[0][register]`
const BUFFER_REGEX = /(?:dcl_constantbuffer |float4 )cb(?<buffer>\d+)(?:\[\d+:\d+\])?\[(?<size>\d+)\]/giu;
const REGISTER_REGEX = /cb(?<buffer>\d+)(?:\[\d+\])?\[(?<register>\d+)\]/gu;
// A disassembled or decompiled program headed by what each of its constant buffers' registers hold. A buffer's names
// Come from the first of its shader's layouts (`computeShaderConstantLayouts`, the one naming the most first) that
// Names every register the program reads of it and ends within it. One no layout fits, or read by no register's number,
// Is left unnamed
export const annotateProgramConstants = (assembly: string, layouts: readonly ShaderConstantLayout[]): string => {
  // The registers it reads, its buffers' own declarations aside, which HLSL writes in the same form as a read
  const bufferReadsMap = Map.groupBy(
    assembly.replaceAll(BUFFER_REGEX, "").matchAll(REGISTER_REGEX),
    (match) => match.groups?.buffer,
  );
  const header = Array.from(assembly.matchAll(BUFFER_REGEX), ({ groups }) => ({
    buffer: groups?.buffer,
    size: Number(groups?.size),
  }))
    .toSorted((firstBuffer, secondBuffer) => Number(firstBuffer.buffer) - Number(secondBuffer.buffer))
    .flatMap(({ buffer, size }) => {
      const reads = bufferReadsMap.get(buffer);
      if (!reads) return [];
      const usedRegisters = new Set(reads.map((match) => Number(match.groups?.register)));
      const fittingLayout = layouts.find(
        ({ lastRegister, registers }) => lastRegister < size && usedRegisters.isSubsetOf(registers),
      );
      if (!fittingLayout) return [];
      return fittingLayout.constants
        .toSorted((firstConstant, secondConstant) => firstConstant.byteOffset - secondConstant.byteOffset)
        .map((constant) => {
          const register = Math.floor(constant.byteOffset / REGISTER_BYTES);
          const firstComponent = (constant.byteOffset % REGISTER_BYTES) / COMPONENT_BYTES;
          const components = COMPONENTS.slice(firstComponent, firstComponent + constant.columns);
          const span =
            constant.rows > 1 || constant.arrayLength > 1 ? ` (${computeRegisters(constant).length} registers)` : "";
          return `// cb${buffer}[${register}].${components}: ${constant.name}${span}`;
        });
    });
  return [...header, assembly].join("\n");
};
