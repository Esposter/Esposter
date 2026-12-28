import type { MapPin } from "#src/models/map/MapPin";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { props } from "#src/components/Map/Overlay/Index.fixture";
import MapOverlay from "#src/components/Map/Overlay/Index.vue";
import { MapPinKind } from "#src/models/map/MapPinKind";
import { RegionId } from "#src/models/shared/RegionId";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { computeRegionCentre } from "#src/services/map/computeRegionCentre";
import { computeShownLockedLandmarks } from "#src/services/map/computeShownLockedLandmarks";
import { MAP_DRAG_THRESHOLD_PIXELS, MAP_VIEW_METRES_MAX, MAP_VIEW_METRES_MIN } from "#src/services/map/constants";
import { MAX_MAP_PIN_COORDINATE } from "#src/services/save/constants";
import { checkIsStatueKind } from "#src/services/statue/checkIsStatueKind";
import { takeOne } from "@esposter/shared";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { assert, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { nextTick } from "vue";

const getElements = (selector: string): SVGGraphicsElement[] => [
  ...document.querySelectorAll<SVGGraphicsElement>(selector),
];
// Presses a mark or a button as a pointer does, and waits for what it opens
const press = async (element: Element | null | undefined) => {
  assert.exists(element);
  element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await nextTick();
};
// Presses the middle of the map, which is the place the view is centred on
const pressMapCentre = async () => {
  const map = document.querySelector(".map");
  assert.exists(map);
  const { height, left, top, width } = map.getBoundingClientRect();
  map.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: left + width / 2, clientY: top + height / 2 }));
  await nextTick();
};
// The view's size is read once the browser has laid it out, which it says on a frame of its own
const waitForFrame = (): Promise<void> =>
  new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      resolve();
    });
  });
const getPanelText = () => document.querySelector(".panel")?.textContent;

// The map centred on one landmark, which is then in view
const renderAt = (landmark: JumpLandmark, landmarks: JumpLandmark[], lockedLandmarks: JumpLandmark[] = []) =>
  render(MapOverlay, { props: { ...props, landmarks, lockedLandmarks, startCentre: landmark.position } });

