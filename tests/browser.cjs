const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const origin = process.env.LAB_URL ?? "http://127.0.0.1:3000";

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    const apiRequests = [];
    page.on("request", request => {
      if (new URL(request.url()).pathname.startsWith("/api/")) apiRequests.push(request.url());
    });
    await page.route("**/api/**", route => route.abort());
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(origin);
    await page.getByRole("heading", { name: "Pokeland Legends Lab" }).waitFor();
    await page.getByRole("button", { name: "Tìm Pokémon" }).click();
    await page.getByRole("textbox", { name: "Tên hoặc alias Pokémon" }).fill("cuicune");
    await page.getByRole("button", { name: /Suicune/ }).click();
    await page.getByRole("heading", { name: "Suicune" }).waitFor();
    await page.getByRole("button", { name: "Kỹ năng gốc", exact: true }).click();
    await page.getByText("Tia Băng Cực Lạnh", { exact: true }).click();
    assert(await page.getByText(/65% Băng Giá/).isVisible());

    await page.getByRole("button", { name: "Đột phá v1.0", exact: true }).click();
    await page.getByText("Kỹ năng gốc", {exact:true}).last().waitFor();
    const slot = page.getByRole("article").filter({has:page.getByRole("heading",{name:"Skill 1",exact:true})});
    await slot.getByLabel("Xem nhánh · Skill 1").selectOption("source-25-07-bt-1-2");
    await slot.getByRole("button",{name:"Dùng nhánh này"}).click();
    await slot.getByText("Đã chọn · Bão Tuyết Y").waitFor();
    await page.reload();
    await page.getByText("Đã chọn · Bão Tuyết Y").waitFor();

    await page.goto(origin + "/#dex/source-25-73");
    const rage = page.getByRole("article").filter({has:page.getByRole("heading",{name:"Nộ",exact:true})});
    await rage.getByText("Thường · Đơn thể · DAM · Uy lực 180",{exact:true}).waitFor();
    await rage.getByRole("link",{name:/Đột phá 22/}).click();
    await page.getByRole("heading",{name:/22. Xác nhận cuối/}).waitFor();
    await page.getByText(/Dòng \d+/, {exact:false}).first().waitFor();

    await page.getByRole("link", { name: "Team Builder" }).click();
    await page.getByLabel("Vị trí 1").selectOption("arceus");
    assert.equal(await page.getByLabel("Vị trí 1").locator('option[value="arceus-bc"]').count(),0);
    await page.getByLabel("Vị trí 2").selectOption("source-25-01");
    await page.getByLabel("Vị trí 3").selectOption("source-25-05");
    await page.getByRole("alert").filter({hasText:"Ceruledge và Armarouge"}).waitFor();

    await page.getByRole("link", { name: "Battle Simulator" }).click();
    await page.getByLabel("Chế độ").selectOption("strict");
    await page.getByRole("button", { name: "Chạy mô phỏng" }).click();
    await page.getByRole("alert").filter({ hasText: "Strict Mode" }).waitFor();
    await page.getByLabel("Chế độ").selectOption("research");
    await page.getByLabel("Vị trí 1").first().selectOption("arceus");
    await page.getByLabel("Số trận").fill("3");
    await page.getByRole("button", { name: "Chạy mô phỏng" }).click();
    await page.getByText("COMPLETED · 3/3 trận").waitFor();
    await page.getByRole("button", { name: "Xem replay mẫu" }).click();
    await page.getByRole("heading", { name: /^Lượt 1 / }).waitFor();
    await page.reload();
    await page.getByRole("heading", { name: /^Lượt 1 / }).waitFor();
    await page.getByRole("button", { name: "Tiếp" }).click();
    await page.getByRole("heading", { name: /^Lượt 2 / }).waitFor();

    await page.getByRole("link", { name: "Team Optimizer" }).click();
    await page.getByLabel("Khóa 1").selectOption("miraidon");
    await page.getByLabel("Khóa 2").selectOption("koraidon");
    await page.getByRole("button", { name: "Khảo sát tổ hợp" }).click();
    await page.getByText(/8 tổ hợp · 3 trận/).waitFor();
    await page.getByRole("link", { name: "Xếp hạng đội hình" }).click();
    await page.getByText("1146", { exact: true }).waitFor();

    await page.getByRole("link",{name:"Quản trị"}).click();
    await page.getByLabel("Tìm vấn đề").fill("Thiếu chỉ số");
    await page.getByText("Thiếu chỉ số",{exact:true}).click();
    await page.getByRole("button",{name:"Ghi kết quả duyệt"}).click();
    await page.getByLabel("Lý do").fill("Ghi chú thử trên trình duyệt test.");
    await page.getByRole("button",{name:"Đánh dấu đã duyệt"}).click();
    await page.getByRole("status").filter({hasText:"Đã lưu ghi chú"}).waitFor();
    await page.getByRole("link",{name:"Lịch sử cập nhật"}).click();
    await page.getByText("Kiểm toán · stats-arceus-bc").waitFor();

    if (process.env.LEGACY_REPLAYS) {
      await page.getByRole("link",{name:"Cài đặt"}).click();
      await page.getByLabel("Chọn tệp sao lưu v1.8").setInputFiles(process.env.LEGACY_REPLAYS);
      await page.getByRole("status").filter({hasText:"Đã nhập 2 replay."}).waitFor();
      await page.getByLabel("Chọn tệp sao lưu v1.8").setInputFiles(process.env.LEGACY_REPLAYS);
      await page.getByRole("status").filter({hasText:"Đã nhập 0 replay."}).waitFor();
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Mở điều hướng" }).click();
    await page.getByRole("link", { name: "Tổng quan" }).click();
    await page.getByRole("heading", { name: "Pokeland Legends Lab" }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole("button", { name: "Đổi giao diện" }).click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    assert.deepEqual(errors, []);
    assert.deepEqual(apiRequests, []);
    console.log("Browser checks passed: static data, priority, branches, team rules, Strict, batch, replay, optimizer, audit history, mobile, no API.");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
