import type { DryRunOptions } from "#src/models/shared/DryRunOptions";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { Except } from "type-fest";

export interface PublishObjectsStepOptions extends DryRunOptions, Except<GameDataBuild, "notes"> {}
