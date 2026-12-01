/* oxlint-disable sequential-loops/no-await-in-loop -- Committed prefix: a failed write stops the property types behind
   it, and the files before it stay written */
import type { TiledProject } from "#scripts/tiled/models/TiledProject";

import { outputFile } from "#scripts/services/outputFile";
import { TILED_ROOT_DIRECTORY, WORLD_ROOT_DIRECTORY } from "#scripts/tiled/constants";
import { PROPERTY_TYPES_DIRECTORY } from "#scripts/tiled/propertyTypes/constants";
import { createClassString } from "#scripts/tiled/propertyTypes/createClassString";
import { createValueSetString } from "#scripts/util/createValueSetString";
import { jsonDateParse } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import { PropertyType } from "parse-tmx";

const FILE_PATH = `${WORLD_ROOT_DIRECTORY}/index.tiled-project`;

export const createPropertyTypes = async () => {
  const tiledProject: TiledProject = jsonDateParse(await readFile(FILE_PATH, "utf8"));
  const classObjectTypes: string[] = [];

  for (const propertyType of tiledProject.propertyTypes)
    if (propertyType.type === PropertyType.Class) {
      const { members, name, type } = propertyType;
      const objectPropertyFilename = `${name}ObjectProperty`;
      await Promise.all([
        outputFile(
          TILED_ROOT_DIRECTORY,
          `${PROPERTY_TYPES_DIRECTORY}/${type}/${name}.ts`,
          createClassString(name, members),
        ),
        outputFile(
          TILED_ROOT_DIRECTORY,
          `${PROPERTY_TYPES_DIRECTORY}/${type}/${objectPropertyFilename}.ts`,
          createValueSetString(
            objectPropertyFilename,
            members.map(({ name: memberName }) => memberName),
          ),
        ),
      ]);
      classObjectTypes.push(name);
    } else {
      const { name, type, values } = propertyType;
      await outputFile(
        TILED_ROOT_DIRECTORY,
        `${PROPERTY_TYPES_DIRECTORY}/${type}/${name}.ts`,
        createValueSetString(name, values),
      );
    }

  const valueSetName = "ObjectType";
  await outputFile(
    TILED_ROOT_DIRECTORY,
    `${PROPERTY_TYPES_DIRECTORY}/${PropertyType.Class}/${valueSetName}.ts`,
    createValueSetString(valueSetName, classObjectTypes),
  );
};
