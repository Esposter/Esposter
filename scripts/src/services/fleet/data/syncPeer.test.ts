import type { DirectoryListing } from "#src/models/fleet/data/DirectoryListing";
import type { Manifest } from "#src/models/fleet/data/Manifest";
import type { Peer } from "#src/models/fleet/data/Peer";
import type { Provenance } from "#src/models/provenance/Provenance";
import type { MockInstance } from "vitest";

import { TarOperation } from "#src/models/fleet/data/TarOperation";
import { TransferDirection } from "#src/models/fleet/data/TransferDirection";
import { getTarArguments } from "#src/services/fleet/data/getTarArguments";
import { getTransferCommands } from "#src/services/fleet/data/getTransferCommands";
import { readDirectory } from "#src/services/fleet/data/readDirectory";
import { readRemoteListings } from "#src/services/fleet/data/readRemoteListings";
import { readRemoteManifest } from "#src/services/fleet/data/readRemoteManifest";
import { readRemoteStamps } from "#src/services/fleet/data/readRemoteStamps";
import { replaceLinkedFolders } from "#src/services/fleet/data/replaceLinkedFolders";
import { replaceRemoteLinkedFolders } from "#src/services/fleet/data/replaceRemoteLinkedFolders";
import { syncPeer } from "#src/services/fleet/data/syncPeer";
import { checkHasGameInstall } from "#src/services/genshinAssets/shared/checkHasGameInstall";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { PROVENANCE_NAME, PROVENANCE_SIDECAR_SUFFIX } from "#src/services/provenance/constants";
import { getFileSha256 } from "#src/services/provenance/getFileSha256";
import { getSystemTarPath } from "#src/services/shared/getSystemTarPath";
import { writeJsonFile } from "#src/services/shared/writeJsonFile";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinAssets/shared/checkHasGameInstall"), () => ({
  checkHasGameInstall: vi.fn<() => boolean>(),
}));
vi.mock(import("#src/services/genshinAssets/shared/readGameVersion"), () => ({
  readGameVersion: vi.fn<() => Promise<string>>(),
}));
vi.mock(import("#src/services/fleet/data/readRemoteManifest"), () => ({
  readRemoteManifest: vi.fn<() => Promise<Manifest>>(),
}));
vi.mock(import("#src/services/fleet/data/readRemoteListings"), () => ({
  readRemoteListings: vi.fn<typeof readRemoteListings>(),
}));
vi.mock(import("#src/services/fleet/data/readRemoteStamps"), () => ({
  readRemoteStamps: vi.fn<typeof readRemoteStamps>(),
}));
vi.mock(import("#src/services/fleet/data/replaceRemoteLinkedFolders"), () => ({
  replaceRemoteLinkedFolders: vi.fn<typeof replaceRemoteLinkedFolders>(),
}));
vi.mock(import("#src/services/fleet/data/getTransferCommands"), () => ({
  getTransferCommands: vi.fn<typeof getTransferCommands>(),
}));

// A stamp as a machine's own command wrote it, naming the game version it was read from
const createProvenance = (gameVersion: string): Provenance => ({
  command: "a",
  gameVersion,
  operatingSystem: { platform: "a", release: "a", version: "a" },
  producer: { commit: "a", isDirty: false, producerPaths: [] },
  sources: [],
  tools: [],
});

// The listings a peer streams one directory at a time, as the real listing does
const streamListings = async function* (listings: DirectoryListing[]): AsyncGenerator<DirectoryListing> {
  for (const listing of await Promise.resolve(listings)) yield listing;
};

