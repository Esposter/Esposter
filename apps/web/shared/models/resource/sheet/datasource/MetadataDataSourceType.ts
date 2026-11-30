import { datasetProviderTypeSchema } from "#shared/models/dataset/DatasetProviderType";
import { dataSourceTypeSchema } from "#shared/models/resource/sheet/datasource/DataSourceType";
import { z } from "zod";

// A metadata's source is either a sheet's data source or a dataset's provider, named once here for the metadata to read
export const metadataDataSourceTypeSchema = z.union([dataSourceTypeSchema, datasetProviderTypeSchema]);
