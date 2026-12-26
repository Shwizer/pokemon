-- Xuất bộ dữ liệu số cho lõi trận: kỹ năng, hiệu ứng, buff, trap, bullet, AI của các pet người chơi trong arg[1].
-- Kèm kỹ năng chung Resonant Power (900001/900002) và kỹ năng đạo cụ của GAME_GEAR. Hàm theo cấp kỹ năng được tính ở cấp 50. Bỏ trường tên, mô tả, hình, âm thanh, hiệu ứng hình ảnh.
dofile((arg[0]:match("(.*/)") or "./").."boot.lua")
local LEVEL = 50
local PetConfig = require("lua.config.PetConfig")
local SkillConfig = require("lua.config.SkillConfig")
local EffectConfig = require("lua.config.EffectConfig")
local BuffConfig = require("lua.config.BuffConfig")
local TrapConfig = require("lua.config.TrapConfig")
local BulletConfig = require("lua.config.BulletConfig")
local AIConfig = require("lua.config.AIConfig")
local AIListConfig = require("lua.config.AIListConfig")
local PetSkillList = require("lua.config.PetSkillListConfig")
local T = EnumConfig.EffectType
local drop = {SkillName=1, SkillDesc=1, SkillEffectDesc=1, SkillIcon=1, SkillUpgradeDesc1=1, SkillUpgradeDesc2=1, SkillUpgradeDesc3=1, SkillUpgradeDesc4=1,
  XHeadXXID=1, SkillArchetype_ID=1, SkillUpgradeConsumeTypeID=1, HitSpeEffect=1, SpeEffectsocket=1, IsPlayBeAttackAnimation=1, DamagePlayLag=1, Sound=1,
  HitScreenEffect=1, Name=1, Desc=1, Memo=1, EnemyName=1, Type=1, Icon=1, Model=1, Effect=1, BulletModel=1, TrapModel=1}
