import assert from "node:assert/strict";
import {test} from "node:test";
import {displayPokemonName,displayCombatText} from "../apps/web/app/display-terms.ts";
test("Pokemon names omit redundant stage prefix and capitalize the confirmed name",()=>{
  assert.equal(displayPokemonName("Overlord Aerodactyl"),"Aerodactyl");
  assert.equal(displayPokemonName("Overload Primal Dialga"),"Primal Dialga");
  assert.equal(displayPokemonName("Bậc thầy ảo ảnh"),"Bậc Thầy Ảo Ảnh");
  assert.equal(displayPokemonName("Zamazenta Vua Khiên"),"Zamazenta Vua Khiên");
});
test("Guardian spirit and HP shields remain distinct and named entities survive",()=>{
  const source="Xóa Linh Hồn Hộ Vệ, bỏ qua khiên bằng máu và Linh Hồn Hỗ Thuẫn; tạo khiên 30% HP cho Vua Khiên dùng Khiên mục.";
  const normalized="Xóa Hồn Hộ Vệ, bỏ qua Hộ Thuẫn và Hộ Thuẫn; tạo Hộ Thuẫn 30% HP cho Vua Khiên dùng Khiên mục.";
  assert.equal(displayCombatText(source),normalized);
  assert.equal(displayCombatText(normalized),normalized);
  assert.equal(displayCombatText("hộ thuẫn và hồn hộ vệ"),"Hộ Thuẫn và Hồn Hộ Vệ");
});
