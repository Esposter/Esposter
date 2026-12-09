# `create*Schema` Factories, Unions and Envelopes

Read when a schema is built by a factory, when several schemas compose into a union, or when one wraps
another in an envelope.

## Generic schemas

When an abstract class/interface has a generic type param (e.g. `AFoo<TFooType>`), its schema must be generic too: export a `create*Schema` function taking typed zod schemas as params. Never hardcode type-specific values in a base schema. Use `T` for one param, descriptive `T*` (`TType`, `TConfiguration`) for multiple. Canonical: `createSortedPageInputSchema` (`packages/db-schema/src/services/pagination/PageInput.ts`).

```ts
// BaseFooForm.ts — generic factory; concrete literal passed by callers
export const createBaseFooFormSchema = <T extends z.ZodType<FooType>>(typeSchema: T) => {
  const aFooSchema = createAFooSchema(typeSchema);
  return z.object({
    bar: aFooSchema.shape.bar.meta({ title: "Bar" }),
    description: aFooSchema.shape.description,
    type: aFooSchema.shape.type,
  });
};

// BarFooForm.ts — caller spreads the factory's .shape (never .extend()), adds its own fields, satisfies its interface
export const barFooFormSchema = z
  .object({ ...createBaseFooFormSchema(z.literal(FooType.Bar)).shape, baz: barFooSchema.shape.baz })
  .meta({ title: FooType.Bar }) satisfies z.ZodType<BarFooForm>;
```

## Discriminated unions

The union lives in the file named after the union type (`FooForm.ts`), declared **before** the schema, with `satisfies`. Adding a new type = add its schema to the union array.

```ts
export type FooForm = BarFooForm | BazFooForm;

export const fooFormSchema = z.discriminatedUnion("type", [
  barFooFormSchema,
  bazFooFormSchema,
]) satisfies z.ZodType<FooForm>;
```

Discriminant value-set members are short descriptive names matching the domain (`Bar`, `Baz`), distinct from the member interface names (`BarFoo` → `FooType.Bar`).

## Envelope schemas are factories, not copies

When many payloads share one wrapper and differ only in an inner field, declare the wrapper once as a `create*Schema` factory parameterised on that field. Canonical: `createSaveResourceContentInputSchema(contentSchema)` in `apps/web/shared/services/db/resource/SaveResourceContentInput.ts` — each resource type's save input is one call over its own content schema, instead of restating `content`, `contentVersion` and `id` per type. The interface side is a generic over the part that varies, as `ItemEntityType<T>` is with `createItemEntityTypeSchema` (`packages/shared/src/services/shared/ItemEntityType.ts`).

## Opt-in shared field schemas for union members

When _some_ (not all) members of a discriminated union share a field, give it its own interface + schema file that members opt into by spreading its `.shape` (`sourceColumnIdSchema`); never force the field onto every member via the base schema. Members that don't need it use `z.object({...})` directly. Naming (`SourceColumnId`, never `With`-prefixed) is the `naming` skill's rule ("TypeScript & Interfaces").

Make it a plain schema, not a `create*Schema` factory, unless members genuinely need **different validation**. A factory whose only parameter varies presentation — which picker feeds the field, what label it renders under — is a sign the presentation belongs on the other side of a boundary: the shared schema then takes no parameter at all, and the form twin re-metas the field it derives (the `file-organization` skill, "`shared/` may never import `#src/`").

## Maintaining `createUniqueArraySchema`

TS infers `T` from the schema, so a non-existent key argument is a type error. In Zod 4, derive object-schema keys from `z.ZodObject["shape"]` rather than `keyof z.output<TSchema>` — output types can expand into unresolved mapped internals in generic factories. The keyed and keyless forms are **two functions**, not overloads (the `typescript` skill's `references/function-signatures.md`): `createUniqueArraySchema(schema, key)` takes a `z.ZodType<object>` and a required key, and `createUniquePrimitiveArraySchema(schema)` takes a `z.ZodType<Primitive>` and no key. Do not merge them into one signature with an optional conditional key parameter — that breaks generic callers like `createUniqueArraySchema(schema, "id")`. The keyed signature must still support non-`ZodObject` object-output schemas (e.g. discriminated unions) by falling back to output keys.
