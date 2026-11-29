import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";

// The values a write states for its own row, which the row carries for the write's predictions even where the row
// Itself does not, since a reply's inherited values are the server's to derive
export const getDeclaredValues = (predictions: DerivedFieldPrediction[], table: string, id: string) =>
  Object.fromEntries(
    predictions.flatMap(({ change, field, id: predictedId, table: predictedTable }) =>
      predictedTable === table && predictedId === id && "value" in change ? [[field, change.value]] : [],
    ),
  );
