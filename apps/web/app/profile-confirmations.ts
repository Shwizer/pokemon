import type { Profile } from "./data";

export const profileConfirmationSource = {
  version:"1.0", date:"2026-11-29", status:"USER_CONFIRMED",
} as const;

// User-confirmed body types and display names, keyed by the original profile.
// Apply to the live catalog so archived snapshots and source citations keep their original bytes.
const confirmations:Record<string,{types:readonly string[];name?:string}> = {
  "source-25-16":{types:["Siêu","Ác"]},
  "source-25-17":{types:["Thép","Yêu"]},
  "source-25-20":{types:["Nham","Độc"]},
  "source-25-25":{types:["Nước","Thép"]},
  "source-25-33":{types:["Băng","Nham"]},
  "source-25-34":{types:["Ác","Lửa"]},
  "source-25-35":{types:["Đất","Lửa"],name:"Quái vật lòng đất"},
  "source-25-45":{types:["Ác","Độc"],name:"Bậc thầy ảo ảnh"},
  "source-25-60":{types:["Đánh","Nước"]},
  "source-25-71":{types:["Thép","Lửa"]},
};

export function applyProfileConfirmation(profile:Profile):Profile {
  const confirmation=confirmations[profile.id];
  if (!confirmation||profile.confirmation?.version===profileConfirmationSource.version) return profile;
  const name=confirmation.name??profile.name;
  const aliases=name===profile.name ? profile.aliases : [...new Set([profile.name,...profile.aliases])];
  return {...profile,name,aliases,types:[...confirmation.types],
    confirmation:{...profileConfirmationSource,previousName:profile.name,previousTypes:profile.types}};
}
