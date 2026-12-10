import { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";
import { NamedExportKind } from "#src/models/sweeps/NamedExportKind";
import {
  COMPOSABLE_NAME_REGEX,
  CONSTANTS_FILE_REGEX,
  PROSEMIRROR_SCHEMA_BUILDER_REGEX,
  SCHEMA_DEFINITION_REGEX,
  SCHEMA_NAME_REGEX,
  SHAPE_NAME_REGEX,
  STORE_REGEX,
  ZOD_BUILDER_REGEX,
} from "#src/services/sweeps/folderLayering/constants";
import { getFunctionValueNames } from "#src/services/sweeps/folderLayering/getFunctionValueNames";
import { getNamedExports } from "#src/services/sweeps/getNamedExports";

// The kind a file is, read off its top-level exports. A value set is an object its own same-named type reads off, so
// It is a model with the values derived from it; a map or a primitive is a service; a `use` function is a composable.
export const getFileKind = (path: string, text: string): FolderLayeringKind => {
  if (path.endsWith(".vue")) return FolderLayeringKind.Component;
  if (CONSTANTS_FILE_REGEX.test(path)) return FolderLayeringKind.Constants;
  if (STORE_REGEX.test(text)) return FolderLayeringKind.Store;
  const namedExports = getNamedExports(text);
  if (namedExports.length === 0) return FolderLayeringKind.Other;
  if (SCHEMA_DEFINITION_REGEX.test(text)) return FolderLayeringKind.Schema;

  const functionValueNames = new Set(getFunctionValueNames(text));
  const typeNames = new Set(
    namedExports
      .filter(({ kind }) => kind === NamedExportKind.Type || kind === NamedExportKind.Interface)
      .map(({ name }) => name),
  );
  const valueExports = namedExports.filter(
    ({ kind, name }) =>
      (kind === NamedExportKind.Const || kind === NamedExportKind.Let) && !functionValueNames.has(name),
  );
  const functionExports = namedExports.filter(
    ({ kind, name }) =>
      kind === NamedExportKind.Function ||
      ((kind === NamedExportKind.Const || kind === NamedExportKind.Let) && functionValueNames.has(name)),
  );
  if (namedExports.some(({ kind }) => kind === NamedExportKind.Class || kind === NamedExportKind.Enum))
    return FolderLayeringKind.Model;
  if (valueExports.some(({ name }) => typeNames.has(name))) return FolderLayeringKind.Model;
  // A schema colocated with a function is that function's argument schema, so a file with a function is not a model by
  // Its schema. One schema beside a constant map still makes the file a schema file
  const checkIsSchemaValue = ({ name }: { name: string }): boolean =>
    (SCHEMA_NAME_REGEX.test(name) && !PROSEMIRROR_SCHEMA_BUILDER_REGEX.test(text)) ||
    (SHAPE_NAME_REGEX.test(name) && ZOD_BUILDER_REGEX.test(text));
  if (functionExports.length === 0 && valueExports.some((valueExport) => checkIsSchemaValue(valueExport)))
    return FolderLayeringKind.Model;
  // An interface is a model even beside a constant typed by it, the shape a props file takes
  if (functionExports.length === 0 && namedExports.some(({ kind }) => kind === NamedExportKind.Interface))
    return FolderLayeringKind.Model;
  if (valueExports.length === 0) {
    if (functionExports.length === 0) return FolderLayeringKind.Model;
    return functionExports.every(({ name }) => COMPOSABLE_NAME_REGEX.test(name))
      ? FolderLayeringKind.Composable
      : FolderLayeringKind.Service;
  }
  if (functionExports.length === 0 && valueExports.every(({ name }) => COMPOSABLE_NAME_REGEX.test(name)))
    return FolderLayeringKind.Composable;
  return FolderLayeringKind.Service;
};
