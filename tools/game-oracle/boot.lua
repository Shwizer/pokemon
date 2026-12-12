-- Trình chạy đối chứng: nạp mã trận của game (chỉ đọc) trong Lua 5.3.
local root = assert(os.getenv("GAME_LUA_ROOT"), "Đặt GAME_LUA_ROOT là thư mục chứa lua/ đã giải nén từ gói lua2024072600_SF")
if root:sub(-1) ~= "/" then root = root.."/" end
package.path = root.."?.lua;"..package.path
loadstring = loadstring or load
unpack = unpack or table.unpack
TRACE = {}
local verbose = os.getenv("ORACLE_VERBOSE") == "1"
local order = dofile(root.."lua/requireInMemory.lua")  -- danh sách thứ tự nạp của game
require = _G.sysRequire or require
for _, m in ipairs(order) do require(m) end
-- Log của game: giữ lại để đối chiếu, chỉ in khi cần
print_d = function(s) TRACE[#TRACE+1] = s; if verbose then print("LUA: "..tostring(s)) end end
print_error = function(s) io.stderr:write("ERR: "..tostring(s).."\n") end
-- RNG của game là LCG trong base.lua; cố định seed để tái lập
local seedState = tonumber(os.getenv("ORACLE_SEED") or "1")
function randInt(radix, seed, rate)
  if not radix or radix <= 1 then return 0 end
  seed = seed or seedState
  seed = (214013 * seed + 2531011) % 131072
  seedState = seed
  return seed % radix
end
function getRandSeed() return seedState end
function setOracleSeed(s) seedState = s end
