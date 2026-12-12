-- Đối chiếu: với mỗi dòng (id, skillId, chỉ số thành phần, chỉ số người đánh, chỉ số mục tiêu, hệ đòn),
-- tính sát thương nền × P7 bằng countDamageValue thật của game và hệ số khắc hệ bằng Pet:getReinforce.
-- Không bạo kích, không dao động, mục tiêu đầy máu, MP = 0.
dofile((arg[0]:match("(.*/)") or "./").."boot.lua")
local function attrs(csv) local t={} for v in csv:gmatch("[^,]+") do t[#t+1]=tonumber(v) end for i=#t+1,18 do t[i]=0 end return t end
local T = EnumConfig.EffectType
local damageTypes = {[T.Damage]=true,[T.MultiDamage]=true,[T.SuperpositionDamage]=true}
local cache = {}
local b = Battle.new(); b:setTime(0)
for line in io.lines(arg[1]) do
  local id, sid, idx, A, D, el = line:match("^(%d+)\t(%d+)\t(%d+)\t([^\t]+)\t([^\t]+)\t(%d+)")
  TRACE = {}
  sid, idx, el = tonumber(sid), tonumber(idx), tonumber(el)
  local atk = Pet.new(0, attrs(A), {[sid]=50}); local tgt = Pet.new(0, attrs(D), {})
  local skill = Skill.new(sid, 50, atk)
  local k, eff = -1, nil
  for _, e in ipairs(skill:getEffect()) do
    if damageTypes[e.config.EffectType] then k = k + 1; if k == idx then eff = e break end end
  end
  if not eff then print(id.."\tNA\tNA\tNA") else
    local base = -eff.config.funcValue(eff, tgt)
    local element = skill.config.Element
    local tbl = ConstDefine.Element_Reinforce[element]
    local reinforce = 1
    if tbl then
      local e1, e2 = tgt:getElement()
      reinforce = tgt:getReinforce(atk, tbl[e1] * tbl[e2])
      if reinforce > 1 then reinforce = reinforce * (tgt.RestraintImprove or 1) end
    end
    print(("%s\t%.6f\t%.6f\t%d"):format(id, base, reinforce, element))
  end
end
