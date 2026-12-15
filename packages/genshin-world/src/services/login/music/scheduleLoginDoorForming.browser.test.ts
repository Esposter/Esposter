import {
  LOGIN_DOOR_CONTACT_BANDS,
  LOGIN_DOOR_FORMING_BANDS,
  LOGIN_DOOR_FORMING_LEAD_MS,
} from "#src/services/login/constants";
import { scheduleLoginDoorForming } from "#src/services/login/music/scheduleLoginDoorForming";
import { takeOne } from "@esposter/shared";
import { createNoiseBuffer } from "genshin-engine";
import { describe, expect, test } from "vitest";

const render = async (sampleRate: number, leftMs: number) => {
  const context = new OfflineAudioContext(1, 3 * sampleRate, sampleRate);
  const noise = createNoiseBuffer(context, LOGIN_DOOR_FORMING_BANDS);
  const contact = createNoiseBuffer(context, LOGIN_DOOR_CONTACT_BANDS);
  scheduleLoginDoorForming(context, context.destination, noise, contact, leftMs);
  return (await context.startRendering()).getChannelData(0);
};
const getLevel = (samples: Float32Array) =>
  10 * Math.log10(samples.reduce((power, sample) => power + sample ** 2, 0) / samples.length);

describe(scheduleLoginDoorForming, () => {
  test.each([44_100, 48_000])("the low layer is present from formation and fades out at %i Hz", async (rate) => {
    expect.hasAssertions();

    const samples = await render(rate, LOGIN_DOOR_FORMING_LEAD_MS);
    const onset = getLevel(samples.subarray(0, rate / 4));
    const hold = getLevel(samples.subarray(rate, 2.5 * rate));

    expect(onset).toBeGreaterThan(-36);
    expect(onset).toBeLessThan(hold);
    expect(hold).toBeGreaterThanOrEqual(-30);
    expect(hold).toBeLessThanOrEqual(-27);
    expect(samples.subarray(Math.ceil(2.9 * rate)).every((sample) => sample === 0)).toBe(true);
  });

  test("a late start fades in from silence and rejoins the same rumble by the rise", async () => {
    expect.hasAssertions();

    const rate = 48_000;
    const [full, late] = await Promise.all([render(rate, LOGIN_DOOR_FORMING_LEAD_MS), render(rate, 250)]);
    const fromRise = late.subarray(rate / 4, 2.5 * rate);
    const difference = fromRise.map((sample, index) => sample - takeOne(full, index + 0.75 * rate));

    expect(late[0]).toBe(0);
    expect(getLevel(difference)).toBeLessThan(-75);
  });
});
