// Independent reference calculation: PvP v2.0 §10 G9/G10 and the Phase 2 reference profile.
// Inputs are resolved component declarations and the live state immediately before impact.
const strong = {
  Lửa:"Cỏ Băng Sâu Thép", Nước:"Lửa Đất Đá", Điện:"Nước Bay", Cỏ:"Nước Đất Đá",
  Băng:"Cỏ Đất Bay Rồng", Đánh:"Thường Băng Đá Ác Thép", Độc:"Cỏ Yêu",
  Đất:"Lửa Điện Độc Đá Thép", Bay:"Cỏ Đánh Sâu", Siêu:"Đánh Độc",
  Sâu:"Cỏ Siêu Ác", Đá:"Lửa Băng Bay Sâu", Hồn:"Siêu Hồn", Rồng:"Rồng",
  Ác:"Siêu Hồn", Thép:"Băng Đá Yêu", Yêu:"Đánh Rồng Ác",
};
const resisted = {
  Thường:"Đá Thép", Lửa:"Lửa Nước Đá Rồng", Nước:"Nước Cỏ Rồng", Điện:"Điện Cỏ Rồng",
  Cỏ:"Lửa Cỏ Độc Bay Sâu Rồng Thép", Băng:"Lửa Nước Băng Thép",
  Đánh:"Độc Bay Siêu Sâu Yêu", Độc:"Độc Đất Đá Hồn", Đất:"Cỏ Sâu", Bay:"Điện Đá Thép",
  Siêu:"Siêu Thép", Sâu:"Lửa Đánh Độc Bay Hồn Thép Yêu", Đá:"Đánh Đất Thép",
  Hồn:"Ác", Rồng:"Thép", Ác:"Đánh Ác Yêu", Thép:"Lửa Nước Điện Thép", Yêu:"Lửa Độc Thép",
};
const immune = {Thường:"Hồn", Điện:"Đất", Đánh:"Hồn", Độc:"Thép", Đất:"Bay", Siêu:"Ác", Hồn:"Thường", Rồng:"Yêu"};
const matches = (map,element,type) => (map[element]?.split(" ")??[]).includes(type);
const canonical = type => type==="Nham"?"Đá":type;
const norm = (unit,stat) => unit.current[stat]/(unit.scale[stat]??1);
const sum = (unit,stat) => unit.modifiers.filter(row=>row.stat===stat).reduce((value,row)=>value+row.amount,0);
const product = (unit,stat) => unit.modifiers.filter(row=>row.stat===stat).reduce((value,row)=>value*Math.max(0,1+row.amount),1);
const inRange = value => Math.min(1,Math.max(0,value));

function pairedRoll(seed,context) {
  let hash=0x811c9dc5^seed;
  const key=JSON.stringify(context);
  for (const letter of key.split("")) hash=Math.imul(hash^letter.charCodeAt(0),0x01000193);
  const state=(hash+0x6d2b79f5)>>>0;
  let word=Math.imul(state^(state>>>15),state|1);
  word^=word+Math.imul(word^(word>>>7),word|61);
  return ((word^(word>>>14))>>>0)/4294967296;
}

function typeRatio(element,defense) {
  if (defense.length===0) return 1;
  if (element==="∞") return defense.includes("∞")?1:2;
  if (defense.includes("∞")) return 1;
  return defense.map(canonical).reduce((value,type)=>{
    if (matches(immune,element,type)) return 0;
    if (matches(strong,element,type)) return 2*value;
    if (matches(resisted,element,type)) return value/2;
    return value;
  },1);
}

export function normalDamageSpec({a,t,skill,part,seed,phase,position,resonanceSources,linkedCrit,multiplier,ice}) {
  const f0=150,r=.25,k=r*.8*(200+f0)/f0;
  const {element,formula}=part;
  const attack = formula==="koraidon" ? norm(a,"dam")+.5*norm(a,"def")
    : formula==="zamazenta" ? norm(a,"dam")+.25*(norm(a,"def")+norm(a,"arm"))
    : formula==="mesprit" ? .5*(norm(t,"dam")+norm(t,"crit"))
    : norm(a,formula==="dam"?"dam":part.attack);
  const currentDefense=norm(t,part.attack==="dam"?"def":"arm");
  const defense=part.pierce?0:currentDefense;
  const defenseFactor=f0/(f0+defense);
  const effectivePower=part.power*Math.max(0,1+sum(a,"power"));
  const raw=k*effectivePower*attack/100;
  const targetTypes=t.states.has("dragon-type")?["Rồng"]:t.types;
  const attackerTypes=a.states.has("dragon-type")?["Rồng"]:a.types;
  const levitating=element==="Đất"&&t.states.has("levitate")&&!skill.bypassLevitate;
  let matchup=levitating?0:part.fixedType??(targetTypes.includes(part.neutralIf)?1:typeRatio(element,targetTypes));
  if (targetTypes.includes(part.minimumIf)) matchup=Math.max(1,matchup);
  if (matchup>1&&part.fixedType===undefined&&t.states.has("snow")) matchup=1;
  const typeOffense=product(a,"typeDamage")*(1+sum(a,"typeBonus"))*(part.weaknessBonus??1);
  const typeDefense=product(t,"typeReduction");
  const type=matchup>1?1+(matchup-1)*typeDefense*typeOffense:matchup;
  const stab=element!=="∞"&&attackerTypes.map(canonical).includes(element)?1.5:1;
  const adaptability=stab>1&&a.traits.includes("adaptability")?1.2:1;
  const resonant=t.resonant?1:1+resonanceSources/2;
  const resonancePenalty=!t.resonant&&resonanceSources===1?.5:1;
  const rate=.1+(skill.critChance??0)+linkedCrit+sum(a,"critChance");
  const resist=sum(t,"critResist")*resonancePenalty;
  const chance=inRange(rate-resist);
  const critical=pairedRoll(seed,["critical",a.key,a.turn,skill.id,t.key,phase,position])<chance
    ?(skill.crit??2.5)*product(a,"critFactor"):1;
  const offenseBuffs=product(a,"damage")*(a.traits.includes("berserk")&&a.hp<a.current.hp/2?1.4:1);
  const vulnerability=t.states.has("vulnerability")?1.5:1;
  const mitigation=product(t,"reduction");
  const elementalMitigation=product(t,"element:"+element);
  const strongest=a.traits.includes("ice-field-origin")&&element==="Rồng"?1.5:1;
  const typeBonus=targetTypes.includes(part.bonusType)?2:1;
  const result=Math.max(0,raw*defenseFactor*type*stab*adaptability*resonant*critical*multiplier*ice*
    offenseBuffs*vulnerability*mitigation*elementalMitigation*strongest*typeBonus);
  return {result,f0,k,attack,currentDefense,defense,defenseFactor,effectivePower,raw,matchup,typeOffense,typeDefense,
    type,stab,adaptability,resonant,resonancePenalty,rate,resist,chance,critical,offenseBuffs,vulnerability,
    mitigation,elementalMitigation,strongest,typeBonus};
}
