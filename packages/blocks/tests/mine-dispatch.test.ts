import { describe, expect, it } from "vitest";
import { getDistanceKm } from "@splitscale/ferrite-map";
import { BLAST, CRUSHER, SHOVELS, TRUCKS } from "@/lib/constants/mine-dispatch";
import { findShovel, getPerformance, getTruckPositions, isInBlastZone } from "@/lib/helpers/mine-dispatch";

const MAX_SPEED_KMH = 45;
const at = (minute: number, stoodOff: boolean) => getTruckPositions({ trucks: TRUCKS, minute, stoodOff });

describe("mine dispatch", () => {
  it("adds tonnes when a truck moves from the queued shovel to the starved one", () => {
    const total = (first: number, second: number) =>
      getPerformance({ shovel: findShovel("SH-01"), trucks: first }).tonnesPerHour + getPerformance({ shovel: findShovel("SH-02"), trucks: second }).tonnesPerHour;
    expect(total(7, 4)).toBeGreaterThan(total(8, 3));
    expect(total(6, 5)).toBeGreaterThan(total(7, 4));
  });

  it("queues only when the match factor is over one", () => {
    [1, 4, 5, 6, 9].forEach((trucks) => {
      const { matchFactor, queueMinutes } = getPerformance({ shovel: findShovel("SH-01"), trucks });
      expect(queueMinutes > 0).toBe(matchFactor > 1);
    });
  });

  it("never sends the crusher more than it can take", () => {
    const most = SHOVELS.reduce((total, shovel) => total + getPerformance({ shovel, trucks: TRUCKS.length }).tonnesPerHour, 0);
    expect(most).toBeLessThanOrEqual(CRUSHER.capacityTonnesPerHour);
  });

  it("keeps shovels outside the equipment radius", () => {
    SHOVELS.forEach(({ longitude, latitude }) => expect(getDistanceKm([longitude, latitude], BLAST.center)).toBeGreaterThan(BLAST.equipmentRadiusKm));
  });

  it("clears the blast zone only when trucks stand off", () => {
    expect(at(BLAST.fireMinute, false).some(isInBlastZone)).toBe(true);
    expect(at(BLAST.fireMinute, true).some(isInBlastZone)).toBe(false);
  });

  it("drives trucks along the road without jumps", () => {
    const stepMinutes = 0.1;
    for (let minute = 0; minute < 60; minute += stepMinutes) {
      const before = at(minute, true);
      at(minute + stepMinutes, true).forEach(({ longitude, latitude }, index) => {
        const from = before[index];
        if (!from) throw new Error("truck disappeared");
        const speed = (getDistanceKm([from.longitude, from.latitude], [longitude, latitude]) / stepMinutes) * 60;
        expect(speed).toBeLessThan(MAX_SPEED_KMH);
      });
    }
  });
});
