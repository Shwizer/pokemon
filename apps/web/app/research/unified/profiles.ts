import { mechanicProfiles } from "./research-model.ts";
import type { Config } from "./config";
export { mechanicProfiles } from "./research-model.ts";

export type ProfileId = keyof typeof mechanicProfiles;
export const referenceProfile:ProfileId = "reference-v40";
export const historicalProfile:ProfileId = "legacy-v36";
export const releaseProfiles=["reference-v41","release-g10","release-timing","release-inheritance"] as const satisfies readonly ProfileId[];
export type ReleaseProfile=typeof releaseProfiles[number];
const releaseSet:ReadonlySet<ProfileId>=new Set(releaseProfiles);
export const isReleaseProfile=(id:ProfileId):id is ReleaseProfile=>releaseSet.has(id);
export const experimentalProfiles:ProfileId[]=(Object.keys(mechanicProfiles) as ProfileId[])
  .filter(id=>id!==historicalProfile&&!isReleaseProfile(id));
export const EXPERIMENTAL_VERSION="4.0.0-experimental";
export const RESEARCH_RELEASE="4.1.0";
export function profileId(value:unknown):ProfileId {
  if (typeof value!=="string"||!Object.hasOwn(mechanicProfiles,value)) throw new Error("Hồ sơ cơ chế không hợp lệ.");
  return value as ProfileId;
}
export function profileConfig(id:ProfileId):Partial<Config> {
  return id===historicalProfile?{}:{randomMode:"paired",resonantPenalty:"single",...mechanicProfiles[id].config};
}
