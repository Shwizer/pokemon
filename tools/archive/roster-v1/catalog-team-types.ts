import type { Profile } from "../../../apps/web/app/data";
import { normalizeElement } from "../../../apps/web/app/research/type-chart.ts";

// Body types for identifiable species/forms under v1.9 §14.1 and PvP G9.
// Verified against the PokéAPI data snapshot cited in CATALOG_TEAM_PLAN.md.
// Unverified custom forms are intentionally absent. These references are planner-only.
const speciesTypes:Record<string, readonly [string, ...string[]]>= {
  "source-25-01": ["armarouge", "Lửa", "Siêu"],
  "source-25-02": ["blacephalon", "Lửa", "Hồn"],
  "source-25-03": ["buzzwole", "Sâu", "Đánh"],
  "source-25-04": ["celebi", "Siêu", "Cỏ"],
  "source-25-05": ["ceruledge", "Lửa", "Hồn"],
  "source-25-06": ["corviknight", "Bay", "Thép"],
  "source-25-08": ["deoxys-normal", "Siêu"],
  "source-25-10": ["diancie", "Đá", "Yêu"],
  "source-25-11": ["entei", "Lửa"],
  "source-25-12": ["giratina-altered", "Hồn", "Rồng"],
  "source-25-13": ["guzzlord", "Ác", "Rồng"],
  "source-25-14": ["heatran", "Lửa", "Thép"],
  "source-25-19": ["lugia", "Siêu", "Bay"],
  "source-25-21": ["magearna", "Thép", "Yêu"],
  "source-25-23": ["melmetal", "Thép"],
  "source-25-24": ["mesprit", "Siêu"],
  "source-25-26": ["mewtwo-mega-x", "Siêu", "Đánh"],
  "source-25-27": ["mewtwo-mega-y", "Siêu"],
  "source-25-28": ["nihilego", "Đá", "Độc"],
  "source-25-29": ["aerodactyl", "Đá", "Bay"],
  "source-25-30": ["mewtwo", "Siêu"],
  "source-25-31": ["charizard-mega-x", "Lửa", "Rồng"],
  "source-25-32": ["cresselia", "Siêu"],
  "source-25-36": ["genesect", "Sâu", "Thép"],
  "source-25-37": ["greninja", "Nước", "Ác"],
  "source-25-38": ["groudon", "Đất"],
  "source-25-40": ["keldeo-ordinary", "Nước", "Đánh"],
  "source-25-41": ["kyogre", "Nước"],
  "source-25-42": ["latias", "Rồng", "Siêu"],
  "source-25-43": ["latios", "Rồng", "Siêu"],
  "source-25-44": ["lunala", "Siêu", "Hồn"],
  // PvP v2.0 §12 identifies Ocean Devil with Kyogre. Both standard and Primal Kyogre are Water.
  "source-25-46": ["kyogre", "Nước"],
  "source-25-47": ["dialga", "Thép", "Rồng"],
  "source-25-48": ["reshiram", "Rồng", "Lửa"],
  "source-25-49": ["lugia", "Siêu", "Bay"],
  "source-25-50": ["solgaleo", "Siêu", "Thép"],
  "source-25-51": ["tapu-fini", "Nước", "Yêu"],
  "source-25-53": ["volcanion", "Lửa", "Nước"],
  "source-25-55": ["zekrom", "Rồng", "Điện"],
  "source-25-56": ["zoroark", "Ác"],
  "source-25-59": ["pikachu", "Điện"],
  "source-25-63": ["regigigas", "Thường"],
  "source-25-65": ["stakataka", "Đá", "Thép"],
  "source-25-66": ["tapu-koko", "Điện", "Yêu"],
  "source-25-67": ["tapu-lele", "Siêu", "Yêu"],
  "source-25-69": ["thundurus-incarnate", "Điện", "Bay"],
  "source-25-70": ["victini", "Siêu", "Lửa"],
  "source-25-72": ["xurkitree", "Điện"],
};

export type PlannerTyping =
  | {types:string[];basis:"catalog"|"unknown"}
  | {types:string[];basis:"species";reference:string};

export function plannerTyping(profile:Profile):PlannerTyping {
  if (profile.types.length) return {types:[...new Set(profile.types.map(normalizeElement))],basis:"catalog"};
  const species=speciesTypes[profile.id];
  if (!species) return {types:[],basis:"unknown"};
  const [slug,...types]=species;
  return {types,basis:"species",reference:`https://pokeapi.co/api/v2/pokemon/${slug}/`};
}
