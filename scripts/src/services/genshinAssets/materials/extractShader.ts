import { annotateProgramConstants } from "#src/services/genshinAssets/materials/annotateProgramConstants";
import { computeShaderConstantLayouts } from "#src/services/genshinAssets/materials/computeShaderConstantLayouts";
import { decompileDxbcDirectory } from "#src/services/genshinAssets/materials/decompileDxbcDirectory";
import { disassembleDxbcDirectory } from "#src/services/genshinAssets/materials/disassembleDxbcDirectory";
import { getProgramName } from "#src/services/genshinAssets/materials/getProgramName";
import { parseShaderConstantLayouts } from "#src/services/genshinAssets/materials/parseShaderConstantLayouts";
import { parseShaderProperties } from "#src/services/genshinAssets/materials/parseShaderProperties";
import { readShaderPrograms } from "#src/services/genshinAssets/materials/readShaderPrograms";
import { getResultAsync } from "@esposter/shared";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

// How many of a shader's property names its summary line prints, enough to tell it apart
const SUMMARY_PROPERTY_COUNT = 4;
// One shader's export, its programs carved into a folder of their own, disassembled and decompiled there, and the one
// Summary line that says what it holds. The folder is emptied first, so none of an earlier export's programs stay in it
export const extractShader = async (
  programDirectory: string,
  blockName: string,
  shaderDirectory: string,
  file: string,
): Promise<string> => {
  const data = await readFile(join(shaderDirectory, file));
  await rm(programDirectory, { force: true, recursive: true });
  await mkdir(programDirectory, { recursive: true });
  const propertyNames = parseShaderProperties(data).map(({ name }) => name);
  const { named, programs } = readShaderPrograms(data);
  await Promise.all([
    writeFile(join(programDirectory, "properties.txt"), propertyNames.join("\n")),
    writeFile(
      join(programDirectory, "programs.tsv"),
      programs
        .map(({ keywords, pass, stage }, index) => [getProgramName(index), pass, stage, keywords.join(" ")].join("\t"))
        .join("\n"),
    ),
    ...programs.map(({ code }, index) => writeFile(join(programDirectory, `${getProgramName(index)}.dxbc`), code)),
  ]);
  const count = disassembleDxbcDirectory(programDirectory);
  // And decompiled to HLSL beside it where the pinned decompiler can be had, the annotated assembly the source
  // Where it cannot
  const decompiledCount = await getResultAsync(() => decompileDxbcDirectory(programDirectory)).match(
    (decompiled) => decompiled,
    (error) => {
      console.error(`${programDirectory}: no HLSL, the assembly stands: ${String(error)}`);
      return 0;
    },
  );
  // Each program's assembly and HLSL are headed by what its constant buffer's registers hold, from its shader's
  // Layouts
  const layouts = computeShaderConstantLayouts(parseShaderConstantLayouts(data));
  const assemblyNames = (await readdir(programDirectory)).filter(
    (name) => name.endsWith(".asm") || name.endsWith(".hlsl"),
  );
  await Promise.all(
    assemblyNames.map(async (name) => {
      const path = join(programDirectory, name);
      const annotatedText = annotateProgramConstants(await readFile(path, "utf8"), layouts);
      await writeFile(path, annotatedText);
    }),
  );
  await Promise.all(programs.map((_value, index) => rm(join(programDirectory, `${getProgramName(index)}.dxbc`))));
  return `${blockName}/${basename(file, ".dat")}: ${count} of ${programs.length} programs disassembled, ${decompiledCount} decompiled, ${named ? "each named by pass, stage and keywords" : "unnamed, its serialized form not read"}, ${propertyNames.slice(0, SUMMARY_PROPERTY_COUNT).join(" ")}`;
};
