import { buildCharacterPackIndex } from "#src/services/genshinAssets/characterPacks/buildCharacterPackIndex";
import { CHARACTER_PACK_MANIFEST_NAME } from "#src/services/genshinAssets/characterPacks/constants";
import { readCharacterPackFiles } from "#src/services/genshinAssets/characterPacks/readCharacterPackFiles";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, test } from "vitest";

const getSha256 = (content: string): string => createHash("sha256").update(content).digest("hex");

// An avatar's folder as the owner's extraction leaves it: each file, then the manifest listing them by path, bytes and
// SHA-256 hash, in the order given. The index lists them in that order.
const writePack = (
  directory: string,
  avatarId: string,
  name: string | undefined,
  files: { content: string; path: string }[],
): void => {
  const avatarDirectory = join(directory, avatarId);
  for (const { content, path } of files) {
    mkdirSync(dirname(join(avatarDirectory, path)), { recursive: true });
    writeFileSync(join(avatarDirectory, path), content);
  }
  const manifest = JSON.stringify({
    avatarId,
    files: files.map(({ content, path }) => ({ bytes: Buffer.byteLength(content), path, sha256: getSha256(content) })),
    name,
  });
  writeFileSync(join(avatarDirectory, CHARACTER_PACK_MANIFEST_NAME), manifest);
};

describe(buildCharacterPackIndex, () => {
  // A file nested under a directory, and a flat file beside that directory, so the two coexist
  const BODY_PATH = `${TEST_FILENAME}/${TEST_FILENAME}`;
  const README_PATH = `${TEST_FILENAME}.txt`;
  const getDirectory = setupTemporaryRoot(TEST_FILENAME);
  const AVATAR_ID = "10000006";
  const AVATAR_NAME = "a";

  test("index lists each avatar's files", async () => {
    expect.hasAssertions();

    writePack(getDirectory(), AVATAR_ID, AVATAR_NAME, [
      { content: "body", path: BODY_PATH },
      { content: "terms", path: README_PATH },
    ]);
    const localizedName = "女主角";
    writePack(getDirectory(), "10000007", localizedName, [{ content: "hair", path: TEST_FILENAME }]);

    await expect(buildCharacterPackIndex(await readCharacterPackFiles(getDirectory()))).resolves.toStrictEqual({
      avatars: [
        {
          avatarId: Number(AVATAR_ID),
          files: [
            { bytes: 4, path: BODY_PATH, sha256: "230d8358dc8e8890b4c58deeb62912ee2f20357ae92a5cc861b98e68fe31acb5" },
            { bytes: 5, path: README_PATH, sha256: "51d2361f4faea3bc8f9facdbc7d99abb555596a2e51f7b25fd3b41c93587e616" },
            {
              bytes: 248,
              path: CHARACTER_PACK_MANIFEST_NAME,
              sha256: "c8dca8d711d401418a62a53a8f1e164b1d3a3f365fdff21a38c67612a9244482",
            },
          ],
          name: AVATAR_NAME,
        },
        {
          avatarId: 10000007,
          files: [
            {
              bytes: 4,
              path: TEST_FILENAME,
              sha256: "4dc2159bba05da394c3b94c6f54354db1f1f43b321ac4bbdfc2f658237858c70",
            },
            {
              bytes: 151,
              path: CHARACTER_PACK_MANIFEST_NAME,
              sha256: "db8d1707d30ffa08d287047195406cc26965e10a25203d7de419771f21844425",
            },
          ],
          name: localizedName,
        },
      ],
    });
  });

  // The extraction omits the name of a pack it could not name, which the index keeps as an empty name
  test("an avatar whose manifest names none is indexed with an empty name", async () => {
    expect.hasAssertions();

    writePack(getDirectory(), "10000026", undefined, [{ content: "body", path: BODY_PATH }]);

    expect(
      (await buildCharacterPackIndex(await readCharacterPackFiles(getDirectory()))).avatars.map(({ name }) => name),
    ).toStrictEqual([""]);
  });

  test("a file its manifest does not list is refused, so the index never leaves out what the upload publishes", async () => {
    expect.hasAssertions();

    writePack(getDirectory(), AVATAR_ID, AVATAR_NAME, [{ content: "body", path: BODY_PATH }]);
    writeFileSync(join(getDirectory(), AVATAR_ID, README_PATH), "");

    await expect(
      buildCharacterPackIndex(await readCharacterPackFiles(getDirectory())),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ${AVATAR_ID}, holds 3 files, where its manifest lists 2]`,
    );
  });

  test("a file whose content does not hash to its manifest's sha256 is refused, so the index never names other content", async () => {
    expect.hasAssertions();

    mkdirSync(join(getDirectory(), AVATAR_ID, TEST_FILENAME), { recursive: true });
    writeFileSync(join(getDirectory(), AVATAR_ID, BODY_PATH), "body");
    writeFileSync(
      join(getDirectory(), AVATAR_ID, CHARACTER_PACK_MANIFEST_NAME),
      JSON.stringify({
        avatarId: AVATAR_ID,
        files: [{ bytes: 4, path: BODY_PATH, sha256: getSha256("other") }],
        name: AVATAR_NAME,
      }),
    );

    await expect(
      buildCharacterPackIndex(await readCharacterPackFiles(getDirectory())),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ${AVATAR_ID}/${BODY_PATH}, is listed by its manifest at a sha256 its bytes do not hash to]`,
    );
  });
});