describe("mapOverlay", () => {
  const waypoint = takeOne(
    props.landmarks.filter(({ kind }) => kind === LandmarkKind.TeleportWaypoint),
    0,
  );
  const domain = takeOne(
    props.landmarks.filter(({ kind }) => kind === LandmarkKind.DomainEntrance),
    0,
  );

  test("a mark stands upright on the turned map", async () => {
    expect.hasAssertions();

    await renderAt(waypoint, [waypoint]);
    const matrix = takeOne(getElements(".mark"), 0).getScreenCTM();
    assert.exists(matrix);

    // A mark's own down is the screen's down, and its right the screen's right
    expect([Math.sign(matrix.a), Math.sign(matrix.d)]).toStrictEqual([1, 1]);
    expect(matrix.b).toBeCloseTo(0);
    expect(matrix.c).toBeCloseTo(0);
  });

  test("the map reaches every edge of the screen", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props });
    const screen = document.querySelector(".map-overlay")?.getBoundingClientRect();

    expect(document.querySelector(".map")?.getBoundingClientRect()).toStrictEqual(screen);
  });

  test("a new player's map shows where the statues stand", async () => {
    expect.hasAssertions();

    await render(MapOverlay, {
      props: { ...props, landmarks: [], lockedLandmarks: computeShownLockedLandmarks([], props.landmarks) },
    });
    const drawnAreas = props.catalogue.regions
      .flatMap(({ areas }) => areas)
      .filter(({ outline }) => outline.length > 0);
    const statues = props.landmarks.filter(({ kind }) => checkIsStatueKind(kind));

    expect(getElements(".area")).toHaveLength(drawnAreas.length);
    expect(getElements(".area-lit")).toHaveLength(0);
    expect(getElements(".mark").map((mark) => mark.getAttribute("href")?.endsWith("-locked"))).toStrictEqual(
      statues.map(() => true),
    );
  });

  test("new player opens the map", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props: { ...props, landmarks: [], lockedLandmarks: [waypoint] } });

    expect(getElements(".area-lit")).toHaveLength(0);
    expect(getElements(".area-name, .subarea-name")).toHaveLength(0);
    expect(document.querySelectorAll(".jumps button")).toHaveLength(0);
  });

  test("blank area", async () => {
    expect.hasAssertions();

    await renderAt(waypoint, [waypoint]);

    // The one area an unlocked landmark stands in is lit and named, and no other
    expect(getElements(".area-lit")).toHaveLength(1);
    expect(getElements(".area-name")).toHaveLength(1);
  });

  test("the land is drawn under a lit area", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props: { ...props, landmarks: [], startCentre: waypoint.position } });
    const darkLandCount = getElements("image").length;
    await renderAt(waypoint, [waypoint]);
    const [land, ...otherLands] = getElements("image");
    assert.exists(land);

    expect(darkLandCount).toBe(0);
    expect(otherLands).toStrictEqual([]);
    // The picture is cut to the areas lit, so the dark land beside them stays dark
    expect(land.closest("[clip-path]")).not.toBeNull();
    expect(land.getAttribute("href")).toMatch(/\.webp$/u);
  });

  test("map shows the player's place", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props: { ...props, startCentre: undefined } });

    expect(document.querySelector(".pointer")?.getAttribute("transform")).toMatch(/^translate\(0 0\)/u);
  });

  test("a locked waypoint names itself and offers no Teleport", async () => {
    expect.hasAssertions();

    const { rerender } = await renderAt(waypoint, [], [waypoint]);
    await press(document.querySelector(".mark"));

    expect(getPanelText()).toContain(ENGLISH_GAME_TEXT[GameTextKey.TeleportWaypoint]);
    expect(document.querySelector(".teleport")).toBeNull();

    await rerender({ lockedLandmarks: [{ ...waypoint }] });

    expect(getPanelText()).toContain(ENGLISH_GAME_TEXT[GameTextKey.TeleportWaypoint]);
    expect(document.querySelector(".teleport")).toBeNull();
  });

  test("removing a selected destination closes its panel until it is chosen again", async () => {
    expect.hasAssertions();

    const { rerender } = await renderAt(waypoint, [waypoint]);
    await press(document.querySelector(".mark"));

    expect(document.querySelector(".teleport")).not.toBeNull();

    await rerender({ landmarks: [] });

    expect(document.querySelector(".panel")).toBeNull();
    expect(document.activeElement).toBe(document.querySelector(".map-overlay > .close"));

    await rerender({ landmarks: [waypoint] });

    expect(document.querySelector(".panel")).toBeNull();
  });

  test("an unlocked waypoint jumps only after confirmation", async () => {
    expect.hasAssertions();

    const onJump = vi.fn<(pose: WorldJumpPose) => void>();
    const { rerender } = await render(MapOverlay, {
      props: { ...props, landmarks: [waypoint], lockedLandmarks: [], onJump, startCentre: waypoint.position },
    });
    await press(document.querySelector(".mark"));
    const updatedWaypoint = {
      ...waypoint,
      arrival: { heightOffset: 2, position: { x: 30, z: -40 }, rotation: Math.PI / 2 },
    };
    await rerender({ landmarks: [updatedWaypoint] });

    expect(onJump).not.toHaveBeenCalled();

    await press(document.querySelector(".teleport"));

    expect(onJump).toHaveBeenCalledExactlyOnceWith(computeJumpPose(updatedWaypoint));
  });

  test("domains only hides the other marks", async () => {
    expect.hasAssertions();

    const distantWaypoint = takeOne(
      props.landmarks.filter(({ areaId, kind }) => kind === LandmarkKind.TeleportWaypoint && areaId !== domain.areaId),
      0,
    );
    await renderAt(domain, [domain, distantWaypoint]);
    await press(document.querySelector(".domains-only"));

    expect(getElements(".mark").map((mark) => mark.getAttribute("href")?.endsWith(domain.kind))).toStrictEqual([true]);
    // The land a hidden mark lit stays lit
    expect(getElements(".area-lit")).toHaveLength(2);
  });

  test("choosing a region moves the map to it", async () => {
    expect.hasAssertions();

    const region = props.catalogue.regions.find(({ id }) => id === RegionId.Mondstadt);
    assert.exists(region);
    const centre = computeRegionCentre(region);
    assert.exists(centre);
    await render(MapOverlay, { props });
    await press(document.querySelector(".region-tag"));
    await press(
      [...document.querySelectorAll(".panel .body > *")].find((row) => row.textContent.trim() === region.name),
    );

    expect(document.querySelector(".map > g")?.getAttribute("transform")).toBe(
      `matrix(0 -1 1 0 ${-centre.z} ${centre.x})`,
    );
    expect(document.querySelector(".panel")).toBeNull();
  });

  test("a press on open land offers a pin there", async () => {
    expect.hasAssertions();

    const onUpdateMapPins = vi.fn<(mapPins: readonly MapPin[]) => void>();
    const centre = { x: Math.round(waypoint.position.x), z: Math.round(waypoint.position.z) };
    await render(MapOverlay, {
      props: { ...props, landmarks: [], "onUpdate:mapPins": onUpdateMapPins, startCentre: centre },
    });
    await pressMapCentre();
    // The new pin is on the map before it is placed
    const markCount = getElements(".mark").length;
    await press([...document.querySelectorAll(".panel button")].at(-1));

    expect(markCount).toBe(1);
    expect(onUpdateMapPins).toHaveBeenCalledExactlyOnceWith([{ kind: MapPinKind.Star, name: "", ...centre }]);
    expect(document.querySelector(".panel")).toBeNull();
  });

  test("a pin offered while only domains are shown is drawn without the placed ones", async () => {
    expect.hasAssertions();

    const centre = { x: Math.round(waypoint.position.x), z: Math.round(waypoint.position.z) };
    const mapPins = [{ kind: MapPinKind.Star, name: "", x: centre.x + 1, z: centre.z }];
    await render(MapOverlay, { props: { ...props, landmarks: [], mapPins, startCentre: centre } });
    await press(document.querySelector(".domains-only"));
    const hiddenMarkCount = getElements(".mark").length;
    await pressMapCentre();

    expect(hiddenMarkCount).toBe(0);
    expect(getElements(".mark")).toHaveLength(1);
  });

  test("confirming a hidden pin at the same metre preserves its name and icon", async () => {
    expect.hasAssertions();

    const onUpdateMapPins = vi.fn<(mapPins: readonly MapPin[]) => void>();
    const pin = {
      kind: MapPinKind.Quest,
      name: "Camp",
      x: Math.round(waypoint.position.x),
      z: Math.round(waypoint.position.z),
    };
    await render(MapOverlay, {
      props: { ...props, landmarks: [], mapPins: [pin], "onUpdate:mapPins": onUpdateMapPins, startCentre: pin },
    });
    await press(document.querySelector(".domains-only"));
    await pressMapCentre();
    await press([...document.querySelectorAll(".panel button")].at(-1));

    expect(onUpdateMapPins).toHaveBeenCalledExactlyOnceWith([pin]);
  });

  test("a press past the furthest place the save holds a pin offers none", async () => {
    expect.hasAssertions();

    await render(MapOverlay, {
      props: { ...props, landmarks: [], startCentre: { x: MAX_MAP_PIN_COORDINATE + 1, z: 0 } },
    });
    await pressMapCentre();

    expect(document.querySelector(".panel")).toBeNull();
  });

  test("landmarks that stand together are each offered", async () => {
    expect.hasAssertions();

    const neighbour: JumpLandmark = { ...domain, position: waypoint.position };
    const { rerender } = await renderAt(waypoint, [neighbour, waypoint]);
    await press(document.querySelector(".mark"));

    expect(document.querySelectorAll(".panel .body > *")).toHaveLength(2);
    expect(getPanelText()).toContain(ENGLISH_GAME_TEXT[GameTextKey.TeleportWaypoint]);
    expect(getPanelText()).toContain(
      ENGLISH_GAME_TEXT[domain.kind === LandmarkKind.DomainEntrance ? domain.titleTextKey : GameTextKey.Map],
    );

    await rerender({ landmarks: [], lockedLandmarks: [{ ...waypoint }] });

    expect(getPanelText()).toContain(ENGLISH_GAME_TEXT[GameTextKey.TeleportWaypoint]);
    expect(document.querySelector(".teleport")).toBeNull();
  });

  test("a player out of view is pointed to from the edge", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props });
    await waitForFrame();
    await waitForFrame();
    const heldArrows = getElements(".held").length;
    await press(document.querySelector(".held"));

    expect(heldArrows).toBe(1);
    expect(getElements(".held")).toHaveLength(0);
    expect(getElements(".pointer")).toHaveLength(1);
  });

  test("movement within the click threshold leaves the view still", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props });
    const map = document.querySelector(".map");
    assert.exists(map);
    const drawing = map.querySelector(":scope > g");
    assert.exists(drawing);
    const before = drawing.getAttribute("transform");
    map.dispatchEvent(new PointerEvent("pointerdown"));
    map.dispatchEvent(new PointerEvent("pointermove", { clientX: MAP_DRAG_THRESHOLD_PIXELS }));
    map.dispatchEvent(new PointerEvent("pointerup"));
    await nextTick();

    expect(drawing.getAttribute("transform")).toBe(before);
  });

  test("only the pointer that started the drag can move or end it", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props });
    const map = document.querySelector(".map");
    assert.exists(map);
    const capture = vi.spyOn(map, "setPointerCapture").mockImplementation(() => {});
    const drawing = map.querySelector(":scope > g");
    assert.exists(drawing);
    const before = drawing.getAttribute("transform");
    const move = (pointerId: number) => {
      map.dispatchEvent(new PointerEvent("pointermove", { clientX: 50, pointerId }));
    };
    map.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 1 }));
    map.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 2 }));
    move(2);
    map.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 2 }));
    await nextTick();

    expect(drawing.getAttribute("transform")).toBe(before);

    move(1);
    await nextTick();

    expect(capture).toHaveBeenCalledExactlyOnceWith(1);
    expect(drawing.getAttribute("transform")).not.toBe(before);

    map.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1 }));
    map.dispatchEvent(new PointerEvent("lostpointercapture", { pointerId: 1 }));
    await pressMapCentre();

    expect(getPanelText()).toBeUndefined();
  });

  test("losing capture ends a pan and leaves the next press available", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props });
    const map = document.querySelector(".map");
    assert.exists(map);
    vi.spyOn(map, "setPointerCapture").mockImplementation(() => {});
    const drawing = map.querySelector(":scope > g");
    assert.exists(drawing);
    map.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 1 }));
    map.dispatchEvent(new PointerEvent("pointermove", { clientX: 50, pointerId: 1 }));
    map.dispatchEvent(new PointerEvent("lostpointercapture", { pointerId: 1 }));
    await nextTick();
    const stopped = drawing.getAttribute("transform");
    map.dispatchEvent(new PointerEvent("pointermove", { clientX: 100, pointerId: 1 }));
    await nextTick();

    expect(drawing.getAttribute("transform")).toBe(stopped);

    await pressMapCentre();

    expect(getPanelText()).toBeDefined();
  });

  test("the zoom slider follows only its first pointer until capture ends", async () => {
    expect.hasAssertions();

    const onUpdateMetres = vi.fn<(metres: number) => void>();
    await render(MapOverlay, { props: { ...props, "onUpdate:metres": onUpdateMetres } });
    const slider = document.querySelector(".zoom");
    assert.exists(slider);
    vi.spyOn(slider, "setPointerCapture").mockImplementation(() => {});
    const { bottom, top } = slider.getBoundingClientRect();
    slider.dispatchEvent(new PointerEvent("pointerdown", { clientY: top, pointerId: 1 }));
    slider.dispatchEvent(new PointerEvent("pointerdown", { clientY: bottom, pointerId: 2 }));
    slider.dispatchEvent(new PointerEvent("pointermove", { clientY: bottom, pointerId: 2 }));
    slider.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 2 }));

    expect(onUpdateMetres).toHaveBeenCalledExactlyOnceWith(MAP_VIEW_METRES_MIN);

    slider.dispatchEvent(new PointerEvent("pointermove", { clientY: bottom, pointerId: 1 }));
    slider.dispatchEvent(new PointerEvent("lostpointercapture", { pointerId: 1 }));
    slider.dispatchEvent(new PointerEvent("pointermove", { clientY: top, pointerId: 1 }));

    expect(onUpdateMetres).toHaveBeenCalledTimes(2);
    expect(onUpdateMetres).toHaveBeenLastCalledWith(MAP_VIEW_METRES_MAX);
  });

  test("a drag never leaves the land behind", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props });
    const map = document.querySelector<SVGSVGElement>(".map");
    assert.exists(map);
    // The pointer is a made one, which the browser holds no capture for
    vi.spyOn(map, "setPointerCapture").mockImplementation(() => {});
    const dragBy = (clientX: number) => {
      map.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      map.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX }));
      map.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX }));
    };
    const zs = props.catalogue.regions.flatMap(({ areas }) =>
      areas.flatMap(({ outline }) => outline.map(({ z }) => z)),
    );
    dragBy(-1_000_000);
    await nextTick();

    // The map's right is the catalogue's rising z, so a drag to the left ends at its highest
    expect(document.querySelector(".map > g")?.getAttribute("transform")).toBe(
      `matrix(0 -1 1 0 ${-Math.max(...zs)} ${props.startCentre.x})`,
    );
  });

  test("a pin is offered at the view's centre and opened again from the list", async () => {
    expect.hasAssertions();

    const mapPin = { kind: MapPinKind.Star, name: " ", ...waypoint.position };
    await render(MapOverlay, { props: { ...props, landmarks: [], mapPins: [mapPin] } });
    const [placedRow, addRow] = document.querySelectorAll(".pins button");
    await press(placedRow);
    const placedName = document.querySelector<HTMLInputElement>(".panel .name")?.value;
    await press(addRow);

    expect(placedName).toBe(mapPin.name);
    // The row that adds a pin says so, since a placed pin with no name reads as the word Pin alone
    expect(addRow?.textContent).toContain(ENGLISH_GAME_TEXT[GameTextKey.New]);
    expect(getElements(".mark")).toHaveLength(2);
  });

  test("focus moves into a panel and back to what opened it", async () => {
    expect.hasAssertions();

    await render(MapOverlay, { props });
    const regionTag = document.querySelector<HTMLElement>(".region-tag");
    regionTag?.focus();
    await press(regionTag);
    const isInPanel = document.querySelector(".panel")?.contains(document.activeElement);
    await press(document.querySelector(".panel .close"));

    expect(isInPanel).toBe(true);
    expect(document.activeElement).toBe(regionTag);
  });

  test("focus stays on the map once the pin opened from the list is removed", async () => {
    expect.hasAssertions();

    const mapPin = { kind: MapPinKind.Star, name: " ", ...waypoint.position };
    await render(MapOverlay, { props: { ...props, landmarks: [], mapPins: [mapPin] } });
    const placedRow = document.querySelector<HTMLElement>(".pins button");
    placedRow?.focus();
    await press(placedRow);
    const deleteButton = document.querySelector<HTMLElement>(".panel .action");
    deleteButton?.focus();
    await press(deleteButton);

    expect(document.querySelector(".panel")).toBeNull();
    expect(document.activeElement).toBe(document.querySelector(".map-overlay > .close"));
  });
});
