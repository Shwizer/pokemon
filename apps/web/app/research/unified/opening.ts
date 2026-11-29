import type { Config } from "./config.ts";
import { buff, convert, Unit } from "./unit.ts";

export const teamIds={
  paldea:["miraidon","koraidon","archaludon"],
  zygarde:["zygarde","zygarde-flare","archaludon"],
  unova:["unova-kyurem","black-kyurem","white-kyurem"],
  galar:["zacian","zamazenta","eternatus"],
  arceus:["arceus","source-25-24","source-25-15"],
  necrozma:["mega-necrozma","necrozma-sun","necrozma-moon"],
} as const;
export const galarIds:readonly string[]=teamIds.galar;
export const necroIds:readonly string[]=teamIds.necrozma;
const elements=["Lửa","Đất","Đánh","∞"] as const;
const draconic=["Băng","Rồng","Yêu"] as const;
const combatStats={dam:.3,crit:.3,def:.3,arm:.3};
export function opening(team:Unit[],config:Config) {
  const find=(id:string)=>team.find(u=>u.id===id);
  const [mira,kora,arch]=teamIds.paldea.map(find);
  const [zyg,flare]=teamIds.zygarde.map(find);
  const [unova,black,white]=teamIds.unova.map(find);
  const [zac,zam,eter]=teamIds.galar.map(find);
  const [arceus,mesprit,hooh]=teamIds.arceus.map(find);
  const [mega,sun,moon]=teamIds.necrozma.map(find);
  const deoxys=config.phase2&&find("source-25-08");
  if (deoxys) {
    buff(deoxys,deoxys,{rule:"Base §25.8",key:"pressure",values:{crit:.03,def:.03,arm:.03,speed:.03}});
    buff(deoxys,deoxys,{rule:"Base §25.8",key:"moonblast-iii",values:{crit:.15}});
    buff(deoxys,deoxys,{rule:"Base §25.8",key:"wonder-room",values:{damage:.3,"element:Ác":-.35}});
    deoxys.stats.holyBody=true;
    for (const key of ["holy-body","levitate"]) {
      deoxys.statuses.set(key,{rule:"Base §25.8",source:deoxys.key,expires:Infinity,protected:true});
    }
  }
  if (arch) {
    buff(arch,arch,{rule:"P5",key:"firm",values:{hp:.1,def:.3,arm:.3,"element:Điện":-1}});
    for (const target of team.filter(u=>u.types.includes("Rồng"))) {
      if (target!==arch) buff(target,arch,{rule:"P5",key:"firm-ally",values:{hp:.2,crit:.4},scope:"dragon-allies"});
      buff(target,arch,{rule:"P5",key:"alloy",values:{damage:mira&&kora ? .6:.2},scope:"dragon-allies"});
    }
  }
  if (kora) {
    kora.reflect=.6;
    buff(kora,kora,{rule:"P6",key:"koraidon",values:{reduction:-.1}});
    for (const target of team) buff(target,kora,{rule:"P5",key:"dragon-armor",values:{typeReduction:-.5},duration:3,scope:"team"});
    for (const target of [mira,kora]) if (target) {
      buff(target,kora,{rule:"P5",key:"koraidon-royale",values:{reduction:-.2,typeReduction:-.2,critResist:.2},scope:"paldea-pair"});
      for (const element of ["Rồng","Băng","Yêu","∞"]) buff(target,kora,{rule:"P5",key:"perfunctory",values:{[`element:${element}`]:-.5},scope:"paldea-pair"});
    }
  }
  if (mira) buff(mira,mira,{rule:"P1",key:"miraidon-in-combat",values:{crit:.1}});
  if (mira&&config.paldeaRoyale) for (const target of [mira,kora]) {
    if (target) buff(target,mira,{rule:"P4",key:"royale",values:{dam:.3,crit:.3,speed:.3,critChance:.3},scope:"royale-pair",once:true});
  }
  if (zyg) {
    zyg.statuses.set("bind",{rule:"Z1",source:zyg.key,expires:Infinity,protected:true});
    buff(zyg,zyg,{rule:"Z1",key:"aura",values:{dam:.3}});
    for (const el of draconic) buff(zyg,zyg,{rule:"Z1",key:"aura",values:{[`element:${el}`]:-.5}});

  }
  if (flare) {
    buff(flare,flare,{rule:"Z6",key:"flare",values:{hp:.5,crit:.1,def:.3,arm:.3}});
    flare.statuses.set("stat-immune",{rule:"Z1",source:flare.key,expires:Infinity,protected:true});
    for (const target of team) buff(target,flare,{rule:"Z1",key:"flare-aura",values:{typeReduction:-.2},scope:"team"});
  }
  if (zyg&&flare) {
    for (const target of [zyg,flare]) {
      target.statuses.set("bind",{rule:"Z1",source:zyg.key,expires:Infinity,protected:true});
      buff(target,zyg,{rule:"Z1",key:"pair-hp",values:{hp:.5},scope:"zygarde-forms"});
      if (target===flare) for (const el of draconic) buff(flare,zyg,{rule:"Z1",key:"aura",values:{[`element:${el}`]:-.5},scope:"inherited"});
    }
    buff(flare,zyg,{rule:"Z1",key:"inherited-aura",values:{crit:.3},scope:"flare-only"});
    for (const target of team) {
      buff(target,zyg,{rule:"Z2",key:"power-construct",values:{damage:.5,reduction:-.25},scope:"team",protected:true});
    }
  }
  for (const form of [black,white]) {
    if (!form) continue;
    buff(form,form,{rule:"U1",key:"natural",values:{def:.3,arm:.3,"element:Rồng":-.5,"element:Yêu":-.5,typeDamage:.12}});
    const immunity=form===black?"paralysis-immune":"freeze-immune";
    for (const target of team) target.statuses.set(immunity,{rule:"U1",source:form.key,expires:Infinity,protected:true});
    const partner=form===black?white:black;
    if (partner) {
      buff(form,form,{rule:"U1",key:"overclock",values:{dam:.8,crit:.8,speed:.8,reduction:-.8,critChance:config.overclockChanceMode==="points"?.8:.1*.8,critFactor:.8},duration:2,protected:true});
      buff(form,partner,{rule:"U1",key:"cross",values:{dam:.3,crit:.3,critChance:.3},scope:"partner"});
      form.gain(25,"U1:opening");
    }
    if (unova) {
      const attack=form===black?"dam":"crit";
      convert(unova,form,"U2","hp","hp",.6,"anchored");
      convert(unova,form,"U2",attack,attack,.6,"anchored");
      convert(unova,form,"U2","speed","speed",.25,"anchored");
    }
  }
  if (unova) {
    unova.gain(25,"U6:opening");
    buff(unova,unova,{rule:"U6",key:"strongest",values:{"element:Rồng":-.5}});
  }
  for (const target of team.filter(u=>galarIds.includes(u.id))) {
    if (target===zac||target===eter&&zac) buff(target,zac!,{rule:"GA8",key:"intrepid-base",values:{dam:.1},scope:"owner-or-eternatus"});
    if (target===zam||target===eter&&zam) buff(target,zam!,{rule:"GA8",key:"shield-base",values:{reduction:-.1},scope:"owner-or-eternatus"});
    if (zac) buff(target,zac,{rule:"GA2",key:"fairy-king",values:{dam:.3,speed:.3,critChance:.3},scope:"galar-trio"});
    if (zam) {
      buff(target,zam,{rule:"GA3",key:"fighting-king",values:{reduction:-.2,typeReduction:-.2,critResist:.2},scope:"galar-trio"});
      for (const el of elements) buff(target,zam,{rule:"GA5",key:"energy-charge",values:{[`element:${el}`]:-.5},scope:"galar-trio"});
    }
  }
  if (zam) for (const target of team) {
    buff(target,zam,{rule:"GA3",key:"steadfast",values:{typeReduction:-.5},scope:"team",duration:3});
    if (target!==zam) buff(target,zam,{rule:"GA3",key:"friend-guard",values:{reduction:-.15},scope:"other-allies"});
    if (zac||target===zam) guardian(target,zam,Boolean(zac));
    if (eter&&(zac||target===eter)) guardian(target,eter,Boolean(zac));
  }
  if (zac) for (const target of zam?team:[zac]) {
    const amount=zam ? .5 : .1;
    buff(target,zac,{rule:"GA2",key:"smashing",values:{damage:amount,speed:config.openingSmashingSpeed?amount:0},
      scope:zam?"team":"self",duration:1,protected:true});
    if (eter&&zam&&config.copySmashing) buff(target,eter,{rule:"GA2",key:"smashing-copy",values:{damage:.5,speed:.5},
      scope:"team",duration:1,protected:true,status:"assumption"});
  }
  if (zam) zam.reflect=.6;
  if (eter) {
    buff(eter,eter,{rule:"GA8",key:"eternamax",values:{dam:.3,crit:.3,typeDamage:.3}});
    buff(eter,eter,{rule:"GA8",key:"mystery",values:{dam:.2,crit:.2,speed:.1}});
    if (zam) eter.reflect=.6;
  }
  if (mira) convert(mira,mira,"P1","crit","dam",.36,config.conversion);
  if (kora) convert(kora,kora,"P1","hp","crit",.5,config.conversion);
  if (zac) convert(zac,zac,"GA2","dam","crit",.36,config.conversion);
  if (zam) convert(zam,zam,"GA7","hp","crit",.25,config.conversion);
  if (eter&&zac) convert(eter,eter,"GA2","dam","crit",.36,config.conversion);
  if (eter&&zam) convert(eter,eter,"GA7","hp","crit",.25,config.conversion);
  if (mira) for (const target of kora?team:[mira]) {
    const amount=kora ? .5 : .1;
    buff(target,mira,{rule:"P5",key:"power-charging",values:{speed:amount,damage:amount},duration:1,scope:kora?"team":"self",protected:true});
  }
  if (kora) for (const target of mira?team:[kora]) {
    const amount=mira ? .7 : .14;
    buff(target,kora,{rule:"P5",key:"heavy-guard",values:{reduction:-amount,critResist:amount},duration:1,scope:mira?"team":"self",protected:true});
  }
  if (arceus) {
    buff(arceus,arceus,{rule:"AR1",key:"creation",values:combatStats,protected:true});
    buff(arceus,arceus,{rule:"AR1",key:"primordial",values:{dam:.5,crit:.5,speed:.4},protected:true});
    for (const target of team) buff(target,arceus,{rule:"AR1",key:"creator",values:{reduction:-.1},scope:"team"});
    arceus.immortal=1;
    arceus.statuses.set("stat-immune",{rule:"AR2",source:arceus.key,expires:Infinity,protected:true});
    arceus.protect(2,3,true);
  }
  if (mesprit) {
    buff(mesprit,mesprit,{rule:"AR8",key:"mystic",values:{hp:1,def:.2,arm:.2,reduction:-.1},protected:true});
    for (const target of team.filter(u=>u!==mesprit)) buff(target,mesprit,{rule:"AR8",key:"friend-guard",values:{reduction:-.15},scope:"allies"});
    mesprit.statuses.set("stat-immune",{rule:"AR8",source:mesprit.key,expires:Infinity,protected:true});
    mesprit.gain(100,"Mesprit:Hộ Thần Bí Ẩn");
    mesprit.revive=.5;
  }
  if (hooh) {
    hooh.statuses.set("stat-immune",{rule:"G7",source:hooh.key,expires:Infinity,protected:true});
    hooh.statuses.set("immortal-window",{rule:"Afterglow",source:hooh.key,expires:2,protected:true});
  }
  if (mega) buff(mega,mega,{rule:"N10",key:"neuroforce-native",values:{dam:.05,crit:.05,typeDamage:.3}});
  for (const target of [mega,sun,moon]) if (target) {
    for (const source of [sun,moon]) if (source) {
      buff(target,source,{rule:"N2",key:"prism",values:{dam:.2,crit:.2,speed:.1,reduction:-.15,typeReduction:-.25},
        scope:"necrozma-forms",protected:true});
    }
    if (sun) {
      target.statuses.set("mirror",{rule:"N11",source:sun.key,expires:Infinity,protected:true});
      const defense=config.phase2?{tenacity:.5}:{critResist:.5};
      buff(target,sun,{rule:"N11",key:"mirror",values:defense,protected:true,scope:"necrozma-forms"});
    }
    if (target===sun) buff(target,sun,{rule:"N2",key:"prism-self",values:{dam:.05}});
    if (target===moon) buff(target,moon,{rule:"N2",key:"prism-self",values:{crit:.05}});
  }
  for (const unit of team) unit.stats.immuneDecrease=unit.has("bind")||unit.has("stat-immune");
  if (arch) {
    arch.protect(.15,Infinity);
    for (const target of team) target.statuses.set("paralysis-immune",{rule:"P5",source:arch.key,expires:Infinity,protected:true});
  }
  for (const unit of team) unit.hp=unit.maxHp;
}

export function guardian(target:Unit,source:Unit,paired:boolean) {
  const amount=paired ? .7 : .14;
  buff(target,source,{rule:"GA1",key:"guardian-press",values:{reduction:-amount,critResist:amount},
    scope:paired?"galar-trio":"self",duration:1,protected:true});
}
