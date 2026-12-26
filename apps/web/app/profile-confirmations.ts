import newForms from "../../../data/game/2026-12-26/new-forms.json" with { type: "json" };
import type { Profile, Ref, Skill, TeamPreset } from "./data";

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
  const profile=applyNewForm(applyProfileConfirmation(raw));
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

type FormSkill={id?:string;name?:string;category?:string;description?:string;damageKind?:string};
type NewForm={name:string;stage:string;stats:Profile["stats"];skills:Record<string,FormSkill>;added?:FormSkill[];unknown:string[]};
const forms=newForms.forms as Record<string,NewForm>;
export const newFormVersion=newForms.version;
export const newFormIds=Object.keys(forms);
const formRef={document:"update",section:"Ảnh trong game 26/12/2026",line:0,version:newForms.version,status:newForms.status} as const satisfies Ref;

/** Dạng Cộng hưởng mới thay hồ sơ cùng id (data/game/2026-12-26/new-forms.json). Hồ sơ cũ không hiện nữa nhưng còn nguyên trong catalog;
 * chỉ số cũ giữ ở `previousStats`. `form` là dấu để lõi game chạy cơ chế mới (research/game/new-forms.ts). */
export function applyNewForm(profile:Profile):Profile {
  const form=forms[profile.id];
  if (!form||profile.form) return profile;
  const bst=Object.values(form.stats).reduce<number>((sum,value)=>sum+(value??0),0);
  const skills=profile.skills.map(skill=>{
    const next=form.skills[skill.id];
    // Đặc tính đã đổi hẳn nội dung nên bỏ phần chú giải PvP của bản cũ; chiêu giữ chú giải vì phần gốc không đổi.
    return next?{...skill,...next,source:formRef,...(skill.category==="ability"?{resolutions:undefined}:{})}:skill;
  });
  const added=(form.added??[]).map(skill=>({metadata:"",type:null,target:null,power:null,damageKind:null,cooldown:null,mentions:[],...skill,source:formRef}) as Skill);
  return {...profile,name:form.name,stage:form.stage,resonant:true,stats:form.stats,bst,skills:[...skills,...added],
    aliases:form.name===profile.name?profile.aliases:[...new Set([profile.name,...profile.aliases])],
    statsSource:formRef,stageSource:formRef,identity:newForms.status,form:newForms.version,
    previousStats:{values:profile.stats,bst:profile.bst??0,source:profile.statsSource},
    mechanicsRules:[{id:`new-form-${profile.id}`,source:formRef,
      description:`Dạng Cộng hưởng cập nhật ngày 26/12/2026 theo ảnh trong game, thay bản ${profile.stage} cũ.${form.unknown.length?" Thiếu trong ảnh: "+form.unknown.join(" "):""}`}]};
}
/** Tổng chỉ số và số dạng Cộng hưởng của đội mẫu theo hồ sơ đang dùng. */
export function applyLiveTeams(teams:TeamPreset[],profiles:readonly Profile[]):TeamPreset[] {
  const byId=new Map(profiles.map(p=>[p.id,p]));
  return teams.map(team=>{
    const members=team.ids.map(id=>byId.get(id));
    if (!members.some(p=>p?.form)) return team;
    return {...team,bst:members.reduce((sum,p)=>sum+(p?.bst??0),0),resonant:members.filter(p=>p?.resonant).length};
  });
}
