import { createUniqueArraySchema, getResult, InvalidOperationError, NotFoundError, Operation } from "@esposter/shared";
import { z } from "zod";

// The one shape every Tiled property shares: its name, and its value left unparsed for the caller's schema to check
const tiledObjectPropertySchema = z.looseObject({ name: z.string(), value: z.unknown() });
const tiledObjectPropertiesSchema = createUniqueArraySchema(tiledObjectPropertySchema, "name");
// Phaser types a Tiled layer's properties as `object[]` because Tiled writes them untyped; this is the one
// Place that reads them, checking each name and parsing the one the caller names by the schema the caller passes
export const getTiledObjectProperty = <TValue>(properties: object[], name: string, valueSchema: z.ZodType<TValue>) => {
  const tiledObjectProperties = getResult(() => tiledObjectPropertiesSchema.parse(properties)).match(
    (parsedProperties) => parsedProperties,
    (error) => {
      throw new InvalidOperationError(Operation.Read, getTiledObjectProperty.name, error.message);
    },
  );
  const property = tiledObjectProperties.find((tiledObjectProperty) => tiledObjectProperty.name === name);
  if (!property) throw new NotFoundError(getTiledObjectProperty.name, name);
  const value = getResult(() => valueSchema.parse(property.value)).match(
    (parsedValue) => parsedValue,
    (error) => {
      throw new InvalidOperationError(Operation.Read, name, error.message);
    },
  );
  return { name, value };
};
