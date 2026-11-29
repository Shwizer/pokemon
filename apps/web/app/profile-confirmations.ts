import type { Profile } from "./data";

export const profileConfirmationSource = {
  version:"1.1", date:"2026-11-29", status:"USER_CONFIRMED",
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
  "source-25-26":{types:["Siêu","Đánh"]},
  "source-25-27":{types:["Siêu"]},
  "source-25-30":{types:["Siêu","Thép"]},
  "source-25-31":{types:["Lửa","Rồng"]},
  "source-25-38":{types:["Đất","Lửa"]},
  "source-25-41":{types:["Nước"]},
  "source-25-46":{types:["Nước","Băng"],name:"Quái vật biển cả"},
  "source-25-47":{types:["Rồng","Ác"]},
  "source-25-49":{types:["Ác","Bay"]},
  "source-25-56":{types:["Ác"]},
  "unown":{types:["Lửa","Hồn"],name:"Vua Tháp Pha Lê"},
};

// The experimental overlay is separate from the archived catalog and replay inputs.
export function applyLiveProfile(raw:Profile):Profile {
  const profile=applyProfileConfirmation(raw);
  if (profile.id==="source-25-73") {
    return {...profile,skills:profile.skills.map(skill=>skill.id!=="source-25-73-6"?skill:{...skill,
      name:"Double Hit III, Berserk III",description:"YV-PRO-01 thay Machamp III trong ô thường; giữ Berserk III."})};
  }
  if (profile.id==="source-25-08") {
    const source={document:"base",section:"25.8",line:1187,version:"1.9",status:"INFERRED"} as const;
    const giga=profile.skills.find(skill=>skill.id==="source-25-08-giga-impact");
    return {...profile,types:profile.types.length?profile.types:["Siêu"],
      skills:giga?profile.skills:[...profile.skills,{
        id:"source-25-08-giga-impact",name:"Giga Impact",category:"rage",metadata:"Thường, đơn, 250, CRIT",
        description:"Nộ dự kiến theo hồ sơ v1.9 §25.8.",type:"Thường",target:"Đơn thể",power:250,
        damageKind:"CRIT",cooldown:null,mentions:[],source,
      }]};
  }
  return profile;
}

export function applyProfileConfirmation(profile:Profile):Profile {
  const confirmation=confirmations[profile.id];
  if (!confirmation||profile.confirmation?.version===profileConfirmationSource.version) return profile;
  const name=confirmation.name??profile.name;
  const aliases=profile.id==="unown" ? [...new Set([profile.name,...profile.aliases])].filter(alias=>alias!=="Entei"&&alias!==name) : name===profile.name ? profile.aliases : [...new Set([profile.name,...profile.aliases])];
  return {...profile,name,aliases,types:[...confirmation.types],
    confirmation:{...profileConfirmationSource,previousName:profile.confirmation?.previousName??profile.name,previousTypes:profile.confirmation?.previousTypes??profile.types}};
}
