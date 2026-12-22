import type { SubCommandsDef } from "citty";

import { parseScreenSize } from "#src/services/genshinParity/commands/parseScreenSize";
import { screenArgs } from "#src/services/genshinParity/commands/screenArgs";
import { witnessArg } from "#src/services/genshinParity/commands/witnessArg";
import { viewScene } from "#src/services/genshinParity/page/viewScene";
import { CAMERA_POSE_AXES } from "#src/services/genshinParity/shared/constants";
import { parseNumbers } from "#src/services/shared/parseNumbers";
import { jsonDateParse } from "@esposter/shared";
import { defineCommand } from "citty";

export const viewCommand: SubCommandsDef[string] = defineCommand({
  args: {
    screen: { ...screenArgs.screen, description: "A scene's screen with a fixture on the parity page" },
    camera: {
      description:
        "The eye in three's axes, then heading, pitch and vertical field of view in degrees: x,y,z,yaw,pitch,fov",
      required: true,
      type: "string",
    },
    witness: { ...witnessArg, description: "The component whose exports stand beside our parts" },
    alone: { description: "Draw without the fog, clouds and cloud sea", type: "boolean" },
    offsets: { description: 'Families moved off their places, as JSON: {"Towers":[0,0,-155]}', type: "string" },
    scales: { description: 'Families\' parts scaled about their own places, as JSON: {"Towers":2}', type: "string" },
    height: { default: "540", description: "Height to draw it at, in pixels", type: "string" },
    props: {
      description: "Props over the fixture's, as JSON: a state whose rows stand at their own places",
      type: "string",
    },
    width: { default: "960", description: "Width to draw it at, in pixels", type: "string" },
  },
  meta: { description: "A scene from any camera, our parts beside the exports they stand for", name: "view" },
  run: async ({ args }) => {
    const [x = 0, y = 0, z = 0, yaw = 0, pitch = 0, fov = 50] = parseNumbers(
      args.camera,
      "camera",
      CAMERA_POSE_AXES.length,
    );
    await viewScene({
      camera: [x, y, z, yaw, pitch, fov],
      ...parseScreenSize(args),
      familyOffsets: args.offsets ? jsonDateParse<Record<string, [number, number, number]>>(args.offsets) : undefined,
      familyScales: args.scales ? jsonDateParse<Record<string, number>>(args.scales) : undefined,
      isAlone: args.alone,
      props: args.props ? jsonDateParse<Record<string, unknown>>(args.props) : {},
      screen: args.screen,
      witness: args.witness,
    });
  },
});
