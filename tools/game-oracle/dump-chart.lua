dofile((arg[0]:match("(.*/)") or "./").."boot.lua")
local R=ConstDefine.Element_Reinforce
local ids={} for k in pairs(R) do ids[#ids+1]=k end table.sort(ids)
for _,a in ipairs(ids) do local row={} for d=1,22 do row[#row+1]=tostring(R[a][d]) end print(a.."\t"..table.concat(row,",")) end