describe(syncPeer, () => {
  const INSTALL_VERSION = "a";
  const DIGEST = "a".repeat(64);
  const OTHER_VERSION = "b";
  const FOLDER = "extracted/a";
  const MUSIC = "extracted/b";
  const PEER: Peer = { host: "192.0.2.1", identityFile: "", parityDirectory: "/a", repository: "/b", user: "a" };

  let localDirectory: string;
  let info: MockInstance<typeof console.info>;

  // The lines the copy printed, which is how a dry run shows what it would move
  const printed = (): string[] => info.mock.calls.map(([line]) => String(line));

  // Copies a changed file into a folder the receiver holds as a link, and reads that file and the one beside it in the
  // Receiver's folder, and the changed one in the store the link led to. The peer is a folder beside this machine's, so
  // Both tars run here and its links are replaced as it would replace them
  const copyIntoLinkedFolder = async (
    direction: TransferDirection,
  ): Promise<{ changed: string; kept: string; stored: string }> => {
    const isPull = direction === TransferDirection.Pull;
    const block = `${FOLDER}/layout/1`;
    const changedName = "a.json";
    const keptName = "b.json";
    const sourceDirectory = join(localDirectory, "source");
    const targetDirectory = join(localDirectory, "target");
    const store = join(localDirectory, "store");
    for (const directory of [join(sourceDirectory, block), join(targetDirectory, FOLDER, "layout"), store])
      mkdirSync(directory, { recursive: true });
    writeFileSync(join(sourceDirectory, block, changedName), "1");
    writeFileSync(join(store, changedName), "2");
    writeFileSync(join(store, keptName), "");
    symlinkSync(store, join(targetDirectory, block), "junction");
    const [ownDirectory, peerDirectory] = isPull
      ? [targetDirectory, sourceDirectory]
      : [sourceDirectory, targetDirectory];
    const { files } = await readDirectory(join(peerDirectory, block));
    vi.mocked(readRemoteManifest).mockResolvedValue({ [block]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(streamListings([{ directory: block, files }]));
    vi.mocked(readRemoteStamps).mockResolvedValue([]);
    vi.mocked(replaceRemoteLinkedFolders).mockImplementation((_peer, directory, directories) =>
      replaceLinkedFolders(directory, directories),
    );
    vi.mocked(getTransferCommands).mockReturnValue([
      { args: getTarArguments(TarOperation.Create, sourceDirectory), file: getSystemTarPath() },
      { args: getTarArguments(TarOperation.Extract, targetDirectory), file: getSystemTarPath() },
    ]);
    await syncPeer(direction, PEER, ["extracted"], ownDirectory, peerDirectory, { isDryRun: false });
    return {
      changed: readFileSync(join(targetDirectory, block, changedName), "utf8"),
      kept: readFileSync(join(targetDirectory, block, keptName), "utf8"),
      stored: readFileSync(join(store, changedName), "utf8"),
    };
  };

  beforeEach(() => {
    localDirectory = createTempDirectorySync("sync-peer-");
    info = vi.spyOn(console, "info").mockReturnValue(undefined);
    vi.mocked(readGameVersion).mockResolvedValue(INSTALL_VERSION);
    vi.mocked(checkHasGameInstall).mockReturnValue(true);
  });

  afterEach(() => {
    info.mockRestore();
    rmSync(localDirectory, { force: true, recursive: true });
  });

  test("a file of equal size and time but other content is copied", async () => {
    expect.hasAssertions();

    const folder = join(localDirectory, FOLDER);
    const name = "a.json";
    const source = join(localDirectory, name);
    const target = join(folder, name);
    mkdirSync(folder, { recursive: true });
    writeFileSync(source, "1");
    writeFileSync(target, "2");
    utimesSync(source, 1, 1);
    utimesSync(target, 1, 1);
    const peerFile = { name, sha256: await getFileSha256(source), size: 1 };
    vi.mocked(readRemoteManifest).mockResolvedValue({ [FOLDER]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(streamListings([{ directory: FOLDER, files: [peerFile] }]));
    vi.mocked(readRemoteStamps).mockResolvedValue([]);

    await syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(printed()).toStrictEqual(["pull 192.0.2.1 (dry run): 1 files, 1 bytes would move"]);
  });

  test("the fleet copy refuses a folder stamped with another game version", async () => {
    expect.hasAssertions();

    vi.mocked(readRemoteManifest).mockResolvedValue({ [FOLDER]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(
      streamListings([
        {
          directory: FOLDER,
          files: [
            { name: "a.json", sha256: DIGEST, size: 10 },
            { name: PROVENANCE_NAME, sha256: DIGEST, size: 20 },
          ],
        },
      ]),
    );
    vi.mocked(readRemoteStamps).mockResolvedValue([
      { path: `${FOLDER}/${PROVENANCE_NAME}`, provenance: createProvenance(OTHER_VERSION) },
    ]);

    await syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(printed()).toStrictEqual([
      "pull 192.0.2.1: refused 2 files stamped with another game version than this install's a",
      "pull 192.0.2.1 (dry run): 0 files, 0 bytes would move",
    ]);
  });

  test("the fleet copy refuses a file stamped with another game version", async () => {
    expect.hasAssertions();

    vi.mocked(readRemoteManifest).mockResolvedValue({ [MUSIC]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(
      streamListings([
        {
          directory: MUSIC,
          files: [
            { name: "b.json", sha256: DIGEST, size: 10 },
            { name: `b.json${PROVENANCE_SIDECAR_SUFFIX}`, sha256: DIGEST, size: 5 },
            { name: "c.wav", sha256: DIGEST, size: 100 },
          ],
        },
      ]),
    );
    vi.mocked(readRemoteStamps).mockResolvedValue([
      { path: `${MUSIC}/b.json${PROVENANCE_SIDECAR_SUFFIX}`, provenance: createProvenance(OTHER_VERSION) },
    ]);

    await syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(printed()).toStrictEqual([
      "pull 192.0.2.1: refused 2 files stamped with another game version than this install's a",
      "pull 192.0.2.1 (dry run): 1 files, 100 bytes would move",
    ]);
  });

  test("a machine with no install copies a stamped folder", async () => {
    expect.hasAssertions();

    vi.mocked(checkHasGameInstall).mockReturnValue(false);
    vi.mocked(readRemoteManifest).mockResolvedValue({ [FOLDER]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(
      streamListings([
        {
          directory: FOLDER,
          files: [
            { name: "a.json", sha256: DIGEST, size: 10 },
            { name: PROVENANCE_NAME, sha256: DIGEST, size: 20 },
          ],
        },
      ]),
    );
    vi.mocked(readRemoteStamps).mockResolvedValue([
      { path: `${FOLDER}/${PROVENANCE_NAME}`, provenance: createProvenance(OTHER_VERSION) },
    ]);

    await syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(printed()).toStrictEqual(["pull 192.0.2.1 (dry run): 2 files, 30 bytes would move"]);
  });

  test("a machine with no install does not read the peer's stamps", async () => {
    expect.hasAssertions();

    vi.mocked(checkHasGameInstall).mockReturnValue(false);
    vi.mocked(readRemoteManifest).mockResolvedValue({ [FOLDER]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(
      streamListings([{ directory: FOLDER, files: [{ name: "a.json", sha256: DIGEST, size: 10 }] }]),
    );

    await syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(vi.mocked(readRemoteStamps)).not.toHaveBeenCalled();
    expect(printed()).toStrictEqual(["pull 192.0.2.1 (dry run): 1 files, 10 bytes would move"]);
  });

  test("a pull with changes but no stamp completes without reading the game version", async () => {
    expect.hasAssertions();

    vi.mocked(readGameVersion).mockRejectedValue(new Error(" "));
    vi.mocked(readRemoteManifest).mockResolvedValue({ [FOLDER]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(
      streamListings([{ directory: FOLDER, files: [{ name: "a.json", sha256: DIGEST, size: 10 }] }]),
    );
    vi.mocked(readRemoteStamps).mockResolvedValue([]);

    await syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(printed()).toStrictEqual(["pull 192.0.2.1 (dry run): 1 files, 10 bytes would move"]);
  });

  test("a pull with no directory to compare completes without reading the game version", async () => {
    expect.hasAssertions();

    vi.mocked(readGameVersion).mockRejectedValue(new Error(" "));
    vi.mocked(readRemoteManifest).mockResolvedValue({});
    vi.mocked(readRemoteListings).mockReturnValue(streamListings([]));

    await expect(
      syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, { isDryRun: false }),
    ).resolves.toBeUndefined();
    expect(printed()).toStrictEqual(["pull 192.0.2.1: nothing to copy"]);
  });

  test("the fleet copy refuses a subtree whose folder above it is stamped with another game version", async () => {
    expect.hasAssertions();

    const subtree = `${FOLDER}/c`;
    vi.mocked(readRemoteManifest).mockResolvedValue({ [subtree]: "remote" });
    vi.mocked(readRemoteListings).mockReturnValue(
      streamListings([{ directory: subtree, files: [{ name: "d.png", sha256: DIGEST, size: 10 }] }]),
    );
    vi.mocked(readRemoteStamps).mockResolvedValue([
      { path: `${FOLDER}/${PROVENANCE_NAME}`, provenance: createProvenance(OTHER_VERSION) },
    ]);

    await syncPeer(TransferDirection.Pull, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(vi.mocked(readRemoteStamps)).toHaveBeenCalledWith(
      PEER,
      PEER.parityDirectory,
      expect.arrayContaining([`${FOLDER}/${PROVENANCE_NAME}`]),
    );
    expect(printed()).toStrictEqual([
      "pull 192.0.2.1: refused 1 files stamped with another game version than this install's a",
      "pull 192.0.2.1 (dry run): 0 files, 0 bytes would move",
    ]);
  });

  test("the fleet copy refuses a folder stamped with another game version when it pushes", async () => {
    expect.hasAssertions();

    const folder = join(localDirectory, FOLDER);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "a.json"), "x".repeat(10));
    writeJsonFile(join(folder, PROVENANCE_NAME), createProvenance(OTHER_VERSION));
    vi.mocked(readRemoteManifest).mockResolvedValue({});
    vi.mocked(readRemoteListings).mockReturnValue(streamListings([{ directory: FOLDER, files: [] }]));

    await syncPeer(TransferDirection.Push, PEER, ["extracted"], localDirectory, PEER.parityDirectory, {
      isDryRun: true,
    });

    expect(printed()).toStrictEqual([
      "push 192.0.2.1: refused 2 files stamped with another game version than this install's a",
      "push 192.0.2.1 (dry run): 0 files, 0 bytes would move",
    ]);
  });

  test("a pull into a linked folder leaves the store it leads to as it was", async () => {
    expect.hasAssertions();

    const contents = await copyIntoLinkedFolder(TransferDirection.Pull);

    expect(contents).toStrictEqual({ changed: "1", kept: "", stored: "2" });
  });

  test("a push into a linked folder leaves the store it leads to as it was", async () => {
    expect.hasAssertions();

    const contents = await copyIntoLinkedFolder(TransferDirection.Push);

    expect(contents).toStrictEqual({ changed: "1", kept: "", stored: "2" });
  });
});
