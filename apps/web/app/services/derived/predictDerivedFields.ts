import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { HeldDerivedRow } from "#src/models/derived/HeldDerivedRow";
import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";
import type { RecordedWrite } from "#src/models/shared/overlay/RecordedWrite";
import type { ViewRow } from "#src/models/shared/overlay/ViewRow";
import type { DerivedColumnDeclaration, DerivedRelationDeclaration, PostInPost } from "@esposter/db-schema";

import { POST_DERIVED_TABLE } from "#src/services/derived/constants";
import {
  AggregateReduction,
  DerivedKind,
  DerivedPrediction,
  DerivedRelation,
  NO_ROW_VERSION,
  postsInPost,
  readDerivedDeclarations,
} from "@esposter/db-schema";

export type ReadHeldDerived = (table: DerivedFieldsTableName, id: string) => HeldDerivedRow | undefined;

// An aggregate the client predicts: a count or a sum a table declares over the rows of a contributing table. A count
// Reads no value column, and a sum reads the one it names
type PredictedAggregate = {
  contributor: string;
  name: keyof PostDerivedFields;
  relation: DerivedRelationDeclaration;
  table: DerivedFieldsTableName;
} & ({ reduction: typeof AggregateReduction.Count } | { reduction: typeof AggregateReduction.Sum; value: string });

// The derived columns the post table declares, which are the fields of PostDerivedFields the store holds
const POST_DERIVED_FIELD_NAMES = new Set(readDerivedDeclarations(postsInPost).map(({ name }) => name));
const checkIsPostDerivedField = (name: string): name is keyof PostDerivedFields => POST_DERIVED_FIELD_NAMES.has(name);

const toPredictedAggregates = (
  table: DerivedFieldsTableName,
  declarations: DerivedColumnDeclaration[],
): PredictedAggregate[] =>
  declarations.flatMap((declaration): PredictedAggregate[] => {
    if (
      declaration.kind !== DerivedKind.Aggregate ||
      declaration.prediction !== DerivedPrediction.Predicted ||
      declaration.reduction === AggregateReduction.Max ||
      !checkIsPostDerivedField(declaration.name)
    )
      return [];

    const base = {
      contributor: declaration.contributor,
      name: declaration.name,
      relation: declaration.relation,
      table,
    };
    if (declaration.reduction === AggregateReduction.Sum)
      return [{ ...base, reduction: declaration.reduction, value: declaration.value }];

    return [{ ...base, reduction: declaration.reduction }];
  });

const PREDICTED_AGGREGATES = toPredictedAggregates(POST_DERIVED_TABLE, readDerivedDeclarations(postsInPost));

