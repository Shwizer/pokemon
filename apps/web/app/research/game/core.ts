// Lõi trận port từ mã trận của game (lua/fight/{battle,pet,skill,effect}.lua và lua/common/condition.lua, gói 2024-09-14).
// Giữ đúng thứ tự gọi, thứ tự tiêu số ngẫu nhiên và các giá trị trung gian; chỉ số mảng của Lua (bắt đầu từ 1) giữ nguyên ở
// petAttr/fightAttr/statisticsList (phần tử 0 bỏ trống), còn danh sách (buff, mục tiêu, kỹ năng) dùng mảng JS bắt đầu từ 0.
// Chỗ game duyệt bảng băm bằng pairs() theo địa chỉ bộ nhớ, bản này duyệt theo thứ tự chèn (ghi trong giới hạn).
import { GameRng, luaSort } from "./rng.ts";
import { KitIndex, pv, type Cfg, type CompactKit, type GameKit } from "./kit.ts";

// ---- Hằng số (ConstDefine, EnumConfig, EnumConst của game) ----
const Max_AP = 100000, Radix_Id = 1000000, Radix_Option = 100000000;
const FA = { HP: 1, MP: 2, AP: 3, ShieldX: 4, Rage: 5, EnergyX: 6, HealImprove: 7, CritXDamageImprove: 8, BattleAidSkill: 9, HPRate: 10 } as const;
const PP = { LifeUpLimit: 1, PhyAttackX: 2, SpeAttackX: 3, PhyDefense: 4, SpeDefense: 5, Speed: 6, Hit: 7, Dodge: 8, CritX: 9, Tness: 10, Element: 11, PetAI: 12, BackupSkill: 13, PetFightPower: 14, WeaknessDamagePromote: 15, WeaknessDamageDemote: 16, ResistanceDamagePromote: 17, ResistanceDamageDemote: 18, PropertyTotal: 19 } as const;
const PetAttr_CurMP = 19, PetAttr_CurHP = 20, PetAttr_CurEnergyX = 21;
const OT = { Actor: 1, Pet: 2, Skill: 3, Effect: 5, Battle: 7, Buffer: 8, Trap: 9, Bullet: 10, FightAttr: 11, FightStatus: 12, HitRange: 13, PetAttr: 14, Immune: 15, DamageDerate: 16, DamageImprove: 17, BeAttackingXBUFF: 18, Protection: 19, DamageAbsorb: 20, DamageRefelect: 21, AdSkill: 22, StealProperty: 23, Nodie: 24, Special: 29, MaxCount: 30 } as const;
const AM = { BattleChange_Amend2: 32, Buff_Amend: 87, ElementTarget_Amend2: 18, Element_Amend: 40, FightAttr_Amend: 20, FightStatus_Amend: 2, HitRange_Amend: 33, Immune_Amend: 25, PetAttr_Amend1: 65, PetAttr_Amend2: 2, Range_Amend: 85 } as const;
const HS = { Miss: 0, Hit: 1, Critical: 2, PhyImmune: 16, Restraint: 32, Reinforce: 48, Reinforce2: 64, Immune: 256 } as const;
const ET = { Damage: 1, MultiDamage: 2, Heal: 3, DamageVampire: 4, Vampire: 5, Execute: 6, Sickle: 7, XHP: 8, SelfHarm: 9, SelfCrit: 10, Absorb: 11, Protection: 12, AbsorbRefelect: 13, DamageRefelect: 14, Vulnerability: 15, Transform: 16, ExchangeLife: 17, StatusChange: 18, HitStatusChange: 19, BeAttackingXBUFF: 20, DamageImprove: 21, HealEffectImprove: 22, PropertyChange: 23, Xbuff: 24, Xtrap: 25, Bullet: 26, Immune: 27, DamageDerate: 28, PlaySpeEffect: 29, Copy: 30, Rush: 31, AttackDamageAdd: 32, BeAttackDamageAdd: 33, Release: 34, Summon: 35, CopyProperty: 36, Nodie: 37, Bring: 38, StealProperty: 39, Chain: 40, PropertyConvert: 41, ChangeAttackProperty: 42, Detonate: 43, Fake: 44, AbnormalRefelect: 45, CritXDamageImprove: 46, AdSkill: 47, ChangePetElement: 48, BideAttack: 49, BattlefieldChange: 50, Seal: 51, ClearCD: 52, StatusProtection: 53, AttackRangeChange: 54, RestraintImprove: 55, SuperpositionDamage: 56, Rolling: 57, CopyXBUFF: 58, DamageAbsorb: 59, ChangeEndeavorValue: 60, XPrimarySkillDamageImprove: 61, XPrimarySkillDamageDerate: 62, directionalDetonate: 63, PropertyEntrust: 64, MaxEffectType: 65 } as const;
const P1 = { SelfElement: 63, ElementTotal: 62, NoOneProperty: 41, Sleep: 14 } as const;
const P2 = { PhyAttackX: 4, SpeAttackX: 5, CritX: 11, MoraleValue: 22 } as const;
const P7 = { AbsValue: 1, Percent: 2, Negative_Anomaly: 3, Stun: 4, IgnoreDefense: 34, AllXBUFF: 35, ConditionBUFF: 51, ExecuteXX: 50, RagePain: 49, HPXCount: 48, FullHPXX: 47, BackWater: 46 } as const;
const ST = { Stun: 1, Blind: 2, Shackle: 3, Silence: 4, Charm: 5, Freeze: 6, Poisoning: 7, DotBurn: 8, Immune: 9, Paralyze: 10, Confusion: 11, Sleep: 12, Timid: 13, XHP: 14, Sneer: 15, LifeXX: 16, StrengthenIncrease: 17, Nightmare: 18, Curse: 19, Mark: 20, ContinueAttack: 21, Sepses: 22, Bide: 23, NaturalGift: 24, LeechSeed: 25, LifeProtection: 26, MustX: 27, TargetAdd: 28, Alert: 29, Joint: 30 } as const;
const EL = { PoisonType: 5, GroundType: 6, Iron: 10, Thunder: 14, Ice: 16, ElementTotal: 22 } as const;
const BT = { AllXBUFF: 1, BuffBUFF: 2, DebuffBUFF: 3, ControlBUFF: 4, DamageBUFF: 5 } as const;
const CasterBy_ByCaster = 1;
const Mutex = { IDMutex: 2, ClassMutex: 3 } as const;
const DT = { SpeAtt: 1, PhyAtt: 2, Assist: 3 } as const;
const AD = { Long_Range: 1, Melee_Attack: 2 } as const;
const CT = { ConsumeMorale: 1, ConsumeRage: 2, ConsumeEnergyX: 3 } as const;
const SKT = { Active: 1, Passive: 2, Aura: 3, Fatality: 4, ConditionTrigger: 5 } as const;
const SET = { Damage: 1, Debuff: 5 } as const;
const REL = { PetSkill: 1, XPrimarySkill: 8 } as const;
const HR = { ComX: 1, AllX: 7, FullCourt: 6, Phantom: 5 } as const;
const HitType = { PhyAttHit: 1, SpeAttHit: 2, MustHit: 3, EffectHit: 4, Parameter7Hit: 6 } as const;
const RC1 = { EnemyXTarget: 12, AllyXTarget: 13, Self: 14, Element: 15 } as const;
const SRC = { AllXAnyDeath: 1, CurLife: 3, SelfBeAttack: 4, PerBeDebuffBUFF: 5, TargetDeath: 6, Enter: 7, PerRoundStarting: 8, PerBeMelee_AttackAttack: 9, Attack: 10, Melee_AttackAttack: 11, Long_RangeAttack: 12, SelfBeControlBUFF: 13, PerRestoreLife: 14, AllXReleaseSkill: 15, Weather: 16, XGround: 17, RoundCount: 18, AttackCritX: 19, DodgeSuccess: 20, ReleaseAssistSkill: 21, SelfBeAttackBUFF: 22, AssignbuffAbnormalDisappear: 23, AssignbuffNormalDisappear: 24, ReleaseXPrimarySkill: 25, SelfBeXPrimarySkillAttack: 26 } as const;
const TP1 = { EnemyXTarget: 1, AllyXTarget: 2, Self: 3, AllX: 4 } as const;
const TP2 = { RandomTarget: 1, HPMin: 2, HPMax: 3, AttackMax: 4, AttackMin: 5, Attacker: 6, AllX: 7, ExceptMeAllX: 8, AllIncludeBackup: 9, Death: 10, ExceptMeRandom: 12, CurTarget: 13, AssignBUFF: 14, AssignBUFFClass: 15, CloseToTheEnd: 17, AssignPetID: 18 } as const;
const TP3_NoExtendTarget = 2;
const CF = { AttackGetMorale: 200, BeAttackBasicGetMorale: 10, BeAttackBasicGetRage: 10, BeAttackPerHPGetMorale: 10, BeAttackPerHPGetRage: 5, XKillGetMorale: 300, CombatDamageFloatValue: 100, GeneralCombatMaxRoundCount: 200 } as const;
const EG = { ReleaseSkill: 1, Self: 3, EnemyXTarget: 1 } as const;
const SL = { Round: 1, ConsumeMorale: 2, DoDamage: 3, Heal: 4, Damage: 5 } as const;
const Weather_Normal = 1, Ground_Normal = 7;

export const changeIdHP = FA.HP + OT.FightAttr * Radix_Id;
const changeIdMP = FA.MP + OT.FightAttr * Radix_Id;
const changeIdEnergyX = FA.EnergyX + OT.FightAttr * Radix_Id;
const changeIdDamageAbsorb = 1 + OT.DamageAbsorb * Radix_Id;
const changeIdAbsorb = FA.HP + OT.DamageAbsorb * Radix_Id;

// Lua a % b (dấu theo b) và các tiện ích ObjId.
const lmod = (a: number, b: number) => a - Math.floor(a / b) * b;
export const compressId = (id: number, type: number, option?: number) => ((option !== undefined && option !== null ? 100 * option : 0) + type) * 100 + lmod(id, 100);
const calculateNumber = (id: number, type: number, option?: number) => (option !== undefined && option !== null ? Radix_Option * option : 0) + type * Radix_Id + lmod(id, Radix_Id);
const imerge = <T>(source: T[], target?: T[] | null) => { if (target) for (const x of target) source.push(x); return source; };
const push = <T>(list: T[], value: T | undefined | null) => { if (value !== undefined && value !== null) list.push(value); };

export class Result {
  targetId: number; changeId: number; changeValue: number; finalValue: number; hitStatus: number;
  constructor(targetId?: number, changeId?: number, changeValue?: number, finalValue?: number) {
    this.targetId = targetId ?? 0;
    this.changeId = changeId ?? 0;
    this.changeValue = changeValue ?? 0;
    this.finalValue = finalValue ?? this.changeValue;
    this.hitStatus = HS.Hit;
  }
}
type ResultList = Result[] & { targetList?: number[] };

// ---- Skill (skill.lua) ----
export class Skill {
  b: Battle; config: Cfg; id = 0; level: number; source?: Pet; lastActive = -1; option = 0; type = OT.Skill;
  statusSeal?: Effect; damage?: number;
  constructor(b: Battle, skillId: number, level?: number, caster?: Pet) {
    this.b = b; this.config = {} as Cfg; this.level = level || 1; this.source = caster;
    this.setId(skillId);
  }
  hitRate(target: Pet): number | undefined {
    if (!this.source) return 1;
    const hitRange = this.source.attackRange ?? this.config.HitRange;
    if (target.HitRange === HR.ComX) { /* luôn trúng tầm */ }
    else if (hitRange === target.HitRange) { /* cùng tầm */ }
    else if (hitRange === HR.AllX) { /* mọi tầm */ }
    else if (hitRange === HR.FullCourt) { if (target.HitRange === HR.Phantom) return 0; }
    else return 0;
    if (this.config.SkillHitType === HitType.PhyAttHit || this.config.SkillHitType === HitType.SpeAttHit) {
      if (!this.b.rng.randCompare(this.source.petAttr[PP.Hit] - target.petAttr[PP.Dodge] + pv(this.config, "ExtraHitRate", this.level))) return 0;
    }
    return undefined;
  }
  toNumber() { return OT.Skill * Radix_Id + this.option * Radix_Option; }
  cast() { return new Result(this.source ? this.source.toNumber() : 0, this.toNumber(), this.id); }
  canCast(isNotTrigger?: boolean) {
    const c = this.config, src = this.source!;
    if (this.lastActive + c.SkillCD <= src.getPetRound() && !this.statusSeal) {
      if (c.ConsumeType === CT.ConsumeRage) { /* không tung */ }
      else if (c.AttackDistance === AD.Melee_Attack && src.isInStatus(ST.Shackle)) { /* bị trói */ }
      else if (c.AttackDistance === AD.Long_Range && src.isInStatus(ST.Silence)) { /* bị câm */ }
      else if (c.DamageType === DT.Assist && src.isInStatus(ST.Timid)) { /* nhút nhát */ }
      else if (c.ConsumeType === CT.ConsumeEnergyX) {
        if (c.ConsumeParameter1 <= src.fightAttr[FA.EnergyX]) return isNotTrigger || this.b.rng.randCompare(1000 * c.TriggerRate);
      } else if (c.ConsumeType === CT.ConsumeMorale) {
        if (src.isInStatus(ST.NaturalGift) || c.ConsumeParameter1 <= src.fightAttr[FA.MP]) return isNotTrigger || this.b.rng.randCompare(1000 * c.TriggerRate);
      } else return isNotTrigger || this.b.rng.randCompare(1000 * c.TriggerRate);
    }
    return false;
  }
  reset() {
    if (this.id && this.config) {
      if (this.config.InitCD !== undefined) this.lastActive = this.config.InitCD - this.config.SkillCD;
      if (this.source) { this.lastActive = this.lastActive + this.source.getPetRound(); this.option = this.source.option; }
      this.statusSeal = undefined;
    }
  }
  clearCD() { if (this.id && this.config) this.lastActive = -this.config.SkillCD; }
  isValid() { return !!(this.id && this.id > 0 && this.config); }
  setId(skillId: number) {
    if (skillId) {
      const cfg = this.b.kit.skill(skillId);
      if (!cfg || cfg.SkillEffectGroupID === undefined) { this.id = 0; return; }
      this.id = skillId; this.config = cfg; this.reset();
    }
  }
  getEffect(effectGroupId?: number) {
    const list: Effect[] = [];
    const ids = this.b.kit.effectGroup(effectGroupId ?? this.config.SkillEffectGroupID);
    if (ids) for (const id of ids) {
      const effect = Effect.fromId(this.b, id, this);
      if (effect.id === 0) effect.id = this.id;
      effect.source = this.source;
      effect.option = this.option || 0;
      list.push(effect);
    }
    this.lastActive = this.source ? this.source.getPetRound() : -1;
    return list;
  }
}

