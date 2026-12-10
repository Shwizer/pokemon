-- Thứ tự lượt: cột 1 là 6 Speed (c1 c2 c3 t1 t2 t3), cột 2 là thay đổi giữa trận "k:u:s:v;..." (sau lượt k, con u (1..6): s=đổi Speed thành v, a=cộng AP v).
dofile((arg[0]:match("(.*/)") or "./").."boot.lua")
local N = tonumber(arg[2] or "40")
local AP = ConstDefine.FightAttr_Index.AP
local function pet(speed) local t={100000,100,100,100,100,speed,0,0,0,0,101,0,0,0,0,0,0,0, 0, 1} return {0,t,{}} end
for line in io.lines(arg[1]) do
  local sp, ch = line:match("^([^\t]+)\t(.*)$")
  local s = {} for v in sp:gmatch("%S+") do s[#s+1]=tonumber(v) end
  local changes = {}
  for k,u,kind,v in ch:gmatch("(%d+):(%d+):(%a):([%-%d%.]+)") do
    k=tonumber(k); changes[k]=changes[k] or {}; table.insert(changes[k],{tonumber(u),kind,tonumber(v)})
  end
  local b = Battle.new(); b:setTime(0)
  b:init({pet(s[1]),pet(s[2]),pet(s[3])})
  b:defenderJoin({pet(s[4]),pet(s[5]),pet(s[6])})
  local all = {b.attacker[1],b.attacker[2],b.attacker[3],b.defender[1],b.defender[2],b.defender[3]}
  local seq = {}
  for i=1,N do
    b:getNextAction()
    local a = b.actorList[1]
    seq[#seq+1] = a.option..":"..string.format("%.0f", GlobalData.BattleTime)
    b:doAction(0)
    for _,c in ipairs(changes[i] or {}) do
      local p = all[c[1]]
      if c[2]=="s" then p.petAttr[EnumConfig.PetProperty.Speed]=c[3] else p.fightAttr[AP]=p.fightAttr[AP]+c[3] end
      p:setTime()
    end
  end
  print(line.."\t"..table.concat(seq," "))
end
