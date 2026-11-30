import type { TRPCRouter } from "#server/trpc/routers/index";
import type { SheetResource } from "#shared/models/resource/sheet/SheetResource";
import type { ResourceInResource } from "@esposter/db-schema";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { AUDIENCE_KEY_COLUMN, CSV_SHEET_SETTINGS } from "#server/trpc/routers/constants.test";
import { StringColumn } from "#shared/models/resource/sheet/column/StringColumn";
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { Row } from "#shared/models/resource/sheet/datasource/Row";
import { describe } from "vitest";

// A Sheet of recipients — the audience every program binds. keyValues drives one row per recipient
export const createAudienceSheet = async (
  sheetCaller: DecorateRouterRecord<TRPCRouter["sheet"]>,
  name: string,
  keyValues: string[],
): Promise<ResourceInResource> => {
  const newResource = await sheetCaller.createResource({ name });
  const sheetResource: SheetResource = {
    data: createDataSource(
      [new StringColumn({ name: AUDIENCE_KEY_COLUMN })],
      keyValues.map((keyValue) => new Row({ data: { [AUDIENCE_KEY_COLUMN]: keyValue } })),
    ),
    settings: CSV_SHEET_SETTINGS,
  };
  await sheetCaller.saveResourceContent({
    content: sheetResource,
    contentVersion: newResource.contentVersion,
    id: newResource.id,
  });
  return newResource;
};

describe.todo("createAudienceSheet");