local random = {}
local lv1 = {}
local function value(v, where)
  if type(v) == "function" then
    setOracleSeed(1); local a = v(LEVEL); setOracleSeed(2); local b = v(LEVEL)
    if a ~= b then random[#random+1] = where end
    local ok, c = pcall(v, 1)
    if ok and c ~= a and type(c) == "number" then lv1[where] = c end
    return a
  end
  return v
end
local function clean(tbl, where)
  local out = {}
  for k, v in pairs(tbl) do
    if not drop[k] then
      local x = value(v, where.."."..k)
      if type(x) == "number" or type(x) == "boolean" then out[k] = x
      elseif type(x) == "table" then local arr = {} for i, y in ipairs(x) do arr[i] = y end out[k] = arr end
    end
  end
  return out
end
local groups = {}
for id, c in pairs(EffectConfig) do groups[c.EffectGroupID] = groups[c.EffectGroupID] or {}; table.insert(groups[c.EffectGroupID], id) end
for _, list in pairs(groups) do table.sort(list) end
local kit = {pets = {}, skills = {}, effects = {}, buffs = {}, traps = {}, bullets = {}, ai = {}, aiLists = {}, effectGroups = {}}
local queue = {}
local function wantSkill(id) if id and SkillConfig[id] and not kit.skills[id] then queue[#queue+1] = id end end
local visitConfig
local function follow(c, where)
  local t = c.EffectType
  local p8, p3 = value(c.EffectParameter8, where..".P8"), value(c.EffectParameter3, where..".P3")
  if (t == T.Xbuff or t == T.BeAttackingXBUFF) and BuffConfig[p8] and not kit.buffs[p8] then kit.buffs[p8] = clean(BuffConfig[p8], "buff"..p8); follow(BuffConfig[p8], "buff"..p8) end
  if t == T.Xtrap and TrapConfig[p8] and not kit.traps[p8] then kit.traps[p8] = clean(TrapConfig[p8], "trap"..p8); follow(TrapConfig[p8], "trap"..p8) end
  if t == T.Bullet and BulletConfig[p8] and not kit.bullets[p8] then kit.bullets[p8] = clean(BulletConfig[p8], "bullet"..p8); follow(BulletConfig[p8], "bullet"..p8) end
  if t == T.AdSkill then wantSkill(p3) end
  if t == T.StatusChange and c.EffectParameter1 == EnumConfig.EffectParameter1.Confusion then wantSkill(p3) end
  if t == T.Transform then wantSkill(p3); wantSkill(p8) end
end
local function visitGroup(g)
  if kit.effectGroups[g] then return end
  kit.effectGroups[g] = groups[g] or {}
  for _, eid in ipairs(groups[g] or {}) do
    kit.effects[eid] = clean(EffectConfig[eid], "effect"..eid)
    follow(EffectConfig[eid], "effect"..eid)
  end
end
-- Kỹ năng do máy chủ gắn cho pet (không nằm trong PetSkillList của client): Resonant Power 900001 (gọi 900002 qua AdSkill)
-- và kỹ năng đạo cụ (Releaseer 6) của các đạo cụ repo có đúng bản trong client (apps/web/app/research/game/gear.ts GAME_GEAR),
-- PRO mà đạo cụ theo luật repo mang vào trận (REPO_GEAR_SKILLS) và PRO của hồ sơ (pros.ts PRO_SKILLS).
for _, sid in ipairs({900001,
  40909, 49002, 49809, 49811, 49909, 49911, 61912, 48503, 62012, 49003, 49059, 49011, 48909, 48911, 61512, 61514, 61612, 61614, 46529, 46629,
  40012, 40034, 40045,
  20112, 20182, 20862, 20192,
  -- PRO của hồ sơ
  20062, 20112, 20192, 20212, 20230, 20302, 20340, 20520, 20542, 20610, 20663, 20672, 20682, 20742, 20752, 20792, 20831, 20832,
  20872, 20932, 20952, 20982, 20992, 21022, 21043, 21045, 21101, 21111, 21121, 21131, 21141, 21152, 21162, 21172, 21222, 21272,
  21292, 22160, 22170, 22180, 22191, 22192, 22200, 22211, 22212, 22213, 22221, 22231, 22241, 23501, 23503, 23601, 23603, 23701,
  23801, 23949, 23950, 23979, 23980, 23981, 23982, 23985, 23999, 24009, 24019, 24029, 24059, 24079, 24099, 24109, 24129, 24139,
  24149, 24159, 24169, 24179, 24189, 24199, 24209, 24219, 24229, 24239, 26349, 26350, 26369, 26370, 26389, 26390, 26409, 26410}) do wantSkill(sid) end
for line in io.lines(arg[1]) do
  local pid = tonumber(line)
  local c = PetConfig[pid]
  local entry = {AI_ID = c.AI_ID, BackupSkillID = c.BackupSkillID, ActiveSkillGroup = c.ActiveSkillGroup, ActiveSkillRank = c.ActiveSkillRank,
    Element = c.Element, Element2 = c.Element2, HP = c.HP, Attack = c.Attack, SpeAtt = c.SpeAtt, Defense = c.Defense, SpeDef = c.SpeDef, Speed = c.Speed,
    Hit = c.Hit, Dodge = c.Dodge, CritX = c.CritX, Tness = c.Tness, skills = PetSkillList[c.ActiveSkillGroup]}
  kit.pets[pid] = entry
  for _, sid in ipairs(entry.skills or {}) do wantSkill(sid) end
  local list = AIListConfig[c.AI_ID]
  if list then kit.aiLists[c.AI_ID] = list; for _, aid in ipairs(list) do kit.ai[aid] = clean(AIConfig[aid], "ai"..aid); wantSkill(AIConfig[aid].StrategyAction1Parameter1) end end
end
while #queue > 0 do
  local sid = table.remove(queue, 1)
  if not kit.skills[sid] then
    kit.skills[sid] = clean(SkillConfig[sid], "skill"..sid)
    visitGroup(SkillConfig[sid].SkillEffectGroupID)
  end
end
-- JSON
local function enc(v)
  local t = type(v)
  if t == "number" then if v ~= v or v == math.huge or v == -math.huge then error("non-finite") end
    if math.type(v) == "integer" then return tostring(v) end
    local s = string.format("%.17g", v); return s
  elseif t == "boolean" then return tostring(v)
  elseif t == "string" then return string.format("%q", v)
  elseif t == "table" then
    if #v > 0 or next(v) == nil then local parts = {} for i, x in ipairs(v) do parts[i] = enc(x) end
      if next(v) == nil then return "{}" end return "["..table.concat(parts, ",").."]" end
    local keys = {} for k in pairs(v) do keys[#keys+1] = k end
    table.sort(keys, function(a, b) return tostring(a) < tostring(b) end)
    local parts = {} for _, k in ipairs(keys) do parts[#parts+1] = string.format("%q", tostring(k))..":"..enc(v[k]) end
    return "{"..table.concat(parts, ",").."}"
  end
  return "null"
end
local n = function(t) local c=0 for _ in pairs(t) do c=c+1 end return c end
io.stderr:write(("pets %d skills %d effects %d buffs %d traps %d bullets %d ai %d random %d\n"):format(n(kit.pets), n(kit.skills), n(kit.effects), n(kit.buffs), n(kit.traps), n(kit.bullets), n(kit.ai), #random))
for _, r in ipairs(random) do io.stderr:write("random: "..r.."\n") end
kit.random = random
kit.lv1 = lv1
kit.elementReinforce = ConstDefine.Element_Reinforce
print(enc(kit))
