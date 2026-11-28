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
    await page.goto(origin + "/#dex/arceus-bc");
    await page.getByText(/Hồ sơ không tồn tại/).waitFor();
    await page.goto(origin + "/#dex/arceus");
    await page.getByRole("heading",{name:"Arceus Sáng Thế",exact:true}).waitFor();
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

    await page.goto(origin + "/#mechanics");
    await page.getByLabel("Tìm trong quy tắc").fill("G8");
    const resonance = page.getByRole("article").filter({hasText:"G8 ·"});
    await resonance.getByText(/tiếp tục tồn tại khi chủ sở hữu tử trận/).waitFor();
    await resonance.getByRole("link",{name:/PvP 2 · dòng/}).click();
    await page.getByRole("heading",{name:/2. Cơ chế chung/}).waitFor();

    await page.goto(origin + "/#dex/necrozma-moon");
    await page.getByText("958",{exact:true}).waitFor();
    await page.getByText("Chỉ số hồ sơ nền v1.9").click();
    await page.getByText(/BST 799/).waitFor();
    await page.getByRole("button",{name:"Kỹ năng gốc",exact:true}).click();
    await page.getByText("Photon Geyser",{exact:true}).click();
    await page.getByText("Không thuộc tính · AOE · CRIT · Uy lực 50",{exact:true}).waitFor();
    await page.getByText(/khóa Tuyệt Kỹ 3 hiệp/).waitFor();

    await page.goto(origin + "/#team/3");
    await page.getByRole("heading",{name:"Tam Thần Necrozma",exact:true}).waitFor();
    await page.getByText("BST đội 3.025",{exact:true}).waitFor();
    await page.getByRole("button",{name:"Song Thần Zygarde",exact:true}).click();
    await page.getByRole("heading",{name:"Song Thần Zygarde",exact:true}).waitFor();

    await page.getByRole("link", { name: "Team Builder" }).click();
    await page.getByLabel("Vị trí 1").selectOption("arceus");
    assert.equal(await page.getByLabel("Vị trí 1").locator('option[value="arceus-bc"]').count(),0);
    await page.getByLabel("Vị trí 2").selectOption("source-25-01");
    await page.getByLabel("Vị trí 3").selectOption("source-25-05");
    await page.getByRole("alert").filter({hasText:"Ceruledge và Armarouge"}).waitFor();

    await page.getByRole("link", { name: "Battle Simulator" }).click();
    await page.getByText(/chỉ mở 3v3 diagnostic/).waitFor();
    await page.getByLabel("Vị trí 1").first().selectOption("mega-necrozma");
    await page.getByLabel("Số trận").fill("3");
    await page.getByRole("button", { name: "Chạy diagnostic" }).click();
    await page.getByText("COMPLETED · 3/3 trận").waitFor();
    await page.getByRole("button", { name: "Xem replay mẫu" }).click();
    await page.getByRole("heading", { name: /^Lượt 1 / }).waitFor();
    const storedJob=await page.evaluate(id=>new Promise((resolve,reject)=>{
      const request=indexedDB.open("pokeland-legends-lab",1);
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const db=request.result;
        const job=db.transaction("jobs").objectStore("jobs").get(id);
        job.onsuccess=()=>{db.close();resolve(job.result);};
        job.onerror=()=>{db.close();reject(job.error);};
      };
    }),page.url().split("/").at(-1));
    const {runUnifiedBatch}=await import("../apps/web/app/research/unified/batch.ts");
    const data=JSON.parse(require("node:fs").readFileSync(require.resolve("../apps/web/public/catalog/2.0.json")));
    const direct=runUnifiedBatch(data.profiles,data.version,storedJob.request,()=>{});
    assert.deepEqual(storedJob.result,direct);

    await page.reload();
    await page.getByRole("heading", { name: /^Lượt 1 / }).waitFor();
    await page.getByRole("button", { name: "Tiếp" }).click();
    await page.getByRole("heading", { name: /^Lượt 2 / }).waitFor();

    await page.getByRole("link", { name: "Team Optimizer" }).click();
    await page.getByText(/chưa đạt tiêu chí coverage/).waitFor();
    await page.getByRole("link", { name: "Xếp hạng đội hình" }).click();
    await page.getByText(/Bảng xếp hạng v3.5 chưa mở/).waitFor();
    assert.equal(await page.getByRole("table").count(),0);
    await page.getByLabel("Phiên bản benchmark").selectOption("current");
    await page.getByRole("heading",{name:"Đội dẫn đầu · Tam Long Paldea"}).waitFor();
    await page.getByText(/31 đội · 91 Pokémon · 2 lượt dùng trùng/).waitFor();
    await page.getByText("31905",{exact:true}).waitFor();
    await page.getByLabel("Tìm đội hoặc Pokémon").fill("Greninja");
    await page.getByRole("link",{name:/Overlord Greninja/}).click();
    await page.getByRole("heading",{name:/Overlord Greninja/}).waitFor();
    await page.getByText(/Thành viên bổ sung đã có đội/).waitFor();
    await page.getByRole("link",{name:"Xem benchmark lưu trữ"}).click();
    await page.getByLabel("Phiên bản benchmark").selectOption("current");
    await page.getByLabel("Kịch bản benchmark").selectOption("0.8:defensive");
    await page.getByText(/18[.]600 trận/).waitFor();
    await page.getByLabel("Đối đầu của đội").selectOption("galar");
    await page.getByLabel("Phiên bản benchmark").selectOption("historical");
    await page.getByText("1146", { exact: true }).waitFor();

    await page.getByRole("link",{name:"Quản trị"}).click();
    await page.evaluate(() => new Promise((resolve, reject)=>{
      const request = indexedDB.open("pokeland-legends-lab", 1);
      request.onerror = ()=>reject(request.error);
      request.onsuccess = ()=>{
        const db = request.result;
        const tx = db.transaction("reviews", "readwrite");
        tx.objectStore("reviews").put({id:"1.9:review-07", state:"REVIEWED", note:"Ghi chú từ v1.9", revision:1});
        tx.oncomplete = ()=>{db.close();resolve();};
        tx.onabort = ()=>{db.close();reject(tx.error);};
      };
    }));
    await page.reload();
    await page.getByLabel("Tìm vấn đề").fill("Loại DAM");
    await page.getByText(/Loại DAM của Photon Geyser/).click();
    await page.getByText("HIGH · RESOLVED",{exact:true}).waitFor();
    await page.getByText(/Ghi chú từ v1.9/).waitFor();
    await page.getByLabel("Tìm vấn đề").fill("Thời hạn Tụ Quang");
    await page.getByText(/Thời hạn Tụ Quang/).click();
    await page.getByRole("button",{name:"Ghi kết quả duyệt"}).click();
    await page.getByLabel("Lý do").fill("Ghi chú thử trên trình duyệt test.");
    await page.getByRole("button",{name:"Đánh dấu đã duyệt"}).click();
    await page.getByRole("status").filter({hasText:"Đã lưu ghi chú"}).waitFor();
    await page.getByRole("link",{name:"Lịch sử cập nhật"}).click();
    await page.getByText("Kiểm toán · review-02").waitFor();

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
    console.log("Browser checks passed: PvP rule search and citations, Necrozma stats and skills, presets, branches, diagnostic, replay, ranking and optimizer gates, audit migration, mobile, no API.");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
