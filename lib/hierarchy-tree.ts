import { DISTRICTS } from "./hierarchy";
import type { BeatOffice, ForestRange } from "./types";

const TARGET_RANGES = 59;
const TARGET_BEATS = 283;

export const RANGES: ForestRange[] = [];
export const BEATS: BeatOffice[] = [];

const allSubs = DISTRICTS.flatMap((d) =>
  d.subdivisions.map((s) => ({
    districtId: d.id,
    districtName: d.name,
    subdivisionId: s.id,
    subdivisionName: s.name,
  })),
);

let rangeIndex = 0;
for (let i = 0; i < allSubs.length && rangeIndex < TARGET_RANGES; i++) {
  const remainingSubs = allSubs.length - i;
  const remainingRanges = TARGET_RANGES - rangeIndex;
  const count = Math.ceil(remainingRanges / remainingSubs);
  const sub = allSubs[i]!;
  for (let r = 0; r < count && rangeIndex < TARGET_RANGES; r++) {
    rangeIndex++;
    RANGES.push({
      id: `rng-${rangeIndex}`,
      name: `${sub.subdivisionName.replace(/ WLW| WLS/gi, "")} Range ${r + 1}`,
      districtId: sub.districtId,
      districtName: sub.districtName,
      subdivisionId: sub.subdivisionId,
      subdivisionName: sub.subdivisionName,
    });
  }
}

let beatIndex = 0;
for (let i = 0; i < RANGES.length && beatIndex < TARGET_BEATS; i++) {
  const range = RANGES[i]!;
  const remainingRanges = RANGES.length - i;
  const remainingBeats = TARGET_BEATS - beatIndex;
  const count = Math.ceil(remainingBeats / remainingRanges);
  for (let b = 0; b < count && beatIndex < TARGET_BEATS; b++) {
    beatIndex++;
    BEATS.push({
      id: `beat-${beatIndex}`,
      name: `${range.name.replace(" Range", "")} Beat ${b + 1}`,
      rangeId: range.id,
      rangeName: range.name,
      districtName: range.districtName,
      subdivisionName: range.subdivisionName,
    });
  }
}

export function rangesForDistrict(districtName: string) {
  return RANGES.filter((r) => r.districtName === districtName);
}

export function beatsForRange(rangeId: string) {
  return BEATS.filter((b) => b.rangeId === rangeId);
}

export function subdivisionsForDistrict(districtName: string) {
  return DISTRICTS.find((d) => d.name === districtName)?.subdivisions ?? [];
}