// A column read off a recorded row, which is the row's own value or nothing when the row does not carry the column
const readColumn = (row: object, column: string): unknown => Reflect.get(row, column);
const isTombstone = (row: object) => Boolean(readColumn(row, "deletedAt"));
const readVersion = (row: object) => {
  const version = readColumn(row, "version");
  return typeof version === "number" ? version : NO_ROW_VERSION;
};
// The rows a relation names as the targets a contributing row moves
const getTargets = (row: object, relation: DerivedRelationDeclaration): string[] => {
  const column = readColumn(row, relation.column);
  if (relation.kind === DerivedRelation.Foreign) return typeof column === "string" ? [column] : [];

  return Array.isArray(column) ? column.filter((target): target is string => typeof target === "string") : [];
};
// What a live row contributes: one to a count, its value to a sum, and nothing once its tombstone is set
const getContribution = (row: object, aggregate: PredictedAggregate): number => {
  if (isTombstone(row)) return 0;
  if (aggregate.reduction === AggregateReduction.Count) return 1;

  const value = readColumn(row, aggregate.value);
  return typeof value === "number" ? value : 0;
};
// A removal takes the row's replies with it, so a self-relation count's subtree is the row's own held count of it. The
// Subtree is undefined when that count is not held at the row's version, and the removal then predicts nothing above it
const getRemovedSubtree = (
  write: RecordedWrite,
  id: string,
  aggregate: PredictedAggregate,
  readHeld: ReadHeldDerived,
): number | undefined => {
  if (!write.before || !isTombstone(write.after) || isTombstone(write.before)) return 0;
  if (aggregate.contributor !== aggregate.table || aggregate.relation.kind !== DerivedRelation.Ancestors) return 0;

  const held = readHeld(aggregate.table, id);
  if (!held || held.version < readVersion(write.before)) return undefined;

  const subtree = Reflect.get(held.values, aggregate.name);
  return typeof subtree === "number" ? subtree : undefined;
};
// The difference a write makes to each target of one aggregate: the contribution the row makes after it, less the
// Contribution the held row made before, and the subtree a removal takes with it
const getDifferences = (
  write: RecordedWrite,
  after: object,
  aggregate: PredictedAggregate,
  subtree: number,
): DerivedFieldPrediction[] => {
  const differences = new Map<string, number>();
  const addDifference = (targets: string[], by: number) => {
    for (const target of targets) differences.set(target, (differences.get(target) ?? 0) + by);
  };
  if (write.before)
    addDifference(getTargets(write.before, aggregate.relation), -(getContribution(write.before, aggregate) + subtree));
  addDifference(getTargets(after, aggregate.relation), getContribution(after, aggregate));

  return [...differences].flatMap(([id, by]) =>
    by === 0 ? [] : [{ change: { by }, field: aggregate.name, id, table: aggregate.table }],
  );
};
// The values a write states for its own row, which the row carries for the write's predictions even where the row
// Itself does not, since a reply's inherited values are the server's to derive
const getDeclaredValues = (predictions: DerivedFieldPrediction[], table: string, id: string) =>
  Object.fromEntries(
    predictions.flatMap(({ change, field, id: predictedId, table: predictedTable }) =>
      predictedTable === table && predictedId === id && "value" in change ? [[field, change.value]] : [],
    ),
  );
// A row a write creates starts its own aggregates at zero, since it has no contributors yet
const getStartValues = (table: string, id: string): DerivedFieldPrediction[] =>
  PREDICTED_AGGREGATES.flatMap((aggregate) =>
    aggregate.table === table ? [{ change: { value: 0 }, field: aggregate.name, id, table: aggregate.table }] : [],
  );

// The predictions the writes give: each row a write creates starts its own aggregates at zero, and each target a
// Contributing row names moves by the difference the write makes to that row. The predictions a write states for its
// Own row are kept as they are, and a removal predicts only what its held subtree lets it
export const predictDerivedFields = (
  writes: RecordedWrite[],
  declaredPredictions: DerivedFieldPrediction[],
  readHeld: ReadHeldDerived,
): DerivedFieldPrediction[] => {
  const predictions = [...declaredPredictions];
  for (const write of writes) {
    const [id] = write.key;
    if (typeof id !== "string") continue;

    const after = { ...write.after, ...getDeclaredValues(declaredPredictions, write.table, id) };
    if (!write.before) predictions.push(...getStartValues(write.table, id));
    for (const aggregate of PREDICTED_AGGREGATES) {
      if (aggregate.contributor !== write.table) continue;

      const subtree = getRemovedSubtree(write, id, aggregate, readHeld);
      if (subtree !== undefined) predictions.push(...getDifferences(write, after, aggregate, subtree));
    }
  }
  return predictions;
};

// A comment's removal as the predictor reads it: the comment is taken by its tombstone and the replies beneath it with
// It, so the posts above it move by the comment's own count less its subtree
export const predictRemoval = (comment: ViewRow<PostInPost>, readHeld: ReadHeldDerived): DerivedFieldPrediction[] =>
  predictDerivedFields(
    [{ after: { ...comment, deletedAt: new Date() }, before: comment, key: [comment.id], table: POST_DERIVED_TABLE }],
    [],
    readHeld,
  );
