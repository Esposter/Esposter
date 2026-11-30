import type { ResourceInResource } from "@esposter/db-schema";

import { CsvDelimiter } from "#shared/models/resource/sheet/csv/CsvDelimiter";
import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";
import { formatDate } from "#shared/util/date/formatDate";
import { RESOURCE_DATE_FORMAT } from "#src/services/resource/constants";
import { RESOURCES_CSV_HEADER_TITLES } from "#src/services/resource/list/constants";
import { escapeCsvCell } from "#src/services/resource/sheet/csv/escapeCsvCell";

export const getResourcesCsv = (resources: ResourceInResource[]): string => {
  const headerRow = RESOURCES_CSV_HEADER_TITLES.map((title) => escapeCsvCell(title, CsvDelimiter.Comma)).join(
    CsvDelimiter.Comma,
  );
  const dataRows = resources.map(({ createdAt, name, resourceType, updatedAt }) =>
    [
      ResourceDefinitionMap[resourceType].title,
      name,
      formatDate(createdAt, RESOURCE_DATE_FORMAT),
      formatDate(updatedAt, RESOURCE_DATE_FORMAT),
    ]
      .map((cell) => escapeCsvCell(cell, CsvDelimiter.Comma))
      .join(CsvDelimiter.Comma),
  );
  return [headerRow, ...dataRows].join("\n");
};
