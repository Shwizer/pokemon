import type { Catalog } from "../../../apps/web/app/data";
import { profileConfirmationSource } from "../../../apps/web/app/profile-confirmations.ts";

export type CatalogRoster = Pick<Catalog,"version"|"sha256"|"documents"|"profiles"|"teams">;

export const catalogLeagueSettings = {
  version:"catalog-league-1.0", seed:1000, seedsPerPair:12, scale:.6, strategy:"balanced",
} as const;

export function catalogRosterKey(catalog:CatalogRoster) {
  const ids=catalog.profiles.filter(profile=>!profile.archiveOnly).map(profile=>profile.id).sort();
  return [
    catalog.version,catalog.sha256,catalog.documents.breakthrough.sha256,catalog.documents.mechanics.sha256,
    profileConfirmationSource.version,...ids,
  ].join("/");
}
