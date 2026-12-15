import { GCSIM_FIXTURE_DIRECTORY } from "#src/services/genshinAssets/kits/gcsim/constants.test";
import { evaluateGoConstants } from "#src/services/genshinAssets/kits/gcsim/evaluateGoConstants";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(evaluateGoConstants, () => {
  const BLOOM_FILE = "bloom.go";
  const BLOOM_PACKAGE_CLAUSE = "package bloom";
  const ATTACK_FILE = "attack.go";
  const NINGGUANG_PACKAGE_CLAUSE = "package ningguang";
  const sourceWithBurstRadiusWrites = (first: string, second: string) => [
    {
      path: BLOOM_FILE,
      source: [
        BLOOM_PACKAGE_CLAUSE,
        "",
        "type char struct {",
        "\t*tmpl.Character",
        "\tburstRadius float64",
        "}",
        "",
        "func (c *char) Skill() {",
        `\tc.burstRadius = ${first}`,
        "}",
        "",
        "func (c *char) Burst() {",
        `\tc.burstRadius = ${second}`,
        "}",
      ].join("\n"),
    },
  ];

  test("gives a char field its one literal write, and none for a field the package's struct does not declare, a field written twice or one scaled by op=", () => {
    expect.hasAssertions();

    const sources = [
      {
        path: "amber.go",
        source: [
          "package amber",
          "",
          "type char struct {",
          "\t*tmpl.Character",
          "\tburstRadius float64",
          "\tarrowRange  float64",
          "\tspreadRange float64",
          "\tcounter     int",
          "\ttmpl.Character",
          "}",
          "",
          "func (c *char) Init() {",
          "\tc.burstRadius = 2",
          "\tc.arrowRange = 4",
          "\tc.arrowRange = 5",
          "\tc.spreadRange *= 1.3",
          "\tc.NormalCounter = 0",
          "\tif c.NormalCounter == 2 {",
          "\t\tc.counter = 1",
          "\t}",
          "\tc.tmpl = 3",
          "}",
        ].join("\n"),
      },
    ];

    const constantMap = evaluateGoConstants(sources);

    expect(constantMap.get("c.burstRadius")).toStrictEqual({ elementLines: {}, file: "amber.go", line: 13, value: 2 });
    expect([
      constantMap.get("c.arrowRange"),
      constantMap.get("c.spreadRange"),
      constantMap.get("c.NormalCounter"),
      constantMap.get("c.tmpl"),
    ]).toStrictEqual([undefined, undefined, undefined, undefined]);
  });

  test("gives a char field whose writes all name one qualified tag that tag, and none when they name two", () => {
    expect.hasAssertions();

    const sources = [
      {
        path: "sayu.go",
        source: [
          "package sayu",
          "",
          "type char struct {",
          "\t*tmpl.Character",
          "\teAbsorbTag attacks.ICDTag",
          "\tqTag       attacks.ICDTag",
          "}",
          "",
          "func (c *char) Skill() {",
          "\tc.eAbsorbTag = attacks.ICDTagNone",
          "\tc.eAbsorbTag = attacks.ICDTagNone",
          "\tc.qTag = attacks.ICDTagNone",
          "\tc.qTag = attacks.ICDTagBloomDamage",
          "}",
        ].join("\n"),
      },
    ];

    const constantMap = evaluateGoConstants(sources);

    expect([constantMap.get("c.eAbsorbTag")?.value, constantMap.get("c.qTag")?.value]).toStrictEqual([
      "attacks.ICDTagNone",
      undefined,
    ]);
  });

  test("gives a char field written the same whole-valued float in two places that float, and a local bound to a qualified tag that tag", () => {
    expect.hasAssertions();

    const sources = [
      {
        path: BLOOM_FILE,
        source: [
          BLOOM_PACKAGE_CLAUSE,
          "",
          "type char struct {",
          "\t*tmpl.Character",
          "\tburstRadius float64",
          "}",
          "",
          "const tag = attacks.ICDTagBloomDamage",
          "",
          "func (c *char) Skill() {",
          "\tc.burstRadius = 2.0",
          "}",
          "",
          "func (c *char) Burst() {",
          "\tc.burstRadius = 2.0",
          "}",
        ].join("\n"),
      },
    ];

    const constantMap = evaluateGoConstants(sources);

    expect([constantMap.get("c.burstRadius")?.value, constantMap.get("tag")?.value]).toStrictEqual([
      { float: 2 },
      "attacks.ICDTagBloomDamage",
    ]);
  });

  test("gives a char field written a bare integer and a whole-valued float no constant, whichever is written first", () => {
    expect.hasAssertions();

    expect([
      evaluateGoConstants(sourceWithBurstRadiusWrites("2", "2.0")).get("c.burstRadius"),
      evaluateGoConstants(sourceWithBurstRadiusWrites("2.0", "2")).get("c.burstRadius"),
    ]).toStrictEqual([undefined, undefined]);
  });

  test("reads Xiangling's attack.go as gcsim writes it, the frames her init sets one strike at a time", () => {
    expect.hasAssertions();

    const source = readFileSync(join(GCSIM_FIXTURE_DIRECTORY, ATTACK_FILE), "utf8");

    expect(evaluateGoConstants([{ path: ATTACK_FILE, source }])).toStrictEqual(
      new Map([
        [
          "attackFrames",
          {
            elementLines: { 0: 35, 1: 37, 2: 39, 3: 42, 4: 45 },
            file: ATTACK_FILE,
            line: 33,
            value: [
              { animationFrames: 20, hitmarkFrames: 12 },
              { animationFrames: 17, hitmarkFrames: 8 },
              { animationFrames: 28, hitmarkFrames: 18 },
              { animationFrames: 37, hitmarkFrames: 29 },
              { animationFrames: 70, hitmarkFrames: 21 },
            ],
          },
        ],
        [
          "attackHitboxes",
          {
            elementLines: {},
            file: ATTACK_FILE,
            line: 18,
            value: [
              [[1.2, 3]],
              [[1.6, 3.3]],
              [
                [1.6, 3.3],
                [1.2, 3.3],
              ],
              [
                [1.2, 3.3],
                [1.2, 3.3],
                [1.2, 3.3],
                [1.2, 3.3],
              ],
              [[1.6, 3.3]],
            ],
          },
        ],
        [
          "attackHitlagHaltFrame",
          {
            elementLines: {},
            file: ATTACK_FILE,
            line: 17,
            value: [[0.03], [0.03], [0.03, 0], [0, 0, 0, 0.03], [0.09]],
          },
        ],
        [
          "attackHitmarks",
          { elementLines: {}, file: ATTACK_FILE, line: 16, value: [[12], [8], [11, 18], [5, 15, 24, 29], [21]] },
        ],
        ["normalHitNum", { elementLines: {}, file: ATTACK_FILE, line: 28, value: 5 }],
      ]),
    );
  });

  test("evaluates an index named by iota as the spec's place in its const group", () => {
    expect.hasAssertions();

    const source = [
      NINGGUANG_PACKAGE_CLAUSE,
      "",
      "const (",
      "\tattackTypeLeft attackType = iota",
      "\tattackTypeRight",
      "\tattackTypeTwirl",
      ")",
      "",
      "var attackFrames [][]int",
      "",
      "func init() {",
      "\tattackFrames = make([][]int, 3)",
      "\tattackFrames[attackTypeRight] = frames.InitAbilSlice(9)",
      "}",
      "",
    ].join("\n");

    expect(evaluateGoConstants([{ path: ATTACK_FILE, source }]).get("attackFrames")?.value).toHaveProperty("1", {
      animationFrames: 9,
    });
  });

  test("leaves an element unset when its intermediate slice was never made, rather than writing into the outer slice", () => {
    expect.hasAssertions();

    const source = [
      NINGGUANG_PACKAGE_CLAUSE,
      "",
      "var frames [][]int",
      "",
      "func init() {",
      "\tframes = make([][]int, 5)",
      "\tframes[2][0] = 7",
      "}",
      "",
    ].join("\n");

    expect(evaluateGoConstants([{ path: ATTACK_FILE, source }]).get("frames")?.value).toStrictEqual([]);
  });
});