// ---- Effect (effect.lua) ----
type FuncValue = (eff: Effect, target: Pet, count?: number) => number;
export class Effect {
  b: Battle; id = 0; type = 0; option = 0; index?: number; skill!: Skill; source?: Pet; config: Cfg;
  funcCriticalRate = 0; funcExtraHitRate: (level: number) => number = () => 0; funcHitRate: (eff: Effect, target: Pet) => number = () => 1;
  TargetParameter1 = 0; TargetParameter2 = 0; TargetParameter3 = 0; TargetNumber = 0; Parameter7Hit = 0; damage?: number;
  // Effect.new() không tham số: cấu hình rỗng kiểu ObjId.
  constructor(b: Battle) {
    this.b = b;
    this.type = OT.Effect;
    this.config = { id: 0, type: 0, option: 0, _lv1: {} } as Cfg;
    this.config.funcValue = () => this.config.id;
  }
  static fromId(b: Battle, effectId: number, skill: Skill) {
    const e = new Effect(b);
    // ObjId.init(id): tách id/type/option từ số.
    e.id = lmod(Math.floor(effectId), Radix_Id); e.type = lmod(Math.floor(effectId / Radix_Id), 100); e.option = Math.floor(effectId / Radix_Option);
    e.initNumber(effectId, skill);
    return e;
  }
  // Effect.new(effect): ObjId.init nhận ra bảng ObjId nên giữ id/type/option của nguồn; sao chép cấu hình và hàm trúng/bạo.
  static copyOf(src: Effect) {
    const e = new Effect(src.b);
    e.id = src.id; e.type = src.type; e.option = src.option;
    e.skill = src.skill; e.config = src.config;
    e.TargetParameter1 = src.TargetParameter1; e.TargetParameter2 = src.TargetParameter2; e.TargetParameter3 = src.TargetParameter3; e.TargetNumber = src.TargetNumber;
    e.funcCriticalRate = src.funcCriticalRate; e.funcExtraHitRate = src.funcExtraHitRate; e.funcHitRate = src.funcHitRate;
    if (e.config.id === undefined) setType(e);
    return e;
  }
  private initNumber(effectId: number, skill: Skill) {
    this.skill = this.skill || skill;
    const cfg = this.b.kit.effect(effectId);
    if (!cfg) throw new Error("EffectConfig thiếu " + effectId);
    this.config = cfg; this.index = effectId; this.type = OT.Effect;
    const extra = (level: number) => pv(cfg, "ExtraHitRate", level);
    if (cfg.SkillHitType === HitType.MustHit) {
      this.funcCriticalRate = cfg.ExtraCritXRate;
      this.funcHitRate = (eff, target) => eff.skill.hitRate(target) ?? 1000;
    } else if (cfg.SkillHitType === HitType.PhyAttHit || cfg.SkillHitType === HitType.SpeAttHit) {
      this.funcCriticalRate = cfg.ExtraCritXRate; this.funcExtraHitRate = extra;
      this.funcHitRate = (eff, target) => eff.skill.hitRate(target) ?? (eff.source!.petAttr[PP.Hit] - target.petAttr[PP.Dodge] + eff.funcExtraHitRate(eff.skill.level));
    } else if (cfg.SkillHitType === HitType.EffectHit) {
      this.funcCriticalRate = cfg.ExtraCritXRate; this.funcExtraHitRate = extra;
      this.funcHitRate = eff => 1000 + eff.funcExtraHitRate(eff.skill.level);
    } else if (cfg.SkillHitType === HitType.Parameter7Hit) {
      this.funcCriticalRate = cfg.ExtraCritXRate; this.funcExtraHitRate = extra;
      this.Parameter7Hit = cfg.EffectParameter7;
      this.funcHitRate = (eff, target) => {
        let hitRate = target.isInStatus(eff.Parameter7Hit - P7.Stun + 1) ? 1000 : 0;
        if (eff.Parameter7Hit > P7.AllXBUFF) hitRate = target.getBufferRVByBUFFType(eff.Parameter7Hit - P7.AllXBUFF + 1) ? 1000 : 0;
        return hitRate + eff.funcExtraHitRate(eff.skill.level);
      };
    } else {
      this.funcCriticalRate = 0;
      this.funcHitRate = () => 1;
    }
    this.TargetParameter1 = cfg.TargetParameter1; this.TargetParameter2 = cfg.TargetParameter2; this.TargetParameter3 = cfg.TargetParameter3; this.TargetNumber = cfg.TargetNumber;
    if (this.config.id === undefined) setType(this);
  }
  // Effect:init(bảngCấuHình) khi chuyển sang buff/trap/bullet: chỉ thay cấu hình.
  initTable(cfg: Cfg | undefined) {
    // Bảng game luôn có cấu hình được trỏ tới; thiếu ở đây nghĩa là bộ dữ liệu xuất chưa đủ.
    if (!cfg) throw new Error("Bộ dữ liệu thiếu cấu hình buff/trap/bullet " + this.id);
    this.config = cfg;
    if (this.config.id === undefined) setType(this);
  }
  toChangeId() { return (this.config.id ?? this.id) + (this.config.type ?? this.type) * Radix_Id + Radix_Option * (this.option || 0); }
  toNumber() { return calculateNumber(this.id || 0, this.type || 0, this.option); }
  setTypeXbuff() { setType_Xbuff(this); }
}

const P = (eff: Effect, key: string, cfg: Cfg = eff.config) => pv(cfg, key, eff.skill?.level);

function baseDamage(eff: Effect, damageSource: Pet | undefined, target: Pet | undefined) {
  let damage = 0;
  if (damageSource) {
    let targetDef = 0;
    const p2 = eff.config.EffectParameter2;
    if (p2 === P2.PhyAttackX) {
      const valueMin = damageSource.petAttr[PP.PhyAttackX] / 10;
      if (target && eff.config.EffectParameter7 !== P7.IgnoreDefense) targetDef = target.petAttr[PP.PhyDefense];
      damage = damageSource.petAttr[PP.PhyAttackX] - targetDef;
      damage = damage > valueMin ? damage : valueMin;
    } else if (p2 === P2.SpeAttackX) {
      const valueMin = damageSource.petAttr[PP.SpeAttackX] / 10;
      if (target && eff.config.EffectParameter7 !== P7.IgnoreDefense) targetDef = target.petAttr[PP.SpeDefense];
      damage = damageSource.petAttr[PP.SpeAttackX] - targetDef;
      damage = damage > valueMin ? damage : valueMin;
    } else damage = damageSource.petAttr[p2 - AM.PetAttr_Amend2] ?? 0;
  }
  return damage * P(eff, "EffectParameter3") + P(eff, "EffectParameter4");
}

const countDamageValue: FuncValue = (eff, target, count) => {
  const damageSource = eff.config.EffectType === ET.Fake ? target : eff.source;
  let damage = baseDamage(eff, damageSource, target);
  let k7 = 1;
  const p7 = eff.config.EffectParameter7 ?? 0, effPara8 = P(eff, "EffectParameter8");
  if (p7 === P7.ExecuteXX) {
    if (target && target.fightAttr[FA.HPRate] <= effPara8) k7 = 2.5;
  } else if (p7 === P7.RagePain) {
    if (damageSource && damageSource.fightAttr && damageSource.fightAttr[FA.MP] !== undefined) {
      const mp = damageSource.fightAttr[FA.MP];
      k7 = 1 + (mp > 1000 ? 1000 : mp) / 1000 * effPara8;
    }
  } else if (p7 === P7.HPXCount) {
    if (target && damageSource) {
      k7 = target.fightAttr[FA.HP] / damageSource.fightAttr[FA.HP];
      if (k7 > 1) { k7 = Math.min(k7, effPara8); k7 = k7 + 1.5; } else k7 = 1;
    }
  } else if (p7 === P7.FullHPXX) {
    if (target) k7 = 1 + target.fightAttr[FA.HPRate] * effPara8;
  } else if (p7 === P7.BackWater) {
    if (eff.source) { const lost = 1 - eff.source.fightAttr[FA.HPRate]; k7 = 1 + lost * lost * lost * effPara8; }
  } else if (p7 > P7.AllXBUFF) {
    const buffType = p7 - P7.AllXBUFF + 1;
    if (eff.config.EffectType === ET.SuperpositionDamage) k7 = 1 + eff.config.EffectParameter6 * target.getBufferCount(buffType, P(eff, "EffectParameter8"));
    else for (const rv of target.bufferList) { if (rv.effect.skill.config.SkillEffectType === buffType) { k7 = 1 + effPara8; break; } }
  } else if (p7 === P7.AllXBUFF) {
    if (target.bufferList.length) k7 = 1 + effPara8;
  } else if (p7 > P7.Negative_Anomaly) {
    if (target.isInStatus(p7 - P7.Negative_Anomaly)) k7 = 1 + effPara8;
  } else if (p7 === P7.Negative_Anomaly) {
    if (target.fightStatus.size) k7 = 1 + effPara8;
    else for (const rv of target.bufferList) {
      const t = rv.effect.config.BUFFType;
      if (t === BT.DebuffBUFF || t === BT.ControlBUFF || t === BT.DamageBUFF) { k7 = 1 + effPara8; break; }
    }
  } else if (p7 === P7.Percent) k7 = (1 + effPara8) ** (count ?? 0);
  else if (p7 === P7.AbsValue) damage = damage + effPara8 * (count ?? 0);
  if (k7 !== 1) damage = damage * k7;
  const skillCfg = eff.skill.config;
  let derate = target.damageDerate[skillCfg.Element + AM.Element_Amend] * target.damageDerate[P1.ElementTotal];
  if (eff.config.option < DT.Assist && target.damageDerate[eff.config.option] !== undefined) derate = derate * target.damageDerate[eff.config.option];
  if (skillCfg.Releaseer === REL.XPrimarySkill) derate = derate * target.damageDerate[REL.XPrimarySkill];
  if (derate !== 1) damage = damage * derate;
  const damAdd = target.getDamageAdd(eff, true);
  if (damAdd !== 1) damage = damage * damAdd;
  if (eff.source) {
    const src = eff.source;
    let improve = 1 + src.damageImprove[skillCfg.Element + AM.Element_Amend] + src.damageImprove[P1.ElementTotal];
    if (eff.config.option < DT.Assist) improve = improve + src.damageImprove[eff.config.option];
    if (skillCfg.Releaseer === REL.XPrimarySkill) improve = improve + src.damageImprove[REL.XPrimarySkill];
    if (src.fightAttr[FA.HP] >= src.petAttr[PP.LifeUpLimit] && src.isInStatus(ST.MustX)) {
      for (const es of src.getStatusEffect(ST.MustX)) improve = improve + pv(es.config, "EffectParameter8", es.skill.level);
    }
    if (improve !== 1) damage = damage * improve;
    const attAdd = src.getDamageAdd(eff);
    if (attAdd !== 1) damage = damage * attAdd;
  }
  return damage > 1 ? -damage : -1;
};

const ImmuneType: ((p1: number) => [number, number, number?])[] = [
  () => [P2.CritX, OT.Buffer + 1, 0],
  () => [FA.MP, OT.FightAttr],
  p1 => [FA.HP, OT.FightAttr, p1],
  p1 => [FA.HP, OT.FightAttr, p1 - AM.Element_Amend],
  p1 => [p1 - AM.PetAttr_Amend1, OT.PetAttr, 0],
  p1 => [p1 - AM.FightStatus_Amend, OT.FightStatus, 0],
  p1 => [p1 - AM.Buff_Amend, OT.Buffer, 0],
  () => [ET.Copy, OT.Special, 0],
  () => [ET.Sickle, OT.Special, 0],
  p1 => [p1, OT.Special, 0],
];
const immuneCriticalId = compressId(P2.CritX, OT.Buffer + 1, 0);

