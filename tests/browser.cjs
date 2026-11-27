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
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(origin);
    await page.getByRole("heading", { name: "Pokeland Legends Lab" }).waitFor();
    await page.getByRole("button", { name: "Tìm Pokémon" }).click();
    await page.getByRole("textbox", { name: "Tên hoặc alias Pokémon" }).fill("cuicune");
    await page.getByRole("button", { name: /Suicune/ }).click();
    await page.getByRole("heading", { name: "Suicune" }).waitFor();
    await page.getByRole("button", { name: "Kỹ năng", exact: true }).click();
    await page.getByText("Tia Băng Cực Lạnh", { exact: true }).click();
    assert(await page.getByText(/65% Băng Giá/).isVisible());

    await page.getByRole("link", { name: "Battle Simulator" }).click();
    await page.getByLabel("Chế độ").selectOption("strict");
    await page.getByRole("button", { name: "Chạy mô phỏng" }).click();
    await page.getByRole("alert").filter({ hasText: "Strict Mode" }).waitFor();
    await page.getByLabel("Chế độ").selectOption("research");
    await page.getByLabel("Số trận").fill("3");
    await page.getByRole("button", { name: "Chạy mô phỏng" }).click();
    await page.getByText("COMPLETED · 3/3 trận").waitFor();
    await page.getByRole("button", { name: "Xem replay mẫu" }).click();
    await page.getByRole("heading", { name: /^Lượt 1 / }).waitFor();
    await page.getByRole("button", { name: "Tiếp" }).click();
    await page.getByRole("heading", { name: /^Lượt 2 / }).waitFor();

    await page.getByRole("link", { name: "Team Optimizer" }).click();
    await page.getByLabel("Khóa 1").selectOption("miraidon");
    await page.getByLabel("Khóa 2").selectOption("koraidon");
    await page.getByRole("button", { name: "Khảo sát tổ hợp" }).click();
    await page.getByText(/7 tổ hợp · 3 trận/).waitFor();
    await page.getByRole("link", { name: "Xếp hạng đội hình" }).click();
    await page.getByText("1146", { exact: true }).waitFor();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Mở điều hướng" }).click();
    await page.getByRole("link", { name: "Tổng quan" }).click();
    await page.getByRole("heading", { name: "Pokeland Legends Lab" }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole("button", { name: "Đổi giao diện" }).click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    assert.deepEqual(errors, []);
    console.log("Browser checks passed: alias, skill, Strict rejection, batch, replay, optimizer, benchmark, mobile, theme.");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
