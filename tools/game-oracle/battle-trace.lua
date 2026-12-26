-- Ghi vết nguyên trận PvP của game: mọi Result theo từng hành động, và trạng thái 6 con sau mỗi hành động.
-- Đầu vào: tệp đặc tả (export-battles.mjs): "battle <time> <nhãn>", rồi 6 dòng "pet <chỉ số PetAttr 1..13> <id kỹ năng> <id PetConfig>". Kỹ năng ở cấp 50, trừ khi ghi "id:cấp" (Pro cấp 1).
-- Cột cuối của dòng pet là id PetConfig: hiệu ứng AssignPetID ("mọi Zacian, Zamazenta phe ta") cần id thật.
dofile((arg[0]:match("(.*/)") or "./").."boot.lua")
local FA = ConstDefine.FightAttr_Index
local function num(v) v = tonumber(v) or 0; if v == math.floor(v) and math.abs(v) < 1e15 then return string.format("%d", v) end return string.format("%.6f", v) end
local function attrs(csv) local t={} for v in csv:gmatch("[^,]+") do t[#t+1]=tonumber(v) end for i=#t+1,18 do t[i]=0 end t[19]=0 t[20]=1 return t end
local function skills(csv) local t={} for v in csv:gmatch("[^,]+") do local id, lv = v:match("^(%d+):?(%d*)$") t[tonumber(id)]=tonumber(lv) or 50 end return t end
local function dumpGroup(action)
  local keys = {} for k in pairs(action.resultGroup) do keys[#keys+1] = k end table.sort(keys)
  for _, k in ipairs(keys) do
    for _, r in ipairs(action.resultGroup[k]) do
      print(table.concat({"R", num(k), num(r.targetId), num(r.changeId), num(r.changeValue), num(r.finalValue), num(r.hitStatus)}, " "))
    end
  end
end
local function dumpState(b)
  for _, p in ipairs({b.attacker[1], b.attacker[2], b.attacker[3], b.defender[1], b.defender[2], b.defender[3]}) do
    if p then
      local buffs = {}
      for _, rv in ipairs(p.bufferList) do buffs[#buffs+1] = num(rv[4].id or 0)..":"..num(rv[1]-p:getPetRound())..":"..num(rv[2])..":"..num(rv[3]) end
      local pa = {} for i = 1, 10 do pa[#pa+1] = num(p.petAttr[i]) end
      print(table.concat({"S", num(p.option), num(p.fightAttr[FA.HP]), num(p.fightAttr[FA.MP]), num(p.fightAttr[FA.EnergyX] or 0), num(p.fightAttr[FA.AP]), num(p:getPetRound()), table.concat(pa, ","), table.concat(buffs, ",")}, " "))
    end
  end
end
local specs, cur = {}, nil
for line in io.lines(arg[1]) do
  local w = {} for x in line:gmatch("%S+") do w[#w+1] = x end
  if w[1] == "battle" then cur = {time = tonumber(w[2]), pets = {}, id = w[3]} specs[#specs+1] = cur
  elseif w[1] == "pet" then cur.pets[#cur.pets+1] = {tonumber(w[4]) or 0, attrs(w[2]), skills(w[3] or "")} end
end
local limit = tonumber(arg[2] or "400")
for _, s in ipairs(specs) do
  print("B "..(s.id or "").." "..s.time)
  local b = Battle.new(); b:setTime(s.time)
  b:init({s.pets[1], s.pets[2], s.pets[3]})
  b:defenderJoin({s.pets[4], s.pets[5], s.pets[6]})
  dumpGroup(b.action); dumpState(b)
  local n = 0
  while n < limit do
    local a = b:getNextAction()
    if not a then break end
    local actor = b.actorList[1]
    print("A "..b.actionRound.." "..(actor and actor.option or -1).." "..num(b:getTime()).." pre "..num(a.skillId))
    if next(a.resultGroup) then dumpGroup(a) end
    if not actor then break end
    b:doAction(0)
    print("D "..num(b.action.skillId))
    dumpGroup(b.action); dumpState(b)
    n = n + 1
  end
  print("E "..(b:isEnd() and 1 or 0).." "..(b:isAttackerWin() and 1 or 0).." "..b.actionRound)
end
