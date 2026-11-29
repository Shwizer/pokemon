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
    await page.getByRole("link",{name:"Phân đội",exact:true}).click();
    await page.getByRole("heading",{name:"Phân đội Pokémon",exact:true}).waitFor();
    await page.getByText("91 Pokémon · 31 đội · 2 lượt mượn",{exact:true}).waitFor();
    await page.getByText(/Đã có hệ cho 91\/91 Pokémon/).waitFor();
    assert.equal(await page.locator(".roster-card").count(),31);
    assert.equal(await page.locator(".roster-loan").count(),2);
    const teamFilter=page.getByLabel("Tìm theo Pokémon hoặc hệ");
    await teamFilter.fill("solgaleo");
    const suggested=page.locator(".roster-card");
    assert.equal(await suggested.count(),1);
    await suggested.getByRole("link",{name:"Overlord Lunala",exact:true}).waitFor();
    await suggested.getByText("Lý do ghép đội",{exact:true}).click();
    await suggested.getByRole("link",{name:"Xem nguồn · dòng 1555",exact:true}).waitFor();
    await teamFilter.fill("zekrom");
    await suggested.getByRole("link",{name:"Overlord Reshiram",exact:true}).waitFor();
    await teamFilter.fill("latios");
    const latios=suggested.locator("li").filter({has:page.getByRole("link",{name:"Overlord Latios",exact:true})});
    await latios.getByText("Rồng/Siêu",{exact:false}).waitFor();
    await latios.getByRole("link",{name:"Hệ gốc",exact:true}).waitFor();
    assert.equal(await suggested.getByRole("link",{name:"Ho-Oh",exact:true}).count(),0);
    await suggested.getByText("Lý do ghép đội",{exact:true}).click();
    await suggested.getByText(/^Eon Red bổ trợ đồng minh hệ (Siêu|Rồng)\.$/).waitFor();
    await suggested.getByText(/^Eon Blue bổ trợ đồng minh hệ (Siêu|Rồng)\.$/).waitFor();
    await teamFilter.fill("Điện");
    const koko=suggested.filter({has:page.getByRole("link",{name:"Tapu Koko",exact:true}),hasNot:page.locator(".roster-loan")});
    await koko.getByText("Hệ chung: Điện.",{exact:true}).waitFor();
    await koko.getByText("Lý do ghép đội",{exact:true}).click();
    await koko.getByText("Electric Terrain bổ trợ đồng minh hệ Điện.",{exact:true}).first().waitFor();
    await teamFilter.fill("Earth Devil");
    const earthDevil=suggested.getByRole("link",{name:"Quái vật lòng đất",exact:true});
    await earthDevil.waitFor();
    await teamFilter.fill("Quai vat long dat");
    await earthDevil.click();
    await page.getByRole("heading",{name:"Quái vật lòng đất",exact:true}).waitFor();
    const bodyTypes=page.locator(".detail-head");
    await bodyTypes.getByText("Đất",{exact:true}).waitFor();
    await bodyTypes.getByText("Lửa",{exact:true}).waitFor();
    await bodyTypes.getByText("Hệ đã xác nhận",{exact:true}).waitFor();
    await page.getByRole("button",{name:"Nguồn & phiên bản",exact:true}).click();
    await page.getByText("Tên nguồn · Overlord Earth Devil",{exact:true}).waitFor();
    await page.goto(origin + "/#dex/source-25-33");
    await page.getByRole("heading",{name:"Overlord Crystal Onix",exact:true}).waitFor();
    await bodyTypes.getByText("Nham",{exact:true}).waitFor();

    await page.getByRole("link",{name:"Xếp hạng đội hình",exact:true}).click();
    const standings=page.getByRole("table",{name:"Bảng điểm vòng tròn",exact:true});
    await standings.waitFor();
    assert.equal(await standings.locator("tbody tr").count(),31);
    await standings.locator("tbody tr").first().getByRole("link",{name:"Miraidon",exact:true}).waitFor();
    await standings.getByRole("link",{name:"Quái vật biển cả",exact:true}).waitFor();
    await standings.getByRole("link",{name:"Vua Tháp Pha Lê",exact:true}).waitFor();
    const points=await standings.locator("tbody tr td:nth-child(3)").allTextContents();
    const numbers=points.map(value=>Number(value.replace(/\D/g,"")));
    assert.deepEqual(numbers,[...numbers].sort((a,b)=>b-a));
    const catalogRequest="**/catalog/2.0.json";
    await page.route(catalogRequest,async route=>{
      const response=await route.fetch();
      const catalog=await response.json();
      const sample=catalog.profiles.find(profile=>profile.id==="source-25-11");
      catalog.profiles.push({...sample,id:"browser-new-profile",name:"Pokémon kiểm thử mới",aliases:[],types:["Lửa"]});
      await route.fulfill({response,json:catalog});
    });
    await page.getByRole("button",{name:"Chạy lại benchmark",exact:true}).click();
    await page.getByRole("progressbar",{name:"Tiến độ benchmark"}).waitFor();
    await page.getByRole("status").filter({hasText:"Đã cập nhật bảng xếp hạng."}).waitFor();
    await standings.getByRole("link",{name:"Pokémon kiểm thử mới",exact:true}).waitFor();
    await page.reload();
    await standings.getByRole("link",{name:"Pokémon kiểm thử mới",exact:true}).waitFor();
    await page.getByRole("link",{name:"Xem lý do ghép đội",exact:true}).click();
    await page.getByText("92 Pokémon · 31 đội · 1 lượt mượn",{exact:true}).waitFor();
    await page.unroute(catalogRequest);
    await page.reload();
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

    await page.getByRole("link", { name: "Lập đội" }).click();
    await page.getByLabel("Vị trí 1").selectOption("arceus");
    assert.equal(await page.getByLabel("Vị trí 1").locator('option[value="arceus-bc"]').count(),0);
    await page.getByLabel("Vị trí 2").selectOption("source-25-01");
    await page.getByLabel("Vị trí 3").selectOption("source-25-05");
    await page.getByRole("alert").filter({hasText:"Ceruledge và Armarouge"}).waitFor();

    await page.getByRole("link", { name: "Mô phỏng trận đấu" }).click();
    await page.getByText(/mô phỏng 3v3 nghiên cứu/).waitFor();
    await page.getByLabel("So sánh cùng seed").selectOption("g10-source");
    await page.getByLabel("Vị trí 1").first().selectOption("mega-necrozma");
    await page.getByLabel("Số trận").fill("3");
    await page.getByRole("button", { name: "Chạy mô phỏng" }).click();
    await page.getByText("COMPLETED · 6/6 trận").waitFor();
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
    assert.equal(storedJob.result.comparison.profile,"g10-source");
    await page.getByLabel("Replay theo hồ sơ").selectOption("compare");
    await page.getByText(/Nhật ký trận và thay đổi chỉ số/).click();
    await page.getByText(/damage-calculation/).first().waitFor();
    await page.getByLabel("Phạm vi log").selectOption("all");
    const download=page.waitForEvent("download");
    await page.getByRole("button",{name:"Tải trace JSON"}).click();
    assert.equal((await download).suggestedFilename(),"combat-trace.json");

    await page.reload();
    await page.getByRole("heading", { name: /^Lượt 1 / }).waitFor();
    await page.getByRole("button", { name: "Tiếp" }).click();
    await page.getByRole("heading", { name: /^Lượt 2 / }).waitFor();

    await page.getByText("Nâng cao",{exact:true}).click();
    await page.getByRole("link", { name: "Tối ưu đội chính thức" }).click();
    await page.getByText(/còn thiếu coverage/).waitFor();
    await page.getByRole("link", { name: "Benchmark lưu trữ",exact:true }).click();
    await page.getByText(/Bảng xếp hạng v4.1 chính thức chưa mở/).waitFor();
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

    await page.goto(origin + "/#experimental-ranking");
    await page.getByRole("heading",{name:"Xếp hạng thử nghiệm",exact:true}).waitFor();
    await page.getByRole("heading",{name:"Phân đội 17 Pokémon",exact:true}).waitFor();
    await page.getByText("6 đội · 17 Pokémon · 1 lượt mượn thành viên.",{exact:true}).waitFor();
    const synergyTable=page.getByRole("table").filter({has:page.getByRole("columnheader",{name:"Hiệp đồng trong đội"})});
    assert.equal(await synergyTable.locator("tbody tr").count(),6);
    await page.getByText("Mượn Archaludon từ đội 1",{exact:true}).waitFor();
    await synergyTable.getByRole("row").filter({hasText:/Mega Necrozma.*Nhật thực.*Nguyệt thực/}).getByText(/Prism Armor/).waitFor();
    await page.getByText("Đối chứng đóng góp khi giữ nguyên hai đồng đội",{exact:true}).click();
    await page.getByRole("heading",{name:"Giữ Miraidon · Koraidon",exact:true}).waitFor();
    await page.getByRole("button",{name:"Chỉ theo điểm"}).click();
    await page.getByText("Mượn Arceus Sáng Thế từ đội 2",{exact:true}).waitFor();
    await page.getByRole("button",{name:"Toàn bộ tổ hợp"}).click();
    await page.getByRole("heading",{name:"Vòng tròn 680 đội",exact:true}).waitFor();
    await page.getByText(/461.720 trận · 1.358 trận mỗi đội/).waitFor();
    const league=page.getByRole("table").filter({has:page.getByRole("columnheader",{name:"Điểm",exact:true})});
    assert.equal(await league.locator("tbody tr").count(),24);
    await page.getByLabel("Lọc theo Pokémon").fill("Necrozma");
    assert.match(await league.locator("tbody tr").first().innerText(),/Necrozma/);
    await page.getByRole("button",{name:"Trang sau"}).click();
    await page.getByRole("link",{name:"Tải bảng điểm JSON"}).waitFor();
    await page.getByRole("button",{name:"Các nghiên cứu đối chứng"}).click();
    await page.getByLabel("Hồ sơ xếp hạng").selectOption("release-g10");
    await page.getByLabel("Đội xem đối đầu").selectOption("galar");
    await page.getByRole("heading",{name:"Đối đầu của Galar"}).waitFor();
    assert.equal(await page.getByText("Coverage chưa đủ",{exact:true}).count(),6);
    await page.getByLabel("Phạm vi xếp hạng").selectOption("screen");
    await page.getByLabel("Lọc theo Pokémon").fill("Necrozma");
    await page.getByRole("button",{name:"Trang sau"}).click();
    await page.getByText(/chưa tách được sức mạnh riêng/).waitFor();
    await page.getByRole("heading",{name:"Hiệp đồng có đối chứng"}).waitFor();
    await page.getByRole("link",{name:"Benchmark v4.0 lưu trữ"}).click();
    await page.getByRole("heading",{name:"Xếp hạng lưu trữ v4.0",exact:true}).waitFor();
    await page.goto(origin + "/#experimental-optimizer");
    await page.getByLabel("Số đội tối đa").fill("5");
    const locks=page.getByRole("group",{name:"Giữ thành viên"});
    await locks.getByLabel("Eternatus",{exact:true}).check();
    await page.getByRole("button",{name:"Chạy thử nghiệm"}).click();
    await page.getByRole("heading",{name:"Kết quả thử nghiệm"}).waitFor();
    const researchDownload=page.waitForEvent("download");
    await page.getByRole("button",{name:"Tải kết quả JSON"}).click();
    const chunks=[];
    for await (const chunk of await (await researchDownload).createReadStream()) chunks.push(chunk);
    const computed=JSON.parse(Buffer.concat(chunks).toString());
    const {searchTeams}=await import("../apps/web/app/research/unified/team-search.ts");
    const directSearch=searchTeams(data.profiles,{mode:"optimize",locked:["eternatus"],opponents:["paldea","galar","arceus"],
      compared:[["mega-necrozma","necrozma-sun","necrozma-moon"],["zacian","zamazenta","eternatus"]],
      profiles:["reference-v41"],policies:[["tactical","tactical"]],seed:0,seedCount:8,limit:5},()=>{});
    assert.deepEqual(computed,JSON.parse(JSON.stringify(directSearch)));
    await page.goto(origin + "/#experimental-sweep");
    await page.getByText(/8.160 trận dự kiến/).waitFor();
    await page.getByLabel("Số seed").fill("64");
    await page.getByText(/vượt giới hạn/).waitFor();
    assert(await page.getByRole("button",{name:"Chạy thử nghiệm"}).isDisabled());
    await page.getByLabel("Số seed").fill("2");
    const beforeSweep=Date.now();
    await page.getByRole("button",{name:"Chạy thử nghiệm"}).click();
    await page.getByRole("heading",{name:"Kết quả thử nghiệm"}).waitFor({timeout:60000});
    await page.getByText(/680\/680 đội/).waitFor();
    console.log(`Sweep 8,160 games in ${Date.now()-beforeSweep} ms`);
    await page.goto(origin + "/#team-comparison");
    await page.getByRole("button",{name:"Chạy thử nghiệm"}).click();
    await page.getByText(/Chênh B − A/).waitFor();
    await page.goto(origin + "/#game-evidence");
    const input=page.getByLabel("Tệp quan sát JSON");
    await input.setInputFiles({name:"test.json",mimeType:"application/json",buffer:Buffer.from('{"schema":9}')});
    await page.getByRole("alert").filter({hasText:"schema 1"}).waitFor();
    const testRow={id:"control",source:"synthetic:test",rule:"AR6.03",type:"mark",
      context:{gameVersion:"fixture",teams:"fixture",statsAndGear:"fixture",conditions:"fixture",skill:"Void",capture:"fixture"},
      observed:{timing:"after-cast"}};
    await input.setInputFiles({name:"test-valid.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({schema:1,records:[testRow]}))});
    await page.getByRole("status").filter({hasText:"1 quan sát hợp lệ"}).waitFor();
    await page.getByText("control · AR6.03",{exact:true}).click();
    assert.equal(await page.getByText("Trùng quan sát",{exact:true}).count(),2);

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
    await page.goto(origin + "/#roster");
    await page.getByRole("heading",{name:"Phân đội Pokémon",exact:true}).waitFor();
    await teamFilter.fill("ho-oh");
    await page.getByRole("link",{name:"Ho-Oh",exact:true}).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(origin + "/#experimental-sweep");
    await page.getByRole("heading",{name:"Quét đội hình thử nghiệm",exact:true}).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(origin + "/#team-rank");
    await standings.waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole("button", { name: "Đổi giao diện" }).click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    assert.deepEqual(errors, []);
    assert.deepEqual(apiRequests, []);
    console.log("Browser checks passed: PvP rule search and citations, Necrozma stats and skills, presets, branches, paired Worker replay and trace export, Experimental Ranking, evidence import, official gates, audit migration, mobile, no API.");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