function setType_Damage(e: Effect) {
  const c = e.config; c.id = FA.HP; c.type = OT.FightAttr; c.option = c.EffectParameter1; c.funcValue = countDamageValue;
}
function setType_special_all(e: Effect) {
  const c = e.config; c.id = c.EffectType; c.type = OT.Special;
  c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3") + P(eff, "EffectParameter4")) as FuncValue;
}
function setType_none(e: Effect) { const c = e.config; c.id = c.EffectType; c.type = 0; c.funcValue = () => 1; }
function setType_error(e: Effect) { const c = e.config; c.id = 0; c.type = 0; c.funcValue = () => 0; }
function setType_Xbuff(e: Effect) {
  e.id = pv(e.config, "EffectParameter8", e.skill ? e.skill.level : 1);
  e.type = OT.Buffer;
  e.initTable(e.b.kit.buff(e.id));
}
function setType(e: Effect) {
  const c = e.config;
  switch (c.EffectType) {
    case ET.Damage: case ET.MultiDamage: case ET.DamageVampire: case ET.Rush: case ET.Fake: case ET.SuperpositionDamage: case ET.DamageAbsorb:
      return setType_Damage(e);
    case ET.Heal:
      c.id = FA.HP; c.type = OT.FightAttr; c.option = c.EffectParameter1;
      c.funcValue = ((eff: Effect, target?: Pet) => {
        let value = eff.source ? (eff.source.petAttr[eff.config.EffectParameter2 - AM.PetAttr_Amend2] ?? 0) : 0;
        value = value * P(eff, "EffectParameter3") + P(eff, "EffectParameter4");
        if (target) {
          const effPara8 = P(eff, "EffectParameter8"), p7 = eff.config.EffectParameter7 ?? 0;
          if (p7 === P7.Percent) value = value + effPara8 * target.petAttr[PP.LifeUpLimit];
          else if (p7 === P7.AbsValue) value = value + effPara8;
          else if (p7 === P7.Negative_Anomaly) value = value * (1 + eff.config.EffectParameter6 * target.getBufferCount_Negative_Anomaly());
          else if (p7 >= P7.AllXBUFF) value = value * (1 + eff.config.EffectParameter6 * target.getBufferCount(p7 - P7.AllXBUFF + 1, P(eff, "EffectParameter8")));
          value = value + value * target.fightAttr[FA.HealImprove];
        }
        return value > 0 ? value : 0;
      }) as FuncValue;
      return;
    case ET.Vampire: case ET.Sickle: case ET.SelfHarm: case ET.Transform: case ET.Copy: case ET.AttackDamageAdd: case ET.BeAttackDamageAdd:
    case ET.Release: case ET.Bring: case ET.Chain: case ET.ChangeAttackProperty: case ET.Detonate: case ET.AbnormalRefelect: case ET.ChangePetElement:
    case ET.Seal: case ET.ClearCD: case ET.AttackRangeChange: case ET.RestraintImprove: case ET.Rolling: case ET.CopyXBUFF: case ET.directionalDetonate:
      return setType_special_all(e);
    case ET.Execute: case ET.XHP:
      c.id = 0; c.type = 0; c.funcValue = () => 0; return;
    case ET.SelfCrit:
      c.id = 0; c.type = 0; { const id = e.id; c.funcValue = () => id; } return;
    case ET.Absorb:
      c.id = c.EffectParameter2 - AM.PetAttr_Amend2; c.type = OT.DamageAbsorb;
      c.funcValue = ((eff: Effect, target: Pet) => target.petAttr[eff.config.id] * P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.Protection:
      c.id = FA.HP; c.type = OT.Protection; c.funcValue = ((eff: Effect) => eff.config.EffectParameter4) as FuncValue; return;
    case ET.AbsorbRefelect: case ET.Vulnerability: case ET.ExchangeLife:
      c.id = 0; c.type = 0; c.funcValue = ((eff: Effect) => eff.id) as FuncValue; return;
    case ET.DamageRefelect:
      c.id = FA.HP; c.type = OT.DamageRefelect;
      c.funcValue = ((eff: Effect, target?: Pet) => {
        const i = eff.config.EffectParameter2 - AM.PetAttr_Amend2;
        const valueMin = target ? target.petAttr[i] / 10 : 0;
        let value = target ? target.petAttr[i] - target.petAttr[i + 2] : 1;
        if (value < valueMin) value = P(eff, "EffectParameter3") * valueMin + P(eff, "EffectParameter4");
        else value = P(eff, "EffectParameter3") * value + P(eff, "EffectParameter4");
        return value > 1 ? -value : -1;
      }) as FuncValue; return;
    case ET.StatusChange:
      c.id = c.EffectParameter1 - AM.FightStatus_Amend; c.type = OT.FightStatus;
      c.funcValue = ((eff: Effect, target?: Pet) => {
        let damage = 0;
        if (eff.source) {
          const s = eff.source, p2 = eff.config.EffectParameter2;
          if (p2 === P2.PhyAttackX) {
            const valueMin = s.petAttr[PP.PhyAttackX] / 10;
            damage = s.petAttr[PP.PhyAttackX] - (target ? target.petAttr[PP.PhyDefense] : 0);
            damage = damage > valueMin ? damage : valueMin;
          } else if (p2 === P2.SpeAttackX) {
            const valueMin = s.petAttr[PP.SpeAttackX] / 10;
            damage = s.petAttr[PP.SpeAttackX] - (target ? target.petAttr[PP.SpeDefense] : 0);
            damage = damage > valueMin ? damage : valueMin;
          } else if (p2 !== undefined) damage = s.petAttr[p2 - AM.PetAttr_Amend2] ?? 0;
          damage = damage * P(eff, "EffectParameter3") + P(eff, "EffectParameter4");
          if (damage > 0) return -damage;
        }
        const effPara8 = P(eff, "EffectParameter8");
        if (eff.config.EffectParameter7 === P7.Percent) return effPara8 * (target ? target.petAttr[PP.LifeUpLimit] : 1) * -1;
        return effPara8;
      }) as FuncValue; return;
    case ET.HitStatusChange:
      c.id = c.EffectParameter1 - AM.HitRange_Amend; c.type = OT.HitRange; c.funcValue = ((eff: Effect) => eff.config.id) as FuncValue; return;
    case ET.BeAttackingXBUFF:
      c.option = c.EffectParameter1 - AM.Range_Amend; c.id = pv(c, "EffectParameter4", 1); c.type = OT.BeAttackingXBUFF;
      c.funcValue = ((eff: Effect) => P(eff, "EffectParameter8")) as FuncValue; return;
    case ET.DamageImprove:
      c.id = c.EffectParameter1; c.type = OT.DamageImprove; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.HealEffectImprove:
      c.id = FA.HealImprove; c.type = OT.FightAttr; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.PropertyChange:
      if (AM.FightAttr_Amend < c.EffectParameter2) {
        c.id = c.EffectParameter2 - AM.FightAttr_Amend; c.type = OT.FightAttr;
        c.funcValue = ((eff: Effect, target: Pet) => target.fightAttr[eff.config.id] * P(eff, "EffectParameter3") + P(eff, "EffectParameter4")) as FuncValue;
      } else if (AM.PetAttr_Amend2 < c.EffectParameter2) {
        c.id = c.EffectParameter2 - AM.PetAttr_Amend2; c.type = OT.PetAttr;
        c.funcValue = ((eff: Effect, target: Pet) => target.petAttrBase[eff.config.id] * P(eff, "EffectParameter3") + P(eff, "EffectParameter4")) as FuncValue;
      }
      return;
    case ET.PropertyEntrust:
      if (AM.FightAttr_Amend < c.EffectParameter2) {
        c.id = c.EffectParameter2 - AM.FightAttr_Amend; c.type = OT.FightAttr;
        c.funcValue = ((eff: Effect) => (eff.source ? eff.source.fightAttr[eff.config.id] * P(eff, "EffectParameter3") : 0) + P(eff, "EffectParameter4")) as FuncValue;
      } else if (AM.PetAttr_Amend2 < c.EffectParameter2) {
        c.id = c.EffectParameter2 - AM.PetAttr_Amend2; c.type = OT.PetAttr;
        c.funcValue = ((eff: Effect) => {
          if (eff.config.EffectParameter8 > 0) return (eff.source ? eff.source.petAttr[eff.config.id] * P(eff, "EffectParameter3") : 0) + P(eff, "EffectParameter4");
          return (eff.source ? eff.source.petAttrBase[eff.config.id] * P(eff, "EffectParameter3") : 0) + P(eff, "EffectParameter4");
        }) as FuncValue;
      }
      return;
    case ET.Xbuff: return setType_Xbuff(e);
    case ET.Xtrap:
      e.id = pv(c, "EffectParameter8", e.skill ? e.skill.level : 1); e.type = OT.Trap; e.initTable(e.b.kit.trap(e.id)); return;
    case ET.Bullet:
      e.id = pv(c, "EffectParameter8", e.skill ? e.skill.level : 1); e.type = OT.Bullet; e.initTable(e.b.kit.bullet(e.id)); return;
    case ET.Immune: {
      let immunId = 2 + c.EffectParameter2 - AM.Immune_Amend;
      if (c.EffectParameter2 === P2.CritX) immunId = 1;
      else if (c.EffectParameter2 === P2.MoraleValue) immunId = 2;
      else if (immunId < 1 || immunId > ImmuneType.length) immunId = ImmuneType.length;
      const [id, type, option] = ImmuneType[immunId - 1](c.EffectParameter1);
      c.id = compressId(id, type, option); c.type = OT.Immune;
      c.funcValue = ((eff: Effect) => pv(eff.config, "EffectParameter3", 1)) as FuncValue; return;
    }
    case ET.DamageDerate:
      c.id = c.EffectParameter1; c.type = OT.DamageDerate; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.PlaySpeEffect: case ET.StatusProtection: case ET.ChangeEndeavorValue: case ET.MaxEffectType:
      return setType_none(e);
    case ET.Summon:
      c.id = c.EffectType; c.type = OT.Battle; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter8")) as FuncValue; return;
    case ET.CopyProperty:
      c.id = c.EffectType; c.type = OT.Battle;
      c.funcValue = ((eff: Effect, target: Pet) => {
        const id = eff.config.EffectParameter2 - AM.PetAttr_Amend2;
        return target.petAttr[id] * P(eff, "EffectParameter3") - eff.source!.petAttr[id];
      }) as FuncValue; return;
    case ET.Nodie:
      c.id = c.EffectParameter5; c.type = OT.Nodie;
      c.funcValue = ((eff: Effect, target: Pet) => P(eff, "EffectParameter4") + target.petAttr[PP.LifeUpLimit] * P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.StealProperty:
      c.id = c.EffectType; c.type = OT.StealProperty; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3") + P(eff, "EffectParameter4")) as FuncValue; return;
    case ET.PropertyConvert:
      c.id = c.EffectParameter1 - AM.PetAttr_Amend1; c.type = OT.PetAttr;
      c.funcValue = ((eff: Effect, target?: Pet) => {
        const i = eff.config.EffectParameter2 - AM.PetAttr_Amend2;
        return target && target.petAttrBase[i] !== undefined ? target.petAttrBase[i] * P(eff, "EffectParameter3") + P(eff, "EffectParameter4") : 0;
      }) as FuncValue; return;
    case ET.CritXDamageImprove:
      c.id = FA.CritXDamageImprove; c.type = OT.FightAttr; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.AdSkill:
      c.id = pv(c, "EffectParameter8", e.skill ? e.skill.level : 1); c.type = OT.AdSkill; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.BattlefieldChange:
      c.id = c.EffectType; c.type = OT.Battle; c.funcValue = ((eff: Effect) => eff.config.EffectParameter2 - AM.BattleChange_Amend2) as FuncValue; return;
    case ET.XPrimarySkillDamageImprove:
      c.id = REL.XPrimarySkill; c.type = OT.DamageImprove; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3")) as FuncValue; return;
    case ET.XPrimarySkillDamageDerate:
      c.id = REL.XPrimarySkill; c.type = OT.DamageDerate; c.funcValue = ((eff: Effect) => P(eff, "EffectParameter3")) as FuncValue; return;
    default:
      return setType_error(e);
  }
}

// ---- Pet (pet.lua) ----
export type RoundValue = { end: number; value: number; count: number; effect: Effect };

export class Pet {
  b: Battle; id = 0; type = OT.Pet; option = 0;
  lastCountTime: number; nextActionTime = 0;
  statisticsList: number[] = [];
  skillAll: Skill[] = []; skillActive: Skill[] = []; skillPassive: Skill[] = []; skillAura: Skill[] = []; skillTrigger: Skill[] = []; skillTransform?: Skill[];
  skillAuraEffect: Effect[] = [];
  fightAttr: number[] = [];
  petAttr: number[] = []; petAttrBase: number[] = [];
  HitRange = HR.ComX as number;
  attackedXBuff = new Map<Effect, Effect>(); attackBack = new Map<Effect, Effect>(); immune = new Map<Effect, number>();
  protection: [Effect, number][] = []; damageAbsorb: [Effect, number][] = []; damageRefelect = new Map<Effect, Effect>();
  damageImprove: Record<number, number> = {}; damageDerate: Record<number, number> = {};
  activedSkill = new Map<number, Skill>(); triggerSkill = new Map<Skill, number>();
  fightStatus = new Map<number, Effect[]>(); bufferList: RoundValue[] = []; count_Nodie = new Map<Effect, number>();
  attackRange?: number; RestraintImprove = 1; transformPetId?: number;
  protectionSkill?: Skill; damageSkillNodie?: Skill;
  attackModify?: number; beAttackModify?: number;

  constructor(b: Battle, id: number, petAttr: number[] | undefined, skillList: [number, number][] | undefined) {
    this.b = b;
    this.id = lmod(Math.floor(id), Radix_Id); this.option = Math.floor(id / Radix_Option);
    this.type = OT.Pet;
    this.lastCountTime = b.time;
    for (let i = 1; i <= FA.HPRate; i++) this.fightAttr[i] = 0;
    this.setFightInfo(petAttr, skillList);
  }
  toNumber() { return calculateNumber(this.id || 0, this.type || 0, this.option); }
  getPetRound() { return this.statisticsList[SL.Round] ?? 0; }
  addStatistics(index: number, value: number) { this.statisticsList[index] = (this.statisticsList[index] ?? 0) + value; return this.statisticsList[index]; }
  isPetId(petId: number) {
    if (this.transformPetId !== undefined) return petId === Math.floor(lmod(this.transformPetId, Radix_Id));
    return petId === Math.floor(lmod(this.id, Radix_Id));
  }

  // -- changeAttr_* --
  changeAttr_FightAttr(effect: Effect, changeValue: number, takeOff?: boolean) {
    const id = effect.config.id;
    if (id < FA.HealImprove) changeValue = Math.floor(changeValue);
    if (takeOff) changeValue = -changeValue;
    if (id === FA.HP) this.changeHPLink(new Result(this.toNumber(), id + OT.FightAttr * Radix_Id, Math.floor(changeValue)), []);
    else if (id === FA.MP) this.changeMP(changeValue);
    else if (id === FA.ShieldX && changeValue > 0) this.fightAttr[id] = changeValue;
    else this.fightAttr[id] = this.fightAttr[id] + changeValue;
    if (id === FA.AP) this.setTime();
    return this.fightAttr[id];
  }
  changeAttr_FightStatus(effect: Effect, _changeValue: number, takeOff?: boolean) {
    const id = effect.config.id;
    let list = this.fightStatus.get(id);
    if (takeOff) {
      if (list) {
        for (let i = list.length - 1; i >= 0; i--) if (list[i] === effect) list.splice(i, 1);
        if (list.length === 0) this.fightStatus.delete(id);
      }
      return undefined;
    }
    if (!list) { list = []; this.fightStatus.set(id, list); }
    list.push(effect);
    return 1;
  }
  changeAttr_HitRange(_effect: Effect, changeValue: number, takeOff?: boolean) {
    this.HitRange = takeOff ? HR.ComX : changeValue;
    return this.HitRange;
  }
  changePetAttr_HPMax_Rate(changeRate?: number) {
    if (changeRate === undefined) return;
    this.petAttr[PP.LifeUpLimit] = Math.ceil(changeRate * this.petAttr[PP.LifeUpLimit]);
    if (this.petAttr[PP.LifeUpLimit] < 1) this.fightAttr[FA.HPRate] = 0;
    else this.fightAttr[FA.HPRate] = Math.min(this.fightAttr[FA.HPRate], 1);
    this.fightAttr[FA.HP] = Math.ceil(this.fightAttr[FA.HPRate] * this.petAttr[PP.LifeUpLimit]);
  }
  changeAttr_PetAttr(effect: Effect, changeValue: number, takeOff?: boolean) {
    changeValue = Math.floor(changeValue);
    const i = effect.config.id;
    this.petAttr[i] = takeOff ? this.petAttr[i] - changeValue : this.petAttr[i] + changeValue;
    if (i === PP.LifeUpLimit) {
      if (this.petAttr[PP.LifeUpLimit] < 1) this.fightAttr[FA.HPRate] = 0;
      this.fightAttr[FA.HP] = Math.ceil(this.fightAttr[FA.HPRate] * this.petAttr[PP.LifeUpLimit]);
    }
    if (i === PP.Speed) this.setTime();
    return this.petAttr[i];
  }
  changeAttr_Immune(effect: Effect, changeValue: number, takeOff?: boolean) {
    if (takeOff) this.immune.delete(effect); else this.immune.set(effect, changeValue);
    return undefined;
  }
  private elementIndexes(effectId: number) {
    let index = effectId, index2 = 0;
    if (P1.SelfElement === effectId) {
      const [e1, e2] = this.getElement();
      index = e1 + AM.Element_Amend;
      if (e2 > 1) index2 = e2 + AM.Element_Amend;
    }
    return [index, index2];
  }
  changeAttr_DamageDerate(effect: Effect, changeValue: number, takeOff?: boolean) {
    const [index, index2] = this.elementIndexes(effect.config.id), d = this.damageDerate;
    if (d[index] !== undefined) {
      if (takeOff) { d[index] = d[index] / changeValue; if (d[index2] !== undefined) d[index2] = d[index2] / changeValue; }
      else { d[index] = d[index] * changeValue; if (d[index2] !== undefined) d[index2] = d[index2] * changeValue; }
      return d[index];
    }
    return undefined;
  }
  changeAttr_DamageImprove(effect: Effect, changeValue: number, takeOff?: boolean) {
    const [index, index2] = this.elementIndexes(effect.config.id), d = this.damageImprove;
    if (d[index] !== undefined) {
      if (takeOff) { d[index] = d[index] - changeValue; if (d[index2] !== undefined) d[index2] = d[index2] - changeValue; }
      else { d[index] = d[index] + changeValue; if (d[index2] !== undefined) d[index2] = d[index2] + changeValue; }
      return d[index];
    }
    return undefined;
  }
  changeAttr_BeAttackingXBUFF(effect: Effect, _changeValue: number, takeOff?: boolean) {
    if (takeOff) this.attackedXBuff.delete(effect);
    else {
      const e = Effect.copyOf(effect);
      e.setTypeXbuff();
      e.skill = effect.skill;
      e.source = this;
      this.attackedXBuff.set(effect, e);
    }
    return undefined;
  }
  changeAttr_Protection(effect: Effect, changeValue: number, takeOff?: boolean) {
    if (takeOff) { for (let i = this.protection.length - 1; i >= 0; i--) if (this.protection[i][0] === effect) this.protection.splice(i, 1); return undefined; }
    for (let i = this.protection.length - 1; i >= 0; i--) {
      const ec = this.protection[i];
      if (ec[0] === effect) { ec[1] = ec[1] + changeValue; return ec[1]; }
    }
    this.protection.push([effect, changeValue]);
    return undefined;
  }
  changeAttr_DamageAbsorb(effect: Effect, changeValue: number, takeOff?: boolean) {
    if (takeOff) { for (let i = this.damageAbsorb.length - 1; i >= 0; i--) if (this.damageAbsorb[i][0] === effect) this.damageAbsorb.splice(i, 1); return undefined; }
    changeValue = Math.floor(changeValue);
    for (let i = this.damageAbsorb.length - 1; i >= 0; i--) {
      const ec = this.damageAbsorb[i];
      if (ec[0] === effect) { ec[1] = ec[1] + changeValue; return ec[1]; }
    }
    this.damageAbsorb.push([effect, changeValue]);
    return changeValue;
  }
  changeAttr_DamageRefelect(effect: Effect, _changeValue: number, takeOff?: boolean) {
    if (takeOff) this.damageRefelect.delete(effect);
    else {
      const dr = new Effect(this.b);
      dr.index = effect.index; dr.source = effect.source; dr.skill = effect.skill;
      const c = dr.config;
      c.EffectParameter1 = effect.config.EffectParameter1; c.EffectParameter2 = effect.config.EffectParameter2;
      c.EffectParameter3 = effect.config.EffectParameter3; c.EffectParameter4 = effect.config.EffectParameter4;
      c._lv1 = effect.config._lv1;
      c.id = effect.config.id; c.type = OT.FightAttr; c.funcValue = effect.config.funcValue;
      this.damageRefelect.set(effect, dr);
    }
    return undefined;
  }
  changeAttr_AdSkill(_effect: Effect, changeValue: number, takeOff?: boolean) {
    if (takeOff) return this.removeSkill(changeValue);
    return this.addSkill(new Skill(this.b, changeValue, 1, this));
  }
  changeAttr_StealProperty(effect: Effect, changeValue: number, takeOff?: boolean) {
    if (!takeOff) {
      effect.config.id = effect.config.EffectParameter2 - AM.PetAttr_Amend2;
      changeValue = this.b.copyPet ? Math.floor(changeValue * this.b.copyPet.petAttr[effect.config.id]) : 0;
      const rv = this.getBufferRVByEffect(effect);
      if (rv) rv.value = changeValue;
    }
    return this.changeAttr_PetAttr(effect, changeValue, takeOff);
  }
  changeAttr_SpecialEffect(effect: Effect, changeValue: number, takeOff?: boolean) {
    const t = effect.config.EffectType;
    if (t === ET.Transform) {
      if (takeOff) {
        this.skillTransform = undefined; this.transformPetId = undefined;
        this.petAttr[PP.Element] = this.petAttrBase[PP.Element]; this.petAttr[PP.PetAI] = this.petAttrBase[PP.PetAI];
      } else {
        const targetPet = this.b.copyPet;
        if (P(effect, "EffectParameter8") > 0) throw new Error("Transform sang PetConfig chưa hỗ trợ");
        if (targetPet && targetPet.isAlive()) {
          this.petAttr[PP.Element] = targetPet.petAttr[PP.Element]; this.petAttr[PP.PetAI] = targetPet.petAttr[PP.PetAI];
          this.transformPetId = targetPet.transformPetId ?? targetPet.toNumber();
          this.skillTransform = [];
          for (const s of targetPet.skillTransform ?? targetPet.skillActive) if (s.config.Releaseer === REL.PetSkill) this.skillTransform.push(new Skill(this.b, s.id, effect.skill.level, this));
        }
      }
      return this.transformPetId ?? this.toNumber();
    } else if (t === ET.Copy) {
      this.b.copyPet = this;
    } else if (t === ET.ChangePetElement) {
      this.petAttr[PP.Element] = takeOff ? this.petAttrBase[PP.Element] : effect.config.EffectParameter1 - AM.Element_Amend;
    } else if (t === ET.Seal) {
      if (takeOff) {
        if (this.skillTransform) for (const s of this.skillTransform) if (s.statusSeal === effect) s.statusSeal = undefined;
        for (const s of this.skillActive) if (s.statusSeal === effect) s.statusSeal = undefined;
      } else this.sealSkillRandom(effect, changeValue);
    } else if (t === ET.AttackRangeChange) {
      this.attackRange = takeOff ? undefined : effect.config.EffectParameter1 - AM.HitRange_Amend;
    } else if (t === ET.RestraintImprove) {
      const k = P(effect, "EffectParameter3");
      this.RestraintImprove = takeOff ? this.RestraintImprove / k : this.RestraintImprove * k;
    }
    return undefined;
  }
  sealSkillRandom(effect: Effect, type: number) {
    const list: Skill[] = [];
    if (type === 3) {
      for (const s of this.skillTrigger) if (s.config.SkillReleaseCondition === SRC.TargetDeath && s.config.SkillType === SKT.ConditionTrigger && s.config.ReleaseCondition1 === RC1.Self) list.push(s);
    } else {
      const types = new Set<number>();
      if (type === 0) types.add(SKT.Fatality);
      else if (type === 1) types.add(SKT.Active);
      else if (type === 2) { types.add(SKT.Fatality); types.add(SKT.Active); }
      for (const s of this.skillTransform ?? this.skillActive) {
        if (type === 4) { if (s.config.Releaseer === REL.XPrimarySkill) list.push(s); }
        else if (types.has(s.config.SkillType)) { if (s.config.Releaseer !== REL.XPrimarySkill) list.push(s); }
      }
    }
    if (list.length) {
      while (list.length > effect.config.EffectParameter5) list.splice(this.b.rng.randInt(list.length), 1);
      for (const s of list) s.statusSeal = effect;
    }
  }
  changeAttr_Nodie(effect: Effect, _changeValue: number, takeOff?: boolean) {
    if (takeOff) this.count_Nodie.delete(effect); else this.count_Nodie.set(effect, 0);
    return undefined;
  }
  changeAttr(effect: Effect, changeValue?: number, takeOff?: boolean): number {
    if (changeValue === undefined) changeValue = (effect.config.funcValue as FuncValue)(effect, this);
    const type = effect.config.type;
    if (type === undefined || type === null || type < OT.FightAttr || type > ET.MaxEffectType + OT.FightAttr) return 0;
    let rtn: number | undefined;
    switch (type) {
      case OT.FightAttr: rtn = this.changeAttr_FightAttr(effect, changeValue, takeOff); break;
      case OT.FightStatus: rtn = this.changeAttr_FightStatus(effect, changeValue, takeOff); break;
      case OT.HitRange: rtn = this.changeAttr_HitRange(effect, changeValue, takeOff); break;
      case OT.PetAttr: rtn = this.changeAttr_PetAttr(effect, changeValue, takeOff); break;
      case OT.Immune: rtn = this.changeAttr_Immune(effect, changeValue, takeOff); break;
      case OT.DamageDerate: rtn = this.changeAttr_DamageDerate(effect, changeValue, takeOff); break;
      case OT.DamageImprove: rtn = this.changeAttr_DamageImprove(effect, changeValue, takeOff); break;
      case OT.BeAttackingXBUFF: rtn = this.changeAttr_BeAttackingXBUFF(effect, changeValue, takeOff); break;
      case OT.Protection: rtn = this.changeAttr_Protection(effect, changeValue, takeOff); break;
      case OT.DamageAbsorb: rtn = this.changeAttr_DamageAbsorb(effect, changeValue, takeOff); break;
      case OT.DamageRefelect: rtn = this.changeAttr_DamageRefelect(effect, changeValue, takeOff); break;
      case OT.AdSkill: rtn = this.changeAttr_AdSkill(effect, changeValue, takeOff); break;
      case OT.StealProperty: rtn = this.changeAttr_StealProperty(effect, changeValue, takeOff); break;
      case OT.Nodie: rtn = this.changeAttr_Nodie(effect, changeValue, takeOff); break;
      case OT.Special: rtn = this.changeAttr_SpecialEffect(effect, changeValue, takeOff); break;
      default:
        if (type >= 25 && type <= 28) rtn = undefined;
        else throw new Error("changeAttr: kiểu " + type + " không có trong bảng của game");
    }
    return rtn ?? 0;
  }

  // -- vòng đời --
  reset(isKeepHP?: boolean) {
    this.petAttr = [];
    for (let i = 1; i < PP.PropertyTotal; i++) this.petAttr[i] = this.petAttrBase[i] ?? 0;
    this.HitRange = HR.ComX;
    this.attackedXBuff = new Map(); this.attackBack = new Map(); this.immune = new Map();
    this.protection = []; this.damageAbsorb = []; this.damageRefelect = new Map();
    this.damageImprove = {}; this.damageDerate = {};
    this.skillTransform = undefined; this.transformPetId = undefined;
    for (let i = 1; i <= DT.PhyAtt; i++) { this.damageDerate[i] = 1; this.damageImprove[i] = 0; }
    this.damageDerate[REL.XPrimarySkill] = 1; this.damageImprove[REL.XPrimarySkill] = 0;
    for (let i = P1.NoOneProperty; i <= P1.ElementTotal; i++) { this.damageDerate[i] = 1; this.damageImprove[i] = 0; }
    this.activedSkill = new Map(); this.triggerSkill = new Map(); this.fightStatus = new Map(); this.bufferList = []; this.count_Nodie = new Map();
    this.attackRange = undefined; this.RestraintImprove = 1;
    if (isKeepHP) this.relive(this.fightAttr[FA.HP], this.fightAttr[FA.MP], this.fightAttr[FA.EnergyX]);
    else this.relive(this.petAttrBase[PetAttr_CurHP], this.petAttrBase[PetAttr_CurMP], this.petAttrBase[PetAttr_CurEnergyX]);
    if (this.isAlive()) {
      this.fightAttr[FA.AP] = 0; this.fightAttr[FA.HealImprove] = 0;
      this.lastCountTime = this.b.time;
      this.setTime();
    }
  }
  setFightInfo(petAttr: number[] | undefined, skillList: [number, number][] | undefined) {
    this.petAttr = []; this.skillAll = [];
    if (!petAttr) throw new Error("Pet không có chỉ số: chỉ hỗ trợ pet người chơi");
    for (let i = 1; i < PP.PropertyTotal; i++) this.petAttr[i] = petAttr[i] ?? 0;
    for (const [id, level] of skillList ?? []) if (level > 0) {
      const s = new Skill(this.b, id, level, this);
      if (s.isValid()) this.skillAll.push(s);
    }
    luaSort(this.skillAll, (a, b) => a.id < b.id);
    this.petAttrBase = [];
    for (let i = 1; i < PP.PropertyTotal; i++) this.petAttrBase[i] = this.petAttr[i];
    for (let i = PP.PropertyTotal; i < petAttr.length; i++) this.petAttrBase[i] = petAttr[i];
    this.reset();
  }
  getSkillAuraEffect() { return this.skillAuraEffect; }
  getskillPassiveEffect() { const list: Effect[] = []; for (const s of this.skillPassive) imerge(list, s.getEffect()); return list; }
  removeSkill(skillId: number) {
    for (const list of [this.skillTrigger, this.skillPassive, this.skillAura, this.skillActive]) {
      const i = list.findIndex(s => s.id === skillId);
      if (i >= 0) { list.splice(i, 1); return 0; }
    }
    return undefined;
  }
  addSkill(skill?: Skill) {
    if (skill && skill.isValid()) {
      skill.reset();
      const t = skill.config.SkillType;
      if (t === SKT.Passive) this.skillPassive.push(skill);
      else if (t === SKT.Aura) this.skillAura.push(skill);
      else if (t === SKT.ConditionTrigger) this.skillTrigger.push(skill);
      else if (t === SKT.Active || t === SKT.Fatality) this.skillActive.push(skill);
      return skill.id;
    }
    return undefined;
  }
  enterBattle(pos?: number) {
    pos = pos ?? this.option;
    this.fightAttr[FA.AP] = 0;
    this.lastCountTime = this.b.time;
    this.option = pos;
    for (const s of this.skillActive) s.option = this.option;
    for (const s of this.skillPassive) s.option = this.option;
    this.skillAuraEffect = [];
    for (const s of this.skillAura) { s.option = this.option; imerge(this.skillAuraEffect, s.getEffect()); }
    for (const s of this.skillTrigger) s.option = this.option;
    this.onTriggerSkill(SRC.Enter);
  }
  isAlive() { return this.fightAttr[FA.HPRate] > 0 && this.petAttr[PP.LifeUpLimit] >= 1; }
  relive(hp?: number, mp?: number, energyX?: number) {
    if (this.petAttr.length < 2 || this.petAttr[PP.LifeUpLimit] < 1) return;
    this.statisticsList = [];
    for (let i = 1; i <= SL.Damage; i++) this.statisticsList[i] = 0;
    this.fightAttr[FA.AP] = 0;
    this.fightAttr[FA.MP] = mp ?? this.fightAttr[FA.MP];
    hp = hp ?? 1;
    this.fightAttr[FA.HP] = hp > 1 ? hp : Math.ceil(hp * this.petAttr[PP.LifeUpLimit]);
    this.fightAttr[FA.EnergyX] = energyX ?? 0;
    this.fightAttr[FA.HP] = Math.min(this.fightAttr[FA.HP], this.petAttr[PP.LifeUpLimit]);
    this.fightAttr[FA.HPRate] = this.fightAttr[FA.HP] / this.petAttr[PP.LifeUpLimit];
    this.skillActive = []; this.skillPassive = []; this.skillAura = []; this.skillTrigger = [];
    for (const s of this.skillAll) this.addSkill(s);
  }
  getStatusEffect(statusId: number) { return this.fightStatus.get(statusId) ?? []; }
  getStatusMaxValue(statusId: number) {
    let value = 0;
    const list = this.fightStatus.get(statusId);
    if (list) for (const eff of list) value = Math.max(value, (eff.config.funcValue as FuncValue)(eff, this));
    return value;
  }
  isInStatus(statusId: number) { return this.fightStatus.has(statusId); }

  changeEnergyX(changeValue: number) {
    if (changeValue === 0 || !this.isAlive() || (changeValue > 0 && this.fightAttr[FA.EnergyX] >= 3)) return undefined;
    const r = new Result(this.toNumber(), changeIdEnergyX, changeValue);
    this.fightAttr[FA.EnergyX] = this.fightAttr[FA.EnergyX] + r.changeValue;
    if (this.fightAttr[FA.EnergyX] < 0) this.fightAttr[FA.EnergyX] = 0;
    else if (this.fightAttr[FA.EnergyX] >= 3) this.fightAttr[FA.EnergyX] = 3;
    r.finalValue = this.fightAttr[FA.EnergyX];
    return r;
  }
  // changeValue undefined: xả hết MP (tuyệt kỹ).
  changeMP(changeValue?: number) {
    if (changeValue === 0 || !this.isAlive() || (changeValue !== undefined && changeValue > 0 && this.isInStatus(ST.Charm))) return undefined;
    const r = new Result(this.toNumber(), changeIdMP, changeValue);
    if (changeValue === undefined) { r.changeValue = -this.fightAttr[FA.MP]; this.fightAttr[FA.MP] = 0; }
    else {
      this.fightAttr[FA.MP] = this.fightAttr[FA.MP] + r.changeValue;
      if (this.fightAttr[FA.MP] < 0) this.fightAttr[FA.MP] = 0;
    }
    r.finalValue = this.fightAttr[FA.MP];
    return r;
  }
  isImmuneCritical() {
    for (const k of this.immune.keys()) if (k.config.id === immuneCriticalId) return true;
    return false;
  }
  getElementReinforce(element: number) {
    if (element && element > 0) {
      const t = this.b.kit.reinforce(element)!;
      const [e1, e2] = this.getElement();
      return t[e1 - 1] * t[e2 - 1];
    }
    return 0;
  }
  isElementReinforce(element: number) { return this.getElementReinforce(element) > 1; }
  isElement(element: number) {
    if (lmod(this.petAttr[PP.Element], 100) === element) return true;
    return Math.floor(this.petAttr[PP.Element] / 100) === element;
  }
  getElement(): [number, number] {
    const v = this.petAttr[PP.Element];
    const e2 = Math.floor(v / 100), e1 = lmod(v, 100);
    return [e1 > 1 ? e1 : 1, e2 > 1 ? e2 : 1];
  }
  damageAbsorbAdd(effect: Effect, changeValue: number, resultList: Result[]) {
    if (changeValue > 0) {
      const r = new Result(this.toNumber(), changeIdDamageAbsorb, Math.floor(changeValue));
      r.finalValue = this.changeAttr_DamageAbsorb(effect, changeValue) ?? 0;
      resultList.push(r);
    }
  }
  damageVampire(changeValue: number, resultList: Result[]) {
    if (changeValue > 0) changeValue = changeValue + changeValue * this.fightAttr[FA.HealImprove];
    this.changeHPLink(new Result(this.toNumber(), changeIdHP, Math.floor(changeValue)), resultList);
  }
  getReinforce(attacker: Pet | undefined, reinforce: number) {
    let rate = 1000;
    if (attacker) {
      if (reinforce > 1) {
        rate = rate + (attacker.petAttr[PP.WeaknessDamagePromote] ?? 0) - (this.petAttr[PP.WeaknessDamageDemote] ?? 0);
        rate = rate > 2000 ? 2000 : rate; rate = rate < 500 ? 500 : rate;
      } else if (reinforce > 0 && reinforce < 1) {
        rate = rate + (attacker.petAttr[PP.ResistanceDamagePromote] ?? 0) - (this.petAttr[PP.ResistanceDamageDemote] ?? 0);
        rate = rate > 2000 ? 2000 : rate; rate = rate < 500 ? 500 : rate;
      }
    }
    return reinforce * rate / 1000;
  }
  changeHP(result: Result, resultList: Result[], effect: Effect) {
    const rng = this.b.rng;
    if (effect.config.EffectParameter5 !== undefined) {
      const rate = effect.source ? effect.funcCriticalRate + effect.source.petAttr[PP.CritX] - this.petAttr[PP.Tness] : 0;
      if (rng.randCompare(rate, 1000)) {
        if (!this.isImmuneCritical()) {
          result.hitStatus = result.hitStatus + HS.Critical;
          const rate2 = effect.config.EffectParameter5 + (effect.source && effect.source.fightAttr ? (effect.source.fightAttr[FA.CritXDamageImprove] ?? 0) : 0);
          result.changeValue = result.changeValue * rate2;
          if (result.changeValue < 0 && effect.source && effect.skill.config.DamageType !== DT.Assist) effect.source.onTriggerAttackCritical();
        }
      }
    }
    if (result.changeValue < 0) {
      let skillElement = effect.skill.config.Element;
      if (effect.source) {
        const e = effect.source.getBufferByEffectType(ET.ChangeAttackProperty);
        if (e) skillElement = e.config.EffectParameter1 - AM.Element_Amend + EL.ElementTotal;
      }
      const table = this.b.kit.reinforce(skillElement);
      if (table) {
        const [e1, e2] = this.getElement();
        let reinforce = this.getReinforce(effect.source, table[e1 - 1] * table[e2 - 1]);
        if (reinforce === 0) result.hitStatus = result.hitStatus + HS.PhyImmune;
        else if (reinforce > 2) { result.hitStatus = result.hitStatus + HS.Reinforce2; reinforce = reinforce * this.RestraintImprove; }
        else if (reinforce > 1) { result.hitStatus = result.hitStatus + HS.Reinforce; reinforce = reinforce * this.RestraintImprove; }
        else if (reinforce < 1) result.hitStatus = result.hitStatus + HS.Restraint;
        result.changeValue = result.changeValue * reinforce;
      }
      if (effect.source && effect.source.attackModify !== undefined) result.changeValue = result.changeValue * effect.source.attackModify;
      if (this.beAttackModify !== undefined) result.changeValue = result.changeValue * this.beAttackModify;
      const factor = this.b.hooks?.damageFactor?.(effect, this);
      if (factor !== undefined && factor !== 1) result.changeValue = result.changeValue * factor;
    }
    const float = CF.CombatDamageFloatValue;
    if (float >= 1) {
      const k = (1000 - float + rng.randInt(float * 2)) / 1000;
      if (k > 0) result.changeValue = result.changeValue * k;
    }
    return this.changeHPLink(result, resultList, effect);
  }
  changeHPLink(result: Result, resultList: Result[], effect?: Effect) {
    if (result.changeValue < 0) {
      const link = this.getBufferByEffectType(ET.Chain);
      if (link) {
        const linked = this.b.getAliveAll().filter(p => p !== this && p.hasBufferOfSameSkill(link));
        if (linked.length) {
          result.changeValue = Math.ceil(result.changeValue / (1 + linked.length));
          for (const p of linked) p.changeHPResult(new Result(p.toNumber(), changeIdHP, result.changeValue), resultList, effect);
        }
      }
      if (effect && this.damageRefelect.size) {
        for (const [k, rf] of this.damageRefelect) if (k.config.EffectParameter1 - AM.Range_Amend === effect.skill.config.AttackDistance) this.attackBack.set(rf, rf);
      }
    }
    return this.changeHPResult(result, resultList, effect);
  }
  changeHPResult(result: Result, resultList: Result[], effect?: Effect): Result[] | undefined {
    if (this.fightAttr[FA.HP] < 1) return undefined;
    result.changeValue = Math.floor(result.changeValue);
    result.finalValue = this.fightAttr[FA.HP];
    if (result.changeValue === 0) { resultList.push(result); return undefined; }
    if (result.changeValue > 0) {
      if (this.isInStatus(ST.XHP)) { result.changeValue = 0; resultList.push(result); return undefined; }
      if (this.isInStatus(ST.Sepses)) result.changeValue = 0 - result.changeValue;
      else for (const p of this.b.getAliveAll()) p.onTriggerPerRestoreLife(this);
    }
    let nodie: RoundValue | undefined;
    if (result.changeValue < 0) {
      if (this.protectionSkill || this.damageSkillNodie) return resultList;
      if (this.protection.length) {
        const ec = this.protection[0];
        let count = ec[1];
        if (count > 0) count = count - 1;
        if (count > 0) ec[1] = count;
        else imerge(resultList, this.takeBuffer(ec[0], true));
        this.protectionSkill = effect?.skill;
        return resultList;
      }
      if (this.isInStatus(ST.LifeProtection)) {
        for (const eff of this.getStatusEffect(ST.LifeProtection)) {
          const damageMax = (eff.config.funcValue as FuncValue)(eff, this);
          if (damageMax > result.changeValue) result.changeValue = damageMax;
        }
      }
      if (this.damageAbsorb.length) {
        const removeEff: Effect[] = [];
        for (let i = 0; i < this.damageAbsorb.length; i++) {
          const ec = this.damageAbsorb[i], value = ec[1];
          if (value + result.changeValue > 0) {
            resultList.push(new Result(this.toNumber(), changeIdAbsorb, result.changeValue, value + result.changeValue));
            ec[1] = value + result.changeValue;
            result.changeValue = 0;
            break;
          }
          resultList.push(new Result(this.toNumber(), changeIdAbsorb, value, 0));
          result.changeValue = value + result.changeValue;
          removeEff.push(ec[0]);
        }
        for (const e of removeEff) imerge(resultList, this.takeBuffer(e, true));
        if (result.changeValue >= 0) { result.changeValue = 0; resultList.push(result); return undefined; }
      }
      if (this.fightAttr[FA.HP] + result.changeValue < 1 && this.count_Nodie.size) {
        nodie = this.getBufferRVByEffectType(ET.Nodie, true);
        if (this.fightAttr[FA.HP] + result.changeValue < nodie!.value) {
          result.changeValue = nodie!.value - this.fightAttr[FA.HP];
          this.damageSkillNodie = effect?.skill;
        } else nodie = undefined;
      }
    }
    result.changeValue = Math.floor(result.changeValue);
    resultList.push(result);
    const hpOld = this.fightAttr[FA.HP];
    this.fightAttr[FA.HP] = Math.min(this.fightAttr[FA.HP] + result.changeValue, this.petAttr[PP.LifeUpLimit]);
    result.finalValue = this.fightAttr[FA.HP];
    if (result.changeValue < 0) {
      this.addStatistics(SL.Damage, -result.changeValue);
      const damage = this.fightAttr[FA.HP] < 1 ? hpOld : -result.changeValue;
      if (effect) {
        effect.damage = (effect.damage ?? 0) + damage;
        if (effect.source) effect.source.addStatistics(SL.DoDamage, -result.changeValue);
      }
    } else this.addStatistics(SL.Heal, result.finalValue - hpOld);
    if (nodie && nodie.effect.config.EffectParameter5 > 0) {
      const eff = nodie.effect, effPara8 = P(eff, "EffectParameter8");
      const heal = new Result(this.toNumber(), changeIdHP, 1);
      resultList.push(heal);
      if (eff.config.EffectParameter7 === P7.Percent) heal.changeValue = effPara8 * this.petAttr[PP.LifeUpLimit];
      else if (eff.config.EffectParameter7 === P7.AbsValue) heal.changeValue = effPara8;
      heal.changeValue = Math.floor(heal.changeValue);
      const hp = this.fightAttr[FA.HP];
      this.fightAttr[FA.HP] = Math.min(this.fightAttr[FA.HP] + heal.changeValue, this.petAttr[PP.LifeUpLimit]);
      heal.finalValue = this.fightAttr[FA.HP];
      this.addStatistics(SL.Heal, heal.finalValue - hp);
      this.count_Nodie.set(eff, (this.count_Nodie.get(eff) ?? 0) + 1);
      if (this.count_Nodie.get(eff)! >= eff.config.EffectParameter5) imerge(resultList, this.takeBuffer(eff, true));
    }
    if (this.petAttr[PP.LifeUpLimit] >= 1) {
      const newRate = this.fightAttr[FA.HP] / this.petAttr[PP.LifeUpLimit];
      this.onTriggerHPSkill(this.fightAttr[FA.HPRate], newRate);
      this.fightAttr[FA.HPRate] = newRate;
    }
    if (this.fightAttr[FA.HP] < 1) {
      if (effect && effect.source) effect.source.onKillOthers(resultList);
      this.fightAttr[FA.HP] = 0; this.fightAttr[FA.HPRate] = 0;
      this.onTriggerAllXAnyDeathSkill(this);
      this.b.onTriggerAllXAnyDeathSkill(this);
    } else if (result.changeValue < 0 && this.isInStatus(ST.Bide)) {
      for (const rv of this.bufferList) {
        const eff = rv.effect;
        if (eff.config.type === OT.FightStatus && eff.config.id === ST.Bide) rv.value = rv.value + result.changeValue * eff.config.EffectParameter5;
      }
    }
    const hpChange = this.fightAttr[FA.HP] - hpOld;
    if (result.changeValue < 0 && hpChange < 0 && this.petAttr[PP.LifeUpLimit] >= 1) {
      const hpRate = Math.ceil(-hpChange * 100 / this.petAttr[PP.LifeUpLimit]);
      push(resultList, this.changeMP(hpRate * CF.BeAttackPerHPGetMorale));
      push(resultList, this.changeRage(hpRate * CF.BeAttackPerHPGetRage));
    }
    if (hpChange < 0 && this.b.hooks?.onHpLoss) this.b.hooks.onHpLoss(this, effect, -hpChange, resultList);
    return undefined;
  }
  onKillOthers(resultList: Result[]) {
    push(resultList, this.changeMP(CF.XKillGetMorale));
    push(resultList, this.changeEnergyX(1));
  }
  onSkillActive(skill: Skill) {
    const list: Result[] = [];
    if (this.isAlive() && skill.damage !== undefined) {
      for (let i = 0; i < this.bufferList.length; i++) {
        const eff = this.bufferList[i].effect;
        if (eff.config.EffectType === ET.Vampire) {
          const changeValue = P(eff, "EffectParameter3") * skill.damage + P(eff, "EffectParameter4");
          if (changeValue !== 0) {
            this.changeHP(new Result(this.toNumber(), changeIdHP, changeValue), list, eff);
            this.b.countDamage(eff);
          }
        }
      }
      skill.damage = 0;
    }
    return list;
  }
  getDamageAdd(effect: Effect, isAttacked?: boolean) {
    let add = 1, count = effect.config.EffectParameter6;
    const t = isAttacked ? ET.BeAttackDamageAdd : ET.AttackDamageAdd;
    for (const rv of this.bufferList) {
      if (count < 1) break;
      const eff = rv.effect;
      if (eff.skill === effect.skill && eff.config.EffectType === t) { add = add + (eff.config.funcValue as FuncValue)(eff, this); count = count - 1; }
    }
    return add;
  }
  changeRage(changeValue: number) {
    const r = this.b.changeRage(changeValue, this.option);
    this.fightAttr[FA.Rage] = this.b.getRage(this.option);
    return r;
  }

  private specialEffectResult(effect: Effect, changeValue: number) {
    const list: Result[] = [];
    const t = effect.config.EffectType;
    if (t === ET.Bring) {
      if (effect.source) for (const e of this.getBufferList(effect)) imerge(list, effect.source.takeBuffer(e));
      imerge(list, this.clearBuffer(effect));
    } else if (t === ET.CopyXBUFF) {
      if (effect.source) for (const e of effect.source.getBufferList(effect)) imerge(list, this.takeBuffer(e));
    } else if (t === ET.directionalDetonate) {
      const count = this.getBuffCountById(P(effect, "EffectParameter8"));
      const src = effect.source;
      if (count >= effect.config.EffectParameter6 && src) {
        let damage = src.petAttr[effect.config.EffectParameter2 - AM.PetAttr_Amend2] ?? 0;
        damage = damage * P(effect, "EffectParameter3") + P(effect, "EffectParameter4");
        this.changeHPResult(new Result(this.toNumber(), changeIdHP, -damage, 0), list, effect);
      }
    } else if (t === ET.Detonate) {
      const count = this.getBuffCountById(P(effect, "EffectParameter8"));
      if (count > 0) {
        let rate = count * effect.config.EffectParameter5;
        if (count >= effect.config.EffectParameter6) rate = 2;
        this.changeHPResult(new Result(this.toNumber(), changeIdHP, -this.petAttr[PP.LifeUpLimit] * rate, 0), list, effect);
      }
    } else if (t === ET.Sickle) {
      changeValue = changeValue * this.petAttr[PP.LifeUpLimit];
      this.changeHPLink(new Result(this.toNumber(), changeIdHP, -changeValue), list, effect);
    } else if (t === ET.SelfHarm) {
      changeValue = changeValue * this.fightAttr[FA.HP];
      this.changeHPLink(new Result(this.toNumber(), changeIdHP, -changeValue), list, effect);
    } else if (t === ET.Release) {
      imerge(list, this.clearBuffer(effect));
    } else if (t === ET.ClearCD) {
      for (const s of this.skillTransform ?? this.skillActive) s.clearCD();
    } else if (t === ET.Rolling) {
      if (this.fightAttr[FA.HPRate] <= P(effect, "EffectParameter8")) {
        list.push(new Result(this.toNumber(), changeIdHP, -this.fightAttr[FA.HP], 0));
        this.fightAttr[FA.HP] = 0; this.fightAttr[FA.HPRate] = 0;
      }
    } else {
      const finalValue = this.changeAttr(effect, changeValue);
      list.push(new Result(this.toNumber(), effect.toChangeId(), changeValue, finalValue));
    }
    return list;
  }
  private elementImmune(effect: Effect) {
    if (effect.config.type !== OT.FightStatus) return false;
    const id = effect.config.id;
    return (id === ST.Poisoning && (this.isElement(EL.PoisonType) || this.isElement(EL.Iron)))
      || (id === ST.Paralyze && (this.isElement(EL.Thunder) || this.isElement(EL.GroundType)))
      || (id === ST.Freeze && this.isElement(EL.Ice));
  }
  immuneCheck(effect: Effect, changeValue: number, resultList: Result[]) {
    if (this.immune.size) {
      const c = effect.config;
      const immuneId = compressId(c.id, c.type, c.option);
      const immuneIdElement = compressId(c.id, c.type, effect.skill.config.Element);
      let immuneIdAll = compressId(c.id, c.type);
      if (effect.type === OT.Buffer) immuneIdAll = compressId(c.BUFFType ?? c.id, OT.Buffer);
      let hit: Effect | undefined;
      for (const [k, v] of this.immune) {
        if (changeValue * v >= 0 && (k.config.id === immuneId || k.config.id === immuneIdElement || k.config.id === immuneIdAll)) {
          const effPara8 = P(k, "EffectParameter8");
          if (effPara8 > 0 && effect.type === OT.Buffer) { if (effPara8 === effect.id) hit = k; }
          else hit = k;
        }
        if (hit) {
          const r = new Result(this.toNumber(), effect.toChangeId(), 0);
          r.hitStatus = HS.Immune;
          resultList.push(r);
          return resultList;
        }
      }
    }
    return undefined;
  }
  takeBufferWithImmuneCheck(effect: Effect, changeValue: number, resultList: Result[]) {
    if (this.elementImmune(effect)) {
      const r = new Result(this.toNumber(), effect.toChangeId(), 0); r.hitStatus = HS.Immune; resultList.push(r); return resultList;
    }
    if (this.immuneCheck(effect, changeValue, resultList)) return undefined;
    imerge(resultList, this.takeBuffer(effect));
    return resultList;
  }
  takeEffect(effect: Effect, isAttacked?: boolean): Result[] {
    const list: Result[] = [];
    if (!this.isAlive()) { list.push(new Result(this.toNumber(), effect.toChangeId(), 0)); return list; }
    if (this.elementImmune(effect)) {
      const r = new Result(this.toNumber(), effect.toChangeId(), 0); r.hitStatus = HS.Immune; list.push(r); return list;
    }
    const changeValue = (effect.config.funcValue as FuncValue)(effect, this);
    if (this.immuneCheck(effect, changeValue, list)) return list;
    const isHit = this.b.rng.randCompare(effect.funcHitRate(effect, this));
    if (isHit) {
      if (effect.type === OT.Trap) { list.push(new Result(this.toNumber(), effect.toNumber(), effect.config.ContinueTime)); return list; }
      if (isAttacked) {
        if (this.isInStatus(ST.Curse) && effect.skill && this.b.curseSkill !== effect.skill
          && ((effect.option < 10 && this.option > 10) || (effect.option >= 10 && this.option < 10))
          && (effect.skill.config.SkillEffectType === SET.Damage || effect.skill.config.SkillEffectType === SET.Debuff)) {
          const round = this.getStatusMaxValue(ST.Curse);
          if (round > 0) { effect.skill.lastActive = effect.skill.lastActive + round; this.b.curseSkill = effect.skill; }
        }
      }
      if (effect.type === OT.Buffer) {
        if (this.getBufferByEffectType(ET.AbnormalRefelect)) {
          for (const rv of this.bufferList) {
            if (effect.config.BUFFType === rv.effect.config.EffectParameter1 - AM.Buff_Amend) {
              if (effect.source) effect.source.takeBufferWithImmuneCheck(effect, changeValue, list);
              return list;
            }
          }
        }
        imerge(list, this.takeBuffer(effect));
      } else if (effect.config.type === OT.Special) {
        imerge(list, this.specialEffectResult(effect, changeValue));
      } else if (effect.config.type === OT.FightAttr && effect.config.id === FA.HP) {
        this.changeHP(new Result(this.toNumber(), effect.toChangeId(), changeValue), list, effect);
        if (effect.config.EffectType === ET.MultiDamage) {
          for (let i = 1; i <= effect.config.EffectParameter6 - 1; i++) {
            if (!this.isAlive()) break;
            const multi = new Result(this.toNumber(), effect.toChangeId(), Math.floor((effect.config.funcValue as FuncValue)(effect, this, i)));
            if (multi.changeValue > 0) break;
            this.changeHP(multi, list, effect);
          }
        }
        if (isAttacked && effect.skill && effect.skill.config.SkillEffectType === SET.Damage) {
          for (const [k, v] of this.attackedXBuff) {
            if (k.config.option === effect.skill.config.AttackDistance && this.b.rng.randCompare(P(k, "EffectParameter3"))) this.attackBack.set(v, v);
          }
          if (this.isInStatus(ST.Sleep)) {
            const remove = this.bufferList.filter(rv => rv.effect.config.EffectParameter1 === P1.Sleep).map(rv => rv.effect);
            for (const e of remove) imerge(list, this.takeBuffer(e, true));
          }
          const sc = effect.skill.config;
          if (sc.AttackDistance === AD.Melee_Attack) this.onTriggerSkill(SRC.PerBeMelee_AttackAttack, sc.Element);
          if (sc.Releaseer === REL.XPrimarySkill) this.onTriggerSkill(SRC.SelfBeXPrimarySkillAttack, sc.Element);
          this.onTriggerSkill(SRC.SelfBeAttack, sc.Element);
        }
      } else {
        const r = new Result(this.toNumber(), effect.toChangeId(), changeValue);
        r.finalValue = this.changeAttr(effect, r.changeValue);
        list.push(r);
      }
      if (isAttacked && effect.TargetParameter1 <= TP1.EnemyXTarget) {
        push(list, this.changeMP(CF.BeAttackBasicGetMorale));
        push(list, this.changeRage(CF.BeAttackBasicGetRage));
      }
    } else {
      const r = new Result(this.toNumber(), effect.id > 0 ? effect.toNumber() : effect.toChangeId(), 0);
      r.hitStatus = 0;
      list.push(r);
      if (effect.skill && effect.skill.config.DamageType !== DT.Assist) {
        this.onTriggerDodgeSuccess(RC1.Self);
        if (effect.source) effect.source.onTriggerDodgeSuccess(RC1.EnemyXTarget);
      }
    }
    return list;
  }
  toNextActionTime() {
    this.nextActionTime = Math.floor(this.nextActionTime > this.b.time ? this.nextActionTime : this.b.time);
    this.lastCountTime = this.nextActionTime;
    this.fightAttr[FA.AP] = this.fightAttr[FA.AP] > Max_AP ? this.fightAttr[FA.AP] : Max_AP;
    return this.nextActionTime;
  }
  setTime() {
    if (this.isAlive()) {
      const now = this.b.time;
      let ap = this.fightAttr[FA.AP];
      const s = this.petAttr[PP.Speed];
      const speed = (s > 1 ? s : 1) / Max_AP;
      const apChange = Math.floor(speed * (now - Math.floor(this.lastCountTime)));
      if (apChange > 0) {
        this.lastCountTime = now + (speed > 1 ? 0 : this.option / 1000);
        ap = ap + apChange;
        this.fightAttr[FA.AP] = ap;
      }
      this.nextActionTime = this.lastCountTime + (Max_AP - ap) / speed;
    } else this.lastCountTime = this.b.time;
    return this.getNextActionTime();
  }
  getNextActionTime() { return this.isAlive() ? this.nextActionTime : 123456789000; }
  getActiveSkill() {
    this.activedSkill = new Map();
    if (!this.canDoAction()) return [];
    const ids: number[] = [];
    for (const s of this.skillTransform ?? this.skillActive) if (s.canCast(true)) { this.activedSkill.set(s.id, s); ids.push(s.id); }
    return ids;
  }
  isSkillActived(skillId: number) {
    if (this.activedSkill.has(skillId)) return skillId;
    if (this.activedSkill.has(skillId + 500000)) return skillId + 500000;
    if (this.activedSkill.has(skillId + 600000)) return skillId + 600000;
    return undefined;
  }
  private fire(skill: Skill) {
    skill.option = this.option;
    skill.lastActive = this.getPetRound();
    this.triggerSkill.set(skill, this.getPetRound());
  }
  onTriggerHPSkill(oldRate: number, newRate: number) {
    if (!this.isAlive()) return;
    for (const s of this.skillTrigger) {
      const c = s.config, v = pv(c, "ReleaseCondition3", s.level);
      if (c.SkillReleaseCondition === SRC.CurLife && !compare(c.ReleaseCondition2, oldRate, v) && compare(c.ReleaseCondition2, newRate, v) && s.canCast(true)) this.fire(s);
    }
  }
  onTriggerAttackCritical() {
    if (!this.isAlive()) return;
    for (const s of this.skillTrigger) if (s.config.SkillReleaseCondition === SRC.AttackCritX && s.canCast(true)) this.fire(s);
  }
  onTriggerDodgeSuccess(condition1: number) {
    if (!this.isAlive()) return;
    for (const s of this.skillTrigger) if (s.config.SkillReleaseCondition === SRC.DodgeSuccess && s.config.ReleaseCondition1 === condition1 && s.canCast(true)) this.fire(s);
  }
  onTriggerPerRestoreLife(pet: Pet) {
    if (!this.isAlive()) return;
    const sideSelf = Math.floor(this.option / 10), sideOther = Math.floor(pet.option / 10);
    for (const s of this.skillTrigger) {
      const c = s.config;
      if (c.SkillReleaseCondition === SRC.PerRestoreLife
        && ((c.ReleaseCondition1 === RC1.Self && this.option === pet.option) || (c.ReleaseCondition1 === RC1.AllyXTarget && sideSelf === sideOther) || (c.ReleaseCondition1 === RC1.EnemyXTarget && sideSelf !== sideOther))
        && s.canCast(true)) this.fire(s);
    }
  }
  getTriggerSkill() {
    const list: Skill[] = [];
    for (const s of this.triggerSkill.keys()) {
      if (this.isAlive() || (s.config.SkillReleaseCondition === SRC.TargetDeath && s.config.ReleaseCondition1 === RC1.Self)) list.push(s);
    }
    this.triggerSkill = new Map();
    luaSort(list, (a, b) => a.id * 100 + a.option < b.id * 100 + b.option);
    return list;
  }
  onTriggerSelfRoundCountSkill() {
    if (!this.isAlive()) return;
    for (const s of this.skillTrigger) {
      const c = s.config, v = pv(c, "ReleaseCondition3", s.level);
      if (c.SkillReleaseCondition === SRC.RoundCount && c.ReleaseCondition1 === RC1.Self && (v < 1 || this.getPetRound() % v === 0) && s.canCast()) this.fire(s);
    }
  }
  onTriggerRoundCountSkill(actorPos: number, actorRound: number) {
    if (!this.isAlive()) return;
    const sideSelf = Math.floor(this.option / 10), sideActor = Math.floor(actorPos / 10);
    for (const s of this.skillTrigger) {
      const c = s.config, v = pv(c, "ReleaseCondition3", s.level);
      if (c.SkillReleaseCondition === SRC.RoundCount
        && ((c.ReleaseCondition1 === RC1.EnemyXTarget && sideSelf !== sideActor && (v < 1 || actorRound % v === 0))
          || (c.ReleaseCondition1 === RC1.AllyXTarget && sideSelf === sideActor && (v < 1 || actorRound % v === 0)))
        && s.canCast()) this.fire(s);
    }
  }
  onTriggerAllXAnyDeathSkill(dead: Pet) {
    const sideSelf = Math.floor(this.option / 10), sideDead = Math.floor(dead.option / 10);
    for (const s of this.skillTrigger) {
      const c = s.config;
      if ((c.SkillReleaseCondition === SRC.AllXAnyDeath
        || (c.SkillReleaseCondition === SRC.TargetDeath
          && ((c.ReleaseCondition1 === RC1.Self && this.option === dead.option) || (c.ReleaseCondition1 === RC1.AllyXTarget && sideSelf === sideDead) || (c.ReleaseCondition1 === RC1.EnemyXTarget && sideSelf !== sideDead))))
        && s.canCast()) this.fire(s);
    }
  }
  onTriggerReleaseXPrimarySkill(released: Skill) {
    const sideSelf = Math.floor(this.option / 10), sideOther = Math.floor(released.option / 10);
    for (const s of this.skillTrigger) {
      const c = s.config;
      if (c.SkillReleaseCondition === SRC.ReleaseXPrimarySkill
        && ((c.ReleaseCondition1 === RC1.Self && this.option === released.option) || (c.ReleaseCondition1 === RC1.AllyXTarget && sideSelf === sideOther)
          || (c.ReleaseCondition1 === RC1.EnemyXTarget && sideSelf !== sideOther) || (c.ReleaseCondition1 === RC1.Element && (c.Element <= 1 || c.Element === released.config.Element)))
        && s.canCast()) this.fire(s);
    }
  }
  onTriggerBattleChange(condition: number) {
    if (!this.isAlive() || !condition) return;
    for (const s of this.skillTrigger) {
      const c = s.config;
      if ((c.SkillReleaseCondition === SRC.Weather || c.SkillReleaseCondition === SRC.XGround) && c.ReleaseCondition1 === condition && s.canCast()) this.fire(s);
    }
  }
  // Trả về true khi có kỹ năng kích hoạt đang chờ (next(self.triggerSkill) của game).
  onTriggerSkill(condition: number, element?: number) {
    if (!this.isAlive() || !condition) return false;
    for (const s of this.skillTrigger) {
      const c = s.config, v = pv(c, "ReleaseCondition3", s.level);
      if (c.SkillReleaseCondition === condition
        && ((v > 0 && v === element) || (v === 0 && (c.Element <= 1 || element === undefined || c.Element === element)))
        && s.canCast()) this.fire(s);
    }
    return this.triggerSkill.size > 0;
  }
  onTriggerAssignbuff(buffId: number, isNormal?: boolean) {
    if (!this.isAlive()) return;
    const cond = isNormal ? SRC.AssignbuffNormalDisappear : SRC.AssignbuffAbnormalDisappear;
    for (const s of this.skillTrigger) if (s.config.SkillReleaseCondition === cond && pv(s.config, "ReleaseCondition3", s.level) === buffId && s.canCast()) this.fire(s);
  }
  castSkill(skillId?: number): [Skill, Result[]] | undefined {
    const rng = this.b.rng;
    if (rng.randCompare(this.getStatusMaxValue(ST.Paralyze))) return undefined;
    skillId = skillId || 0;
    let skill = this.activedSkill.get(skillId);
    if (rng.randCompare(this.getStatusMaxValue(ST.Confusion))) {
      const eff = this.getStatusEffect(ST.Confusion)[0];
      if (eff) {
        const confusionId = eff.config.EffectParameter3 || 0;
        if (confusionId > 0) {
          skill = new Skill(this.b, confusionId, 1, this);
          if (skill.id !== confusionId) skill = undefined;
        }
      }
    }
    const ids = [...this.activedSkill.keys()].sort((a, b) => a - b);
    if (!skill) {
      if (this.activedSkill.size) {
        const target = this.b.getDefaultTarget(this.option, this.option < 10 ? (this.b.targetAttacker ?? 0) : this.b.targetDefender);
        if (target) {
          let lastER = 0;
          for (const s of this.activedSkill.values()) {
            if (s.config.SkillEffectType === SET.Damage) {
              const er = target.getElementReinforce(s.config.Element);
              if (lastER < er || (lastER === er && skill && skill.id > s.id)) { lastER = er; skill = s; }
            }
          }
        }
      }
      if (!skill && ids.length) skill = this.activedSkill.get(ids[0]);
    }
    this.activedSkill = new Map();
    if (!skill) return undefined;
    const c = skill.config;
    if (c.DamageType !== DT.Assist) {
      if (c.AttackDistance === AD.Melee_Attack) this.onTriggerSkill(SRC.Melee_AttackAttack, c.Element);
      else if (c.AttackDistance === AD.Long_Range) this.onTriggerSkill(SRC.Long_RangeAttack, c.Element);
      this.onTriggerSkill(SRC.Attack, c.Element);
    } else this.onTriggerSkill(SRC.ReleaseAssistSkill, c.Element);
    skill.option = this.option;
    skill.lastActive = this.getPetRound();
    let list: Result[] = [];
    push(list, this.changeMP(CF.AttackGetMorale));
    if (c.ConsumeType === CT.ConsumeMorale) {
      list = [];
      const r = this.changeMP();
      push(list, r);
      if (c.ConsumeParameter1 > 0 && r && r.changeValue + c.ConsumeParameter1 > 0 && this.isInStatus(ST.NaturalGift)) {
        for (const eff of this.getStatusEffect(ST.NaturalGift)) {
          if (eff.source && eff.source.isAlive()) {
            const moraleRate = 0.8 * (r.changeValue + c.ConsumeParameter1) / c.ConsumeParameter1;
            eff.source.changeHPLink(new Result(eff.source.toNumber(), changeIdHP, -Math.floor(moraleRate * eff.source.petAttr[PP.LifeUpLimit])), list);
            break;
          }
        }
      }
      this.addStatistics(SL.ConsumeMorale, 1);
    }
    if (c.SkillType === SKT.Fatality || c.Releaseer === REL.XPrimarySkill) push(list, this.changeEnergyX(1));
    return [skill, list];
  }
  preAction(resultList: Result[]) {
    this.addStatistics(SL.Round, 1);
    this.fightAttr[FA.AP] = 0;
    this.setTime();
    this.onTriggerSelfRoundCountSkill();
    for (let i = 0; i < this.bufferList.length; i++) {
      const rv = this.bufferList[i], k = rv.effect;
      if (k.config.TriggerSpan && k.config.TriggerSpan > 0) {
        const round = this.getPetRound() + k.config.ContinueTime - rv.end;
        if (lmod(round, k.config.TriggerSpan) === 0) push(resultList, this.activeBufferEffect(k, rv));
      }
    }
    this.b.hooks?.onTurnStart?.(this, resultList);
  }
  canDoAction() { return !(!this.isAlive() || this.isInStatus(ST.Stun) || this.isInStatus(ST.Freeze) || this.isInStatus(ST.Sleep)); }
  postAction() {
    const list: Result[] = [];
    if (this.isInStatus(ST.ContinueAttack) && this.b.rng.randCompare(this.getStatusMaxValue(ST.ContinueAttack))) {
      this.fightAttr[FA.AP] = 4 * Max_AP;
      this.setTime();
    }
    if (!this.isAlive()) return list;
    let sleepHeal: number | undefined;
    if (this.isInStatus(ST.Sleep)) { sleepHeal = ST.Sleep; if (this.isInStatus(ST.Nightmare)) sleepHeal = ST.Nightmare; }
    const remove: Effect[] = [], hpChange: Effect[] = [];
    for (const rv of this.bufferList) {
      const eff = rv.effect, c = eff.config;
      if ((c.type === OT.FightAttr && c.id === FA.HP) || (c.type === OT.FightStatus && (c.id === ST.LifeXX || c.id === ST.Poisoning || c.id === ST.LeechSeed || c.id === sleepHeal))) hpChange.push(eff);
      if (rv.end <= this.getPetRound()) {
        if (c.type === OT.FightStatus && c.id === ST.Bide) {
          const target = this.b.getDefaultTarget(this.option, this.option < 10 ? (this.b.targetAttacker ?? 0) : this.b.targetDefender);
          if (target && target !== this) target.changeHPLink(new Result(target.toNumber(), changeIdHP, Math.floor(rv.value)), list);
        }
        remove.push(eff);
      }
    }
    for (const eff of hpChange) {
      const r = new Result(this.toNumber(), changeIdHP, 0);
      const effPara8 = P(eff, "EffectParameter8");
      if (eff.config.id === sleepHeal) { r.changeValue = Math.floor(effPara8 * this.petAttr[PP.LifeUpLimit]); this.changeHPLink(r, list, eff); }
      else { r.changeValue = Math.floor((eff.config.funcValue as FuncValue)(eff, this)); this.changeHP(r, list, eff); }
      this.b.countDamage(eff);
      if (eff.config.id === ST.LeechSeed && eff.source && eff.source.isAlive()) {
        eff.source.changeHPResult(new Result(eff.source.toNumber(), changeIdHP, -effPara8 * r.changeValue), list);
      }
      if (!this.isAlive()) return list;
    }
    for (const eff of remove) imerge(list, this.takeBuffer(eff, true, true));
    this.protectionSkill = undefined; this.damageSkillNodie = undefined;
    const round = this.getPetRound();
    if (round === Math.floor(round / 2) * 2) push(list, this.changeEnergyX(1));
    return list;
  }
  getBuffCountById(buffId: number) { return this.bufferList.filter(rv => rv.effect.id === buffId).length; }
  hasBuffId(buffId: number) { return this.bufferList.some(rv => rv.effect.id === buffId); }
  hasBuffClass(classId: number) { return this.bufferList.some(rv => rv.effect.config.ClassID === classId); }
  hasBuffType(buffType: number) { return this.bufferList.some(rv => rv.effect.config.BUFFType === buffType); }
  hasBufferOfSameSkill(effect: Effect) { return this.bufferList.some(rv => rv.effect.skill === effect.skill); }
  getBufferByEffectType(effectType: number) { return this.bufferList.find(rv => rv.effect.config.EffectType === effectType)?.effect; }
  getBufferList(effect: Effect) {
    const list: Effect[] = [];
    const p7 = effect.config.EffectParameter7;
    if (p7 > P7.AllXBUFF) { const t = p7 - P7.AllXBUFF + 1; for (const rv of this.bufferList) if (rv.effect.config.BUFFType === t) list.push(rv.effect); }
    else if (p7 === P7.AllXBUFF) for (const rv of this.bufferList) list.push(rv.effect);
    luaSort(list, (a, b) => a.id * 100 + a.option < b.id * 100 + b.option);
    return list;
  }
  clearBuffer(effect: Effect) {
    const protect = new Set<number>();
    for (const rv of this.bufferList) {
      const k = rv.effect;
      if (k.config.EffectType === ET.StatusProtection) protect.add(compressId(k.config.EffectParameter1 - AM.FightStatus_Amend, OT.FightStatus));
    }
    const list: Effect[] = [];
    const p7 = effect.config.EffectParameter7;
    const free = (k: Effect) => !protect.has(compressId(k.config.id, k.config.type));
    if (p7 > P7.AllXBUFF) { const t = p7 - P7.AllXBUFF + 1; for (const rv of this.bufferList) if (free(rv.effect) && rv.effect.config.BUFFType === t) list.push(rv.effect); }
    else if (p7 === P7.AllXBUFF) { for (const rv of this.bufferList) if (free(rv.effect)) list.push(rv.effect); }
    else if (p7 === P7.Negative_Anomaly) {
      for (const rv of this.bufferList) {
        const t = rv.effect.config.BUFFType;
        if ((t === BT.DebuffBUFF || t === BT.ControlBUFF || t === BT.DamageBUFF) && free(rv.effect)) list.push(rv.effect);
      }
    }
    const results: Result[] = [new Result(this.toNumber(), effect.toNumber(), effect.config.EffectParameter7)];
    let cleared = 0;
    for (const eff of list) {
      const effPara8 = P(effect, "EffectParameter8");
      if (effPara8 === 0 || effPara8 === eff.id) {
        cleared = cleared + 1;
        imerge(results, this.takeBuffer(eff, true));
        if (effect.config.EffectParameter5 > 0 && cleared >= effect.config.EffectParameter5) return results;
      }
    }
    return results;
  }
  activeBufferEffect(effect: Effect, rv: RoundValue, takeOff?: boolean) {
    let changeValue = rv.value;
    if (effect.config.type !== OT.FightAttr || effect.config.id !== FA.HP) {
      if (takeOff) changeValue = changeValue * rv.count; else rv.count = rv.count + 1;
      const finalValue = this.changeAttr(effect, changeValue, takeOff);
      return new Result(this.toNumber(), effect.toChangeId(), changeValue * (takeOff ? -1 : 1), finalValue);
    }
    return undefined;
  }
  removeBufferByEffect(effect: Effect) { const i = this.bufferList.findIndex(rv => rv.effect === effect); if (i >= 0) this.bufferList.splice(i, 1); }
  getBufferRVByBUFFType(buffType: number) { return this.bufferList.find(rv => rv.effect.config.BUFFType === buffType); }
  getBufferRVByEffectType(effectType: number, byPara5?: boolean) {
    let rtn: RoundValue | undefined;
    for (const rv of this.bufferList) {
      if (rv.effect.config.EffectType === effectType) {
        if (byPara5) rtn = rtn && rtn.effect.config.EffectParameter5 < rv.effect.config.EffectParameter5 ? rtn : rv;
        else return rv;
      }
    }
    return rtn;
  }
  getBufferRVByEffect(effect: Effect) { return this.bufferList.find(rv => rv.effect === effect); }
  getBufferCount_Negative_Anomaly() {
    return this.bufferList.filter(rv => { const t = rv.effect.config.BUFFType; return t === BT.DebuffBUFF || t === BT.ControlBUFF || t === BT.DamageBUFF; }).length;
  }
  getBufferCount(bufferType: number, bufferId: number) {
    return this.bufferList.filter(rv => rv.effect.id === bufferId || (bufferId === 0 && rv.effect.config.BUFFType === bufferType)).length;
  }
  takeBuffer(effect: Effect, takeOff?: boolean, isNormal?: boolean): Result[] {
    const list: Result[] = [];
    let rv = this.getBufferRVByEffect(effect);
    if (takeOff) {
      if (!rv) return list;
      this.removeBufferByEffect(effect);
      this.onTriggerAssignbuff(effect.id, isNormal);
    } else {
      if (effect.config.EffectParameter7 === P7.ConditionBUFF) {
        if (this.getBuffCountById(P(effect, "EffectParameter8")) < effect.config.EffectParameter6) return list;
      }
      if (this.isInStatus(ST.Alert)) {
        for (const eff of this.fightStatus.get(ST.Alert)!) {
          const effPara8 = P(eff, "EffectParameter8");
          if (effPara8 === 0) {
            if (eff.config.EffectParameter7 > P7.AllXBUFF) {
              if (effect.config.BUFFType === eff.config.EffectParameter7 - P7.AllXBUFF + 1) { list.push(new Result(this.toNumber(), effect.toNumber())); break; }
            } else if (eff.config.EffectParameter7 === P7.AllXBUFF) { list.push(new Result(this.toNumber(), effect.toNumber())); break; }
          } else if (effect.id === effPara8) { list.push(new Result(this.toNumber(), effect.toNumber())); break; }
        }
        if (list.length) { list[0].hitStatus = HS.Miss; return list; }
      }
      if (rv) { rv.end = effect.config.ContinueTime + this.getPetRound(); return list; }
      const idCount = new Map<number, number>();
      for (let i = this.bufferList.length - 1; i >= 0; i--) {
        const r = this.bufferList[i];
        if (!r) continue;
        const k = r.effect;
        if ((effect.config.CasterBy !== CasterBy_ByCaster && k.config.CasterBy !== CasterBy_ByCaster) || effect.skill === k.skill) {
          idCount.set(k.id, (idCount.get(k.id) ?? 0) + 1);
          if ((effect.config.MutexRule === Mutex.IDMutex && k.id === effect.id)
            || (effect.config.MutexRule === Mutex.ClassMutex && k.config.ClassID === effect.config.ClassID)
            || (k.id === effect.id && idCount.get(k.id)! >= effect.config.SuperpositionUpLimit)) {
            imerge(list, this.takeBuffer(k, true));
          }
        }
      }
      rv = { end: effect.config.ContinueTime + this.getPetRound(), value: (effect.config.funcValue as FuncValue)(effect, this), count: 0, effect };
      this.bufferList.push(rv);
      const t = effect.config.BUFFType;
      if (t === BT.DebuffBUFF) this.onTriggerSkill(SRC.PerBeDebuffBUFF);
      else if (t === BT.ControlBUFF) this.onTriggerSkill(SRC.SelfBeControlBUFF);
      else if (t === BT.DamageBUFF) this.onTriggerSkill(SRC.SelfBeAttackBUFF);
      else if (t === BT.BuffBUFF) {
        if (effect.source && effect.source.isInStatus(ST.StrengthenIncrease)) {
          let rate = 1;
          for (const r of effect.source.bufferList) if (r.effect.config.type === OT.FightStatus && r.effect.config.id === ST.StrengthenIncrease) rate = rate + r.value;
          rv.value = rv.value * rate;
        }
      }
    }
    list.push(new Result(this.toNumber(), effect.toNumber(), !takeOff ? effect.config.ContinueTime : 0));
    push(list, this.activeBufferEffect(effect, rv!, takeOff));
    return list;
  }
}

// ---- Condition (condition.lua) ----
const compareFns: ((a: number, b: number) => boolean)[] = [
  (a, b) => a === b, (a, b) => a > b, (a, b) => a < b, (a, b) => a >= b, (a, b) => a <= b, (a, b) => a !== b, (a, b) => a === b, (a, b) => a !== b,
];
function compare(type: number, a: number, b: number) { return compareFns[type - 1](a, b); }
function conditionPets(pet: Pet, range: number) {
  if (range === EG.Self) return [pet];
  if ((range === EG.EnemyXTarget && pet.option < 10) || (range !== EG.EnemyXTarget && pet.option > 10)) return pet.b.defender;
  return pet.b.attacker;
}
function isMeet(pet: Pet, type: number | undefined, range: number, compareType: number, para1: number, _para2: number, number: number) {
  if (!(type && type > 0)) return true;
  const list = () => conditionPets(pet, range).slice(0, 3).filter(p => p && p.isAlive());
  switch (type) {
    case 1: return compare(compareType, pet.fightAttr[FA.MP], para1);
    case 2: return compare(compareType, 0, para1);
    case 3: return compare(compareType, pet.getPetRound(), para1);
    case 4: return list().filter(p => p.isElementReinforce(para1)).length >= number;
    case 5: return list().filter(p => compare(compareType, p.fightAttr[FA.HPRate], para1 / 100)).length >= number;
    case 6: return list().filter(p => compare(compareType, p.fightAttr[FA.HP], para1)).length >= number;
    case 7: return list().filter(p => compareType === 8 ? !p.hasBuffId(para1) : p.hasBuffId(para1)).length >= number;
    case 8: return list().filter(p => compareType === 8 ? !p.hasBuffType(para1) : p.hasBuffType(para1)).length >= number;
    case 9: return compare(compareType, list().length, number);
    case 10: return list().filter(p => compareType === 8 ? !p.isElement(para1) : p.isElement(para1)).length >= number;
  }
  throw new Error("Condition kiểu " + type);
}

// ---- Battle (battle.lua) ----
export type Action = { round: number; sourceId: number; skillId: number; resultGroup: Map<number, Result[]> };
/** `id`: id PetConfig của game. Hiệu ứng nhắm "đúng con X" (AssignPetID) so với id này; 0 hoặc bỏ trống = pet không có trong game. */
export type PetSpec = { id?: number; attrs: number[]; skills: [number, number][] };
// Điểm gắn cho cơ chế của pet chỉ có trong repo (không có trong game). Không đặt hook thì lõi chạy đúng như mã của game.
export type CoreHooks = {
  beforeCast?(actor: Pet, skill: Skill): void;
  afterCast?(actor: Pet, skill: Skill, list: Result[]): void;
  onHpLoss?(target: Pet, effect: Effect | undefined, loss: number, list: Result[]): void;
  onTurnStart?(pet: Pet, list: Result[]): void;
  // Sau khi pet vào trận và hiệu ứng hào quang/bị động đầu trận đã chạy (Battle.startHooks); chỉ dùng cho cơ chế của repo.
  onBattleStart?(list: Result[]): void;
  // Hệ số nhân thêm cho một lần mất máu do hiệu ứng (sau khắc hệ, trước dao động); chỉ dùng cho cơ chế của repo (Cộng hưởng, đạo cụ).
  damageFactor?(effect: Effect, target: Pet): number;
};

export class Battle {
  kit: KitIndex; rng: GameRng; time: number;
  attacker: Pet[] = []; defender: Pet[] = [];
  targetAttacker?: number; targetDefender?: number;
  actorList: Pet[] = []; actionRound = 0; defenderRound = 0; attackerRound = 0;
  actionRoundLimit: number = CF.GeneralCombatMaxRoundCount; defenderRoundLimit: number = CF.GeneralCombatMaxRoundCount; attackerRoundLimit: number = CF.GeneralCombatMaxRoundCount;
  totalDamage = 0; weather = Weather_Normal; groupd = Ground_Normal;
  action: Action = { round: 0, sourceId: 0, skillId: 0, resultGroup: new Map() };
  curTarget?: Pet[]; curseSkill?: Skill; copyPet?: Pet;
  private battleEffect: Effect;

  // Battle.new(); setTime(time); init(đội công); defenderJoin(đội thủ). Mỗi setId gieo lại RNG bằng randInt(2, time).
  hooks?: CoreHooks;
  // Gắn buff theo id cho mục tiêu như hiệu ứng Xbuff của game (setType_Xbuff → takeBuffer), với kỹ năng mang buff là `carrier`.
  // `checkImmune`: qua kiểm tra miễn nhiễm hệ/miễn nhiễm của đích như takeBufferWithImmuneCheck của game.
  applyBuff(source: Pet, target: Pet, buffId: number, carrier: Skill, checkImmune = false): Result[] {
    const e = new Effect(this);
    e.skill = carrier; e.source = source; e.option = source.option;
    e.id = buffId; e.type = OT.Buffer; e.initTable(this.kit.buff(buffId));
    if (!checkImmune) return target.takeBuffer(e);
    const list: Result[] = [];
    target.takeBufferWithImmuneCheck(e, (e.config.funcValue as FuncValue)(e, target), list);
    return list;
  }
  removeBuff(target: Pet, buffId: number): Result[] {
    const list: Result[] = [];
    for (const rv of target.bufferList.filter(r => r.effect.id === buffId)) imerge(list, target.takeBuffer(rv.effect, true));
    return list;
  }
  constructor(kit: KitIndex | GameKit | CompactKit, attackers: PetSpec[], defenders: PetSpec[], time = 0, hooks?: CoreHooks) {
    this.hooks = hooks;
    this.kit = kit instanceof KitIndex ? kit : new KitIndex(kit);
    this.rng = new GameRng(1);
    this.time = time;
    this.battleEffect = new Effect(this);
    this.attacker = attackers.map((p, i) => { const pet = new Pet(this, p.id ?? 0, p.attrs, p.skills); pet.option = i + 1; return pet; });
    this.defender = defenders.map((p, i) => { const pet = new Pet(this, p.id ?? 0, p.attrs, p.skills); pet.option = i + 11; return pet; });
    this.setId();
    if (hooks) this.startHooks();
  }
  // Chạy onBattleStart sau khi gắn hooks (kết quả vào nhóm vào trận 90). Gọi một lần, trước hành động đầu.
  startHooks() {
    this.hooks?.onBattleStart?.(this.group(90 * Radix_Id));
  }
  countDamage(effect: Effect) {
    if (effect.damage) {
      if (effect.skill) {
        if (effect.skill.damage !== undefined) effect.skill.damage = effect.skill.damage + effect.damage;
        if (effect.option < 10) this.totalDamage = this.totalDamage + effect.damage;
      }
      effect.damage = 0;
    }
  }
  private setId() {
    this.rng.randInt(2, this.time);
    this.targetAttacker = undefined; this.targetDefender = undefined;
    this.actorList = []; this.actionRound = 0; this.defenderRound = 0; this.attackerRound = 0;
    this.totalDamage = 0;
    this.action = { round: 0, sourceId: 0, skillId: 0, resultGroup: new Map() };
    this.petEnter(true);
  }
  private group(key: number) {
    let list = this.action.resultGroup.get(key);
    if (!list) { list = []; this.action.resultGroup.set(key, list); }
    return list;
  }
  clearRemovedEffect(removed: Effect[], resultList: Result[]) {
    for (const effect of removed) {
      for (const target of this.getTarget(effect)) {
        if (effect.type === OT.Buffer) imerge(resultList, target.takeBuffer(effect, true));
        else resultList.push(new Result(this.toNumber(), effect.toChangeId(), 0, target.changeAttr(effect, undefined, true)));
      }
    }
  }
  toNumber() { return OT.Battle * Radix_Id; }
  petEnter(isBattleInit?: boolean) {
    if (!(this.defender.length > 0 && this.attacker.length > 0)) return;
    const enter = this.group(90 * Radix_Id);
    if (isBattleInit) {
      this.actionRound = 1; this.defenderRound = 1; this.attackerRound = 1;
      for (const pet of this.attacker) pet.reset(true);
      let init: Effect[] = [];
      for (let i = 0; i < 3; i++) {
        const d = this.defender[i], a = this.attacker[i];
        if (d && d.isAlive()) { d.enterBattle(i + 11); imerge(init, d.getSkillAuraEffect()); }
        if (a && a.isAlive()) { a.enterBattle(i + 1); imerge(init, a.getSkillAuraEffect()); }
      }
      luaSort(init, (a, b) => a.index! * 100 + a.option < b.index! * 100 + b.option);
      for (const e of init) imerge(enter, this.activeEffect(e));
      init = [];
      for (let i = 0; i < 3; i++) {
        const d = this.defender[i], a = this.attacker[i];
        if (d && d.isAlive()) imerge(init, d.getskillPassiveEffect());
        if (a && a.isAlive()) imerge(init, a.getskillPassiveEffect());
      }
      luaSort(init, (a, b) => a.index! * 100 + a.option < b.index! * 100 + b.option);
      for (const e of init) imerge(enter, this.activeEffect(e));
      this.petTriggerSkillVerify(90 * Radix_Id);
    }
    const removed: Effect[] = [];
    for (const side of [this.attacker, this.defender]) for (const pet of side) {
      if (!pet.isAlive() && pet.lastCountTime > 0) { imerge(removed, pet.getSkillAuraEffect()); pet.lastCountTime = 0; }
    }
    this.clearRemovedEffect(removed, enter);
  }
  isEnd() {
    if (this.actionRoundLimit < this.actionRound || this.defenderRoundLimit < this.defenderRound || this.attackerRoundLimit < this.attackerRound) return true;
    if (!this.attacker.some(p => p.isAlive())) { this.actionRoundLimit = 0; return true; }
    if (!this.defender.some(p => p.isAlive())) { this.actionRoundLimit = 0; return true; }
    return false;
  }
  isAttackerWin() {
    if (this.isEnd()) { if (this.defender.some(p => p.isAlive())) return false; }
    return true;
  }
  getAliveAll() {
    const list: Pet[] = [];
    for (let i = 0; i < 3; i++) {
      const d = this.defender[i]; if (d && d.isAlive()) list.push(d);
      const a = this.attacker[i]; if (a && a.isAlive()) list.push(a);
    }
    return list;
  }
  private verifyTarget(effect: Effect, list: Pet[]) {
    const tp2 = effect.TargetParameter2;
    if (tp2 === TP2.AssignBUFF) return list.filter(p => p && p.isAlive() && p.hasBuffId(effect.TargetNumber));
    if (tp2 === TP2.AssignBUFFClass) return list.filter(p => p && p.isAlive() && p.hasBuffClass(effect.TargetNumber));
    if (tp2 === TP2.AssignPetID) return list.filter(p => p.isPetId(effect.TargetNumber));
    if (tp2 > AM.ElementTarget_Amend2) { const el = tp2 - AM.ElementTarget_Amend2; return list.filter(p => p && p.isAlive() && p.isElement(el)); }
    return list;
  }
  // targetPos: vị trí 1..3 trong đội bị nhắm (như game), undefined nếu không chỉ định.
  getTarget(effect: Effect, targetPos?: number): Pet[] {
    const target: Pet[] = [];
    const tp1 = effect.TargetParameter1, tp2 = effect.TargetParameter2;
    if (tp2 === TP2.Attacker) {
      const a = this.actorList[0];
      if (a && a.isAlive() && a.type === OT.Pet) target.push(a);
      return target;
    }
    if (tp2 === TP2.CurTarget) return this.curTarget ?? [];
    if (tp1 === TP1.Self) { target.push(effect.skill.source!); return target; }
    let list: Pet[] = [];
    if ((tp1 === TP1.EnemyXTarget && effect.option >= 10) || (tp1 === TP1.AllyXTarget && effect.option < 10)) list = [...this.attacker];
    else if (tp1 === TP1.AllX) list = [...this.attacker, ...this.defender];
    else list = [...this.defender];
    const alive = (p?: Pet) => !!p && p.isAlive();
    if (tp2 === TP2.AllIncludeBackup || tp2 === TP2.AllX) return list.filter(alive);
    if (tp2 === TP2.Death) throw new Error("Mục tiêu 'Death' (hồi sinh/triệu hồi) chưa hỗ trợ");
    if (tp2 === TP2.ExceptMeAllX) return list.filter(p => effect.source !== p && alive(p));
    if (tp2 === TP2.AssignBUFF) return list.filter(p => alive(p) && p.hasBuffId(effect.TargetNumber));
    if (tp2 === TP2.AssignBUFFClass) return list.filter(p => alive(p) && p.hasBuffClass(effect.TargetNumber));
    if (tp2 === TP2.CloseToTheEnd) {
      for (const p of list) if (p && effect.source !== p && p.isAlive()) { if (target.length === 0 || target[0].fightAttr[FA.AP] < p.fightAttr[FA.AP]) target[0] = p; }
      return target;
    }
    let targetNumber = effect.TargetNumber;
    if (effect.skill && (effect.skill.config.SkillType === SKT.Active || effect.skill.config.SkillType === SKT.Fatality) && effect.source && effect.source.isInStatus(ST.TargetAdd)) {
      targetNumber = targetNumber + effect.source.getStatusEffect(ST.TargetAdd).length;
    }
    if (targetNumber < 3 && tp1 === TP1.EnemyXTarget) {
      for (let pos = 0; pos < list.length; pos++) {
        const p = list[pos];
        if (alive(p) && p.isInStatus(ST.Sneer)) {
          if (targetNumber === 2) {
            for (let i = 0; i < list.length; i++) if (i !== pos && alive(list[i])) target.push(list[i]);
            if (target.length > 1) target.splice(this.rng.randInt(target.length), 1);
          }
          target.push(p);
          return target;
        }
      }
    }
    const pos = propertyAssignTarget(list, tp2);
    if (pos !== undefined && list[pos - 1]) { target.push(list[pos - 1]); return target; }
    if (tp2 > AM.ElementTarget_Amend2) { const el = tp2 - AM.ElementTarget_Amend2; return list.filter(p => alive(p) && p.isElement(el)); }
    if (tp2 === TP2.RandomTarget) {
      let t = list.filter(alive);
      if (t.length > 1) {
        if (targetNumber === 1) t = [t[this.rng.randInt(t.length)]];
        while (t.length > targetNumber) t.splice(this.rng.randInt(t.length), 1);
      }
      return t;
    }
    if (tp2 === TP2.ExceptMeRandom) {
      let t = list.filter(p => effect.source !== p && alive(p));
      if (t.length > 1 && targetNumber === 1) t = [t[this.rng.randInt(t.length)]];
      return t;
    }
    const def = this.getDefaultTarget(effect.option, targetPos);
    if (def) target.push(def);
    if (targetNumber > 1) {
      for (const p of list) if (alive(p) && target[0] !== p) target.push(p);
      if (target.length > targetNumber) target.splice(this.rng.randInt(target.length - 1) + 1, 1);
    }
    return target;
  }
  getDefaultTarget(actorPos: number, targetPos?: number) {
    let list = this.defender;
    if (actorPos >= 10) { actorPos = actorPos - 10; list = this.attacker; }
    if (targetPos && list[targetPos - 1] && list[targetPos - 1].isAlive()) return list[targetPos - 1];
    let tp: number | undefined;
    for (let pos = 1; pos <= list.length; pos++) {
      if (list[pos - 1] && list[pos - 1].isAlive()) { if (tp === undefined || Math.abs(actorPos - pos) < Math.abs(actorPos - tp)) tp = pos; }
    }
    return tp !== undefined ? list[tp - 1] : undefined;
  }
  // Không có kỹ năng đội (nộ chung, trợ chiến, sân đấu) trong PvP đang mô phỏng: các hàm đội chỉ còn phần chạm tới pet.
  changeRage(_changeValue: number, _pos: number): Result | undefined { return undefined; }
  getRage(_pos: number) { return 0; }
  onTriggerAllXAnyDeathSkill(dead: Pet) { for (const pet of this.getAliveAll()) pet.onTriggerAllXAnyDeathSkill(dead); }
  getNextAction(): Action | undefined {
    if (this.isEnd()) return undefined;
    if (this.actorList.length) return this.action;
    this.actorList = [];
    for (let i = 0; i < 3; i++) {
      const a = this.attacker[i]; if (a && a.isAlive()) this.actorList.push(a);
      const d = this.defender[i]; if (d && d.isAlive()) this.actorList.push(d);
    }
    if (this.actorList.length > 0) {
      luaSort(this.actorList, (l, r) => l.getNextActionTime() < r.getNextActionTime());
      const actor = this.actorList[0];
      this.time = actor.toNextActionTime();
      this.resetAction();
      if (actor.onTriggerSkill(SRC.PerRoundStarting)) {
        this.petTriggerSkillVerify(OT.MaxCount * Radix_Id);
        if (this.isEnd()) return undefined;
      }
      actor.getActiveSkill();
      this.action.skillId = 0;
      return this.action;
    }
    return undefined;
  }
  petTriggerSkillVerify(index: number) {
    for (let j = 0; j < 3; j++) {
      for (const pet of [this.defender[j], this.attacker[j]]) {
        if (!pet) continue;
        for (const skill of pet.getTriggerSkill()) {
          if (skill.config.ConsumeType === CT.ConsumeEnergyX) push(this.group(index), pet.changeEnergyX(0 - skill.config.ConsumeParameter1));
          index = this.petSkillActive(skill, index);
        }
      }
    }
    return index;
  }
  activeBattleEffect(effect: Effect, targets: Pet[]) {
    const list: ResultList = []; list.targetList = [];
    const id = effect.config.id;
    if (id === ET.Summon) throw new Error("Summon chưa hỗ trợ");
    if (id === ET.CopyProperty) {
      const target = targets[0];
      if (target && effect.source && effect.source.isAlive()) {
        list.targetList.push(effect.source.toNumber());
        this.battleEffect.config.id = effect.config.EffectParameter2 - AM.PetAttr_Amend2;
        this.battleEffect.config.type = OT.PetAttr;
        const changeValue = (effect.config.funcValue as FuncValue)(effect, target);
        list.push(new Result(effect.source.toNumber(), effect.toNumber(), changeValue, effect.source.changeAttr(this.battleEffect, changeValue)));
      }
    } else if (id === ET.BattlefieldChange) {
      const t = (effect.config.funcValue as FuncValue)(effect, targets[0]);
      if (t < Ground_Normal) this.weather = t; else this.groupd = t;
      for (const pet of this.getAliveAll()) pet.onTriggerBattleChange(t);
    }
    return list;
  }
  activeEffect(effect: Effect, targetPos?: number, isAttack?: boolean): ResultList {
    if (!this.curTarget || this.curTarget.length === 0 || effect.TargetParameter3 === TP3_NoExtendTarget) this.curTarget = this.getTarget(effect, targetPos);
    if (effect.config.type === OT.Battle) return this.activeBattleEffect(effect, this.curTarget);
    const actor = effect.source;
    const list: ResultList = []; list.targetList = [];
    for (const target of this.verifyTarget(effect, this.curTarget)) {
      if (target.protectionSkill !== effect.skill) {
        list.targetList.push(target.toNumber());
        imerge(list, target.takeEffect(effect, isAttack));
      }
    }
    if (actor && effect.damage && effect.damage > 0) {
      const changeValue = effect.damage * effect.config.EffectParameter6;
      if (effect.config.EffectType === ET.DamageAbsorb) actor.damageAbsorbAdd(effect, changeValue, list);
      else if (effect.config.EffectType === ET.Rush || effect.config.EffectType === ET.DamageVampire) actor.damageVampire(changeValue, list);
    }
    this.countDamage(effect);
    return list;
  }
  petSkillActive(skill: Skill, index?: number, targetPos?: number, isAttack?: boolean) {
    if (skill.option < 10 && this.targetAttacker && this.defender[this.targetAttacker - 1] && this.defender[this.targetAttacker - 1].isAlive()) targetPos = this.targetAttacker;
    else if (skill.option >= 10 && this.targetDefender && this.attacker[this.targetDefender - 1] && this.attacker[this.targetDefender - 1].isAlive()) targetPos = this.targetDefender;
    index = index ?? OT.MaxCount * Radix_Id;
    const head = this.action.resultGroup.get(index);
    if (!head) this.action.resultGroup.set(index, [skill.cast()]);
    else head.unshift(skill.cast());
    const effects = skill.getEffect();
    const actor = skill.source;
    for (const t of this.actorList) if (t.isAlive()) t.attackBack = new Map();
    skill.damage = 0;
    this.curseSkill = undefined;
    const actorAlive = !!actor && actor.isAlive();
    for (const effect of effects) {
      const list = this.activeEffect(effect, targetPos, isAttack);
      if (effect.type === OT.Trap) throw new Error("Trap chưa hỗ trợ");
      index = index + Radix_Id;
      this.action.resultGroup.set(index + effect.index!, list);
      if (actorAlive && !actor!.isAlive()) break;
    }
    const after: Result[] = [];
    if (actor && actor.isAlive()) {
      imerge(after, actor.onSkillActive(skill));
      for (const t of this.actorList) {
        if (t.isAlive() && actor.isAlive() && t !== actor && t.attackBack.size) {
          for (const v of t.attackBack.values()) {
            imerge(after, actor.takeEffect(v));
            this.countDamage(v);
            if (!actor.isAlive()) break;
          }
          t.attackBack = new Map();
        }
      }
    }
    if (after.length) { index = index + Radix_Id; this.action.resultGroup.set(index, after); }
    for (let i = 0; i < 3; i++) {
      const a = this.attacker[i]; if (a) { a.protectionSkill = undefined; a.damageSkillNodie = undefined; }
      const d = this.defender[i]; if (d) { d.protectionSkill = undefined; d.damageSkillNodie = undefined; }
    }
    return index + Radix_Id;
  }
  resetAction() {
    const actor = this.actorList[0];
    if (actor) {
      this.action.skillId = 0;
      this.action.resultGroup = new Map();
      this.action.round = this.actionRound;
      this.action.sourceId = actor.toNumber();
    }
    return this.action;
  }
  // skillId 0: AI của game chọn chiêu.
  doAction(skillId = 0) {
    const actor = this.actorList[0];
    if (!actor) return this.action;
    this.curTarget = [];
    this.resetAction();
    let index = OT.MaxCount * Radix_Id;
    const pre: Result[] = [];
    actor.preAction(pre);
    if (pre.length) { this.action.resultGroup.set(index, pre); index = index + Radix_Id; }
    if (actor.canDoAction()) {
      let targetPos: number | undefined;
      if (!skillId || skillId <= 0) [skillId, targetPos] = getAISkill(actor, actor.option >= 10 ? this.attacker : this.defender);
      const cast = actor.castSkill(skillId);
      if (cast) {
        const [skill, consume] = cast;
        this.action.resultGroup.set(index, consume);
        this.action.skillId = skill.id;
        this.hooks?.beforeCast?.(actor, skill);
        index = this.petSkillActive(skill, index, targetPos, true);
        for (const pet of this.actorList) {
          if (pet.isAlive()) {
            pet.onTriggerSkill(SRC.AllXReleaseSkill, skill.config.Element);
            if (skill.config.Releaseer === REL.XPrimarySkill) pet.onTriggerReleaseXPrimarySkill(skill);
          }
        }
        if (this.hooks?.afterCast) {
          const extra: Result[] = [];
          this.hooks.afterCast(actor, skill, extra);
          if (extra.length) { this.action.resultGroup.set(index, extra); index = index + Radix_Id; }
        }
      }
    }
    index = this.petTriggerSkillVerify(index);
    if (!this.isEnd()) {
      const post: Result[] = [];
      this.action.resultGroup.set(90 * Radix_Id, post);
      if (actor.isAlive()) imerge(post, actor.postAction());
      if (this.targetAttacker && this.defender[this.targetAttacker - 1] && !this.defender[this.targetAttacker - 1].isAlive()) this.targetAttacker = 0;
      if (this.targetDefender && this.attacker[this.targetDefender - 1] && !this.attacker[this.targetDefender - 1].isAlive()) this.targetDefender = 0;
    }
    this.petEnter();
    const actorRound = actor.option < 10 ? this.attackerRound : this.defenderRound;
    for (const pet of this.getAliveAll()) pet.onTriggerRoundCountSkill(actor.option, actorRound);
    if (actor.option < 10) this.attackerRound = this.attackerRound + 1; else this.defenderRound = this.defenderRound + 1;
    this.actionRound = 1 + this.actionRound;
    this.actorList = [];
    return this.action;
  }
}

function propertyAssignTarget(list: Pet[], para: number) {
  let v = 0, t: number | undefined;
  for (let pos = 1; pos <= list.length; pos++) {
    const p = list[pos - 1];
    if (!p || !p.isAlive()) continue;
    if (para === TP2.HPMin) { const x = p.fightAttr[FA.HPRate]; if (t === undefined || x < v) { t = pos; v = x; } }
    if (para === TP2.HPMax) { const x = p.fightAttr[FA.HPRate]; if (t === undefined || x > v) { t = pos; v = x; } }
    if (para === TP2.AttackMax) { const x = Math.max(p.petAttr[PP.PhyAttackX], p.petAttr[PP.SpeAttackX]); if (t === undefined || x > v) { t = pos; v = x; } }
    if (para === TP2.AttackMin) { const x = Math.max(p.petAttr[PP.PhyAttackX], p.petAttr[PP.SpeAttackX]); if (t === undefined || x < v) { t = pos; v = x; } }
  }
  return t;
}
function assignTargetPos(list: Pet[], type: number, para1: number, _para2: number): number | undefined {
  const alive = (p?: Pet) => !!p && p.isAlive();
  switch (type) {
    case 1: return propertyAssignTarget(list, para1);
    case 2: { const i = list.findIndex(p => alive(p) && p.hasBuffId(para1)); return i >= 0 ? i + 1 : undefined; }
    case 3: { const i = list.findIndex(p => alive(p) && p.hasBuffType(para1)); return i >= 0 ? i + 1 : undefined; }
    case 4: {
      let rtn: number | undefined, max = -1;
      list.forEach((p, i) => { if (alive(p)) { const r = p.getElementReinforce(para1); if (r > max) { max = r; rtn = i + 1; } } });
      return rtn;
    }
    case 5: { const i = list.findIndex(p => alive(p) && !p.hasBuffId(para1)); return i >= 0 ? i + 1 : undefined; }
    case 6: { const i = list.findIndex(p => alive(p) && !p.isElement(para1)); return i >= 0 ? i + 1 : undefined; }
  }
  return undefined;
}
// Battle.getAISkill: luật AI sắp theo độ ưu tiên; luật đầu tiên có chiêu sẵn sàng, đủ điều kiện và qua phép thử tỉ lệ được chọn.
export function getAISkill(pet: Pet, targets: Pet[]): [number, number | undefined] {
  const list = pet.b.kit.aiList(pet.petAttr[PP.PetAI], l => luaSort(l, (a, b) => a.StrategyAction1PriorityX < b.StrategyAction1PriorityX));
  if (list) for (const ai of list) {
    const skillId = ai.StrategyAction1Type === EG.ReleaseSkill ? pet.isSkillActived(ai.StrategyAction1Parameter1) : undefined;
    if (skillId && skillId > 0) {
      const ok = (n: 1 | 2 | 3) => isMeet(pet, ai[`StrategyEXECondition${n}Type`], ai[`StrategyEXECondition${n}CompareRange`], ai[`StrategyEXECondition${n}CompareType`], ai[`StrategyEXECondition${n}CompareParameter1`], ai[`StrategyEXECondition${n}CompareParameter2`], ai[`StrategyEXECondition${n}CompareNumber`]);
      if (ok(1) && ok(2) && ok(3) && pet.b.rng.randCompare(ai.StrategyAction1Rate, 100)) {
        if (ai.StrategyAction1TargetSelectType && ai.StrategyAction1TargetSelectType > 0) return [skillId, assignTargetPos(targets, ai.StrategyAction1TargetSelectType, ai.StrategyAction1TargetSelectParameter1, ai.StrategyAction1TargetSelectParameter2)];
        return [skillId, undefined];
      }
    }
  }
  return [0, undefined];
}
