const assert=require("node:assert/strict");
const {chromium}=require("playwright");

const origin=process.env.LAB_URL??"http://127.0.0.1:3000";
async function checkpoint(page,id="benchmark") {
  return page.evaluate(id=>new Promise((resolve,reject)=>{
    const request=indexedDB.open("pokeland-legends-lab",2);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result;
      const tx=db.transaction("live");
      const read=tx.objectStore("live").get(id);
      read.onsuccess=()=>resolve(read.result);
      read.onerror=()=>reject(read.error);
      tx.oncomplete=()=>db.close();
    };
  }),id);
}

async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:1000}});
    const errors=[],unexpectedRequests=[];
    page.on("pageerror",error=>errors.push(error.message));
    page.on("request",request=>{
      if (/\/api\/|\/catalog\/(?:catalog-league|catalog-teams|team-benchmark|research-ranking|experimental-ranking|round-robin)/.test(request.url())) {
        unexpectedRequests.push(request.url());
      }
    });
    await page.goto(origin);
    await page.getByRole("heading",{name:"Pokeland Legends Lab"}).waitFor();
    await page.getByRole("link",{name:"Pokédex",exact:true}).click();
    const dexTable=page.locator(".table-wrap table");
    await dexTable.locator("tbody tr").first().waitFor();
    const sortHeaders=dexTable.locator("thead th");
    assert.equal(await sortHeaders.nth(0).getAttribute("aria-sort"),"ascending");
    const names=()=>dexTable.locator("tbody tr .profileName").allTextContents();
    const initialNames=await names();
    assert.deepEqual(initialNames,[...initialNames].sort((a,b)=>a.localeCompare(b,"vi")));
    for (const [key,label,index] of [["hp","HP",2],["dam","DAM",3],["crit","CRIT",4],["def","DEF",5],["arm","ARM",6],["speed","Speed",7],["bst","BST",8]]) {
      const button=dexTable.getByRole("button",{name:"Sắp xếp theo "+label,exact:true});
      for (const direction of ["descending","ascending"]) {
        await button.click();
        assert.equal(await sortHeaders.nth(index).getAttribute("aria-sort"),direction);
        assert.equal(await page.getByLabel("Sắp xếp",{exact:true}).inputValue(),key);
        const cells=await dexTable.locator(`tbody tr td:nth-child(${index+1})`).allTextContents();
        const values=cells.filter(s=>s.trim()!=="—").map(Number);
        assert.ok(values.length>1);
        assert.deepEqual(values,[...values].sort((a,b)=>direction==="ascending"?a-b:b-a));
        const missing=cells.indexOf("—");
        if(missing>=0)assert.ok(cells.slice(missing).every(s=>s==="—"));
      }
    }
    await page.getByLabel("Sắp xếp",{exact:true}).selectOption("hp");
    assert.equal(await sortHeaders.nth(2).getAttribute("aria-sort"),"descending");
    await dexTable.getByRole("button",{name:"Sắp xếp theo Pokémon",exact:true}).click();
    assert.equal(await sortHeaders.nth(0).getAttribute("aria-sort"),"ascending");
    assert.deepEqual(await names(),initialNames);
    await dexTable.getByRole("button",{name:"Sắp xếp theo Pokémon",exact:true}).click();
    assert.equal(await sortHeaders.nth(0).getAttribute("aria-sort"),"descending");
    assert.deepEqual(await names(),[...initialNames].sort((a,b)=>b.localeCompare(a,"vi")));
    await page.goto(origin+"/#dex/source-25-46");
    await page.getByRole("heading",{name:"Quái vật biển cả",exact:true}).waitFor();
    await page.locator(".detail-head").getByText(/^Lõi game · (dữ liệu game|kỹ năng repo)$/).waitFor();
    await page.locator(".detail-head").getByText("Băng",{exact:true}).waitFor();
    await page.goto(origin+"/#dex/unown");
    await page.getByRole("heading",{name:"Vua Tháp Pha Lê",exact:true}).waitFor();
    await page.goto(origin+"/#dex/zygarde");
    await page.getByRole("button",{name:"Đột phá v1.0",exact:true}).click();
    await page.getByRole("heading",{name:"Bộ đột phá v1.0",exact:true}).waitFor();
    await page.goto(origin+"/#mechanics/pvp-2/28");
    await page.getByText("Dòng 28",{exact:true}).waitFor();

    await page.getByRole("link",{name:"Quản lý đội hình",exact:true}).click();
    const teams=page.locator(".roster-results section");
    await teams.first().waitFor();
    // Benchmark và Tối ưu chạy trong lõi game: 91 hồ sơ, 31 đội, đội cuối mượn 2 thành viên.
    assert.equal(await teams.count(),31);
    assert.equal(await page.locator(".roster-loan").count(),2);
    await page.getByText(/^91 dạng chạy được trong lõi game game-core-/).waitFor();
    await page.getByRole("button",{name:"Tạo đội",exact:true}).click();
    assert.equal(await teams.count(),32);
    await teams.last().getByRole("button",{name:"Xóa đội",exact:true}).click();
    const first=teams.first();
    await first.getByLabel("Tên đội").fill("Paldea kiểm thử");
    await first.getByRole("checkbox",{name:"Khóa đội khi tối ưu",exact:true}).check();
    const prior=await first.locator("select").evaluateAll(nodes=>nodes.map(node=>node.value));
    await page.getByRole("button",{name:"Tối ưu đội hình",exact:true}).click();
    await page.getByRole("status").filter({hasText:/sàng lọc \d+ phương án, đối chứng \d+/}).waitFor({timeout:60000});
    assert.deepEqual(await first.locator("select").evaluateAll(nodes=>nodes.map(node=>node.value)),prior);

    await page.getByRole("link",{name:"Benchmark & Ranking",exact:true}).click();
    await page.getByText("Chưa benchmark.",{exact:true}).waitFor();
    await page.getByText(/^Lõi game game-core-.*91 Pokémon đủ điều kiện · 31 đội · 465 cặp/).waitFor();
    await page.getByText(/Trận theo mã client game.*Không có trận hòa.*hai trận đảo phe/).waitFor();
    assert.equal(await page.getByRole("table").count(),0);
    const start=page.getByRole("button",{name:"Chạy Benchmark",exact:true});
    const progress=page.getByRole("progressbar",{name:"Tiến độ benchmark"});
    assert.equal(await page.getByLabel("Số trận mỗi cặp").inputValue(),"1000");
    await page.getByLabel("Số trận mỗi cặp").fill("20");
    await page.getByLabel("Số worker").fill("2");
    await start.click();
    await progress.waitFor();
    await page.waitForFunction(()=>{const p=document.querySelector("progress");return p&&p.value>0&&p.value<p.max;});
    await page.getByRole("button",{name:"Tạm dừng",exact:true}).click();
    await page.getByRole("status").filter({hasText:"Đã tạm dừng"}).waitFor();
    const partial=await checkpoint(page);
    assert.ok(partial.completed>0&&partial.completed<9300);
    await page.reload();
    await page.getByRole("button",{name:"Tiếp tục",exact:true}).waitFor();
    assert.equal((await checkpoint(page)).completed,partial.completed);
    await page.getByLabel("Số worker").fill("2");
    await page.getByRole("button",{name:"Tiếp tục",exact:true}).click();
    const complete=page.getByRole("status").filter({hasText:"Benchmark đã hoàn thành."});
    await complete.waitFor({timeout:120000});
    const result=await checkpoint(page);
    assert.equal(result.completed,9300);
    assert.ok(result.done.every(Boolean));
    console.log(`Chromium: 9300 game-core games, two workers, ${Math.round(result.activeMs)} ms active, ${Math.round(result.completed/(result.activeMs/1000))} games/s.`);
    const standings=page.getByRole("table",{name:"Bảng điểm vòng tròn"});
    await standings.waitFor();
    assert.equal(await standings.locator("tbody tr").count(),31);
    const matrix=page.getByRole("table",{name:"Ma trận tỷ lệ thắng"});
    assert.equal(await matrix.getByRole("button").count(),930);
    await matrix.getByRole("button").first().click();
    await page.getByText(/Số lần được ưu tiên khi hòa Speed mở màn/).waitFor();

    await page.getByRole("button",{name:"Cá nhân 1v1",exact:true}).click();
    await page.getByText("Chưa benchmark.",{exact:true}).waitFor();
    assert.equal(await page.getByLabel("Số trận mỗi cặp").inputValue(),"1000");
    await page.getByLabel("Số trận mỗi cặp").fill("2");
    await page.getByLabel("Số worker").fill("2");
    await start.click();
    await complete.waitFor({timeout:120000});
    const solo=await checkpoint(page,"benchmark-solo");
    assert.equal(solo.completed,8190);
    assert.equal(solo.teams.length,91);
    assert.ok(solo.teams.every(team=>team.members.length===1));
    await page.getByRole("heading",{name:"Ranking cá nhân 1v1"}).waitFor();
    assert.equal(await standings.locator("tbody tr").count(),91);
    assert.equal((await checkpoint(page)).runId,result.runId);
    await page.getByRole("button",{name:"Đội hình 3v3",exact:true}).click();
    await standings.waitFor();
    assert.equal(await standings.locator("tbody tr").count(),31);
    await page.getByRole("button",{name:"Cá nhân 1v1",exact:true}).click();
    await page.getByRole("heading",{name:"Ranking cá nhân 1v1"}).waitFor();
    assert.equal((await checkpoint(page,"benchmark-solo")).runId,solo.runId);
    await page.getByRole("button",{name:"Đội hình 3v3",exact:true}).click();
    await standings.waitFor();

    let single;
    for (const workers of ["1","2"]) {
      await page.getByLabel("Số trận mỗi cặp").fill("2");
      await page.getByLabel("Số worker").fill(workers);
      await start.click();
      await complete.waitFor({timeout:120000});
      const state=await checkpoint(page);
      assert.equal(state.completed,930);
      if (workers==="1") single=state.pairs;
      else assert.deepEqual(state.pairs,single);
    }

    const catalogUrl="**/catalog/2.0.json";
    await page.route(catalogUrl,async route=>{
      const response=await route.fetch();
      const catalog=await response.json();
      assert.ok(catalog.profiles.length>0);
      catalog.profiles[0].name+=" · Bản dữ liệu mới";
      await route.fulfill({response,json:catalog});
    });
    await page.reload();
    await page.getByText(/Benchmark đã hết hiệu lực/).waitFor();
    assert.equal(await standings.count(),0);
    await page.unroute(catalogUrl);
    await page.reload();
    await standings.waitFor();
    await page.getByLabel("Số trận mỗi cặp").fill("1000");
    await start.click();
    await page.getByRole("button",{name:"Hủy benchmark",exact:true}).click();
    await page.getByRole("status").filter({hasText:"Đã hủy benchmark."}).waitFor();
    assert.equal(await checkpoint(page),undefined);

    await page.getByRole("link",{name:"Quản lý đội hình",exact:true}).click();
    await page.getByLabel("Chế độ giải").selectOption("custom");
    await teams.first().waitFor();
    while (await teams.count()>2) await teams.last().getByRole("button",{name:"Xóa đội",exact:true}).click();
    await first.getByText("Đạo cụ và khuếch đại",{exact:true}).first().click();
    await first.getByLabel("Đạo cụ",{exact:true}).first().selectOption("ITEM-01");
    await first.getByLabel("Khuếch đại",{exact:true}).first().selectOption("AMP-09");
    await page.getByRole("button",{name:"Chốt đội hình",exact:true}).click();
    await page.getByRole("status").filter({hasText:"Đã chốt đội hình."}).waitFor();
    await page.getByRole("link",{name:"Benchmark & Ranking",exact:true}).click();
    await page.getByText(/Giải đấu tùy chỉnh · AI của game/).waitFor();
    await page.getByLabel("Số trận mỗi cặp").fill("20");
    await start.click();
    await complete.waitFor();
    assert.equal((await checkpoint(page)).completed,20);
    assert.equal(await standings.locator("tbody tr").count(),2);

    await page.getByRole("link",{name:"Mô phỏng trận đấu",exact:true}).click();
    await page.getByLabel("Đội mẫu Đội B").selectOption("galar");
    await page.getByLabel("Số trận (seed, seed+1, …)").fill("50");
    await page.getByRole("button",{name:"Chạy mô phỏng",exact:true}).click();
    await page.getByRole("heading",{name:"Kết quả mô phỏng",exact:true}).waitFor();
    await page.getByText("COMPLETED · 50/50 trận").waitFor();
    await page.getByText(/Hết giới hạn lượt: \d+\/50 trận\./).waitFor();
    await page.getByLabel("Phe công (đi trước khi hòa lượt)").selectOption("1");
    await page.getByLabel("Số trận (seed, seed+1, …)").fill("5");
    await page.getByRole("button",{name:"Chạy mô phỏng",exact:true}).click();
    await page.getByText("COMPLETED · 5/5 trận").waitFor();
    await page.getByText(/Phe công: Đội B/).first().waitFor();
    await page.getByLabel("Phe công (đi trước khi hòa lượt)").selectOption("0");
    const pro=page.getByRole("checkbox",{name:/^Pro của hồ sơ/});
    assert.equal(await pro.isChecked(),false);
    await page.getByText(/^Pro tắt/).first().waitFor();
    await pro.check();
    await page.getByRole("button",{name:"Chạy mô phỏng",exact:true}).click();
    await page.getByText(/^Pro bật .*Sword of Fairy King/).first().waitFor();
    await pro.uncheck();
    await page.getByLabel("Đạo cụ",{exact:true}).first().selectOption("ITEM-17");
    await page.getByRole("button",{name:"Chạy mô phỏng",exact:true}).click();
    await page.getByText(/Đạo cụ .*Power-Storage Dragon Claw/).first().waitFor();
    await page.getByRole("button",{name:"Xem replay mẫu"}).click();
    await page.getByRole("button",{name:"Tiếp",exact:true}).click();
    await page.getByRole("heading",{name:/^Lượt 2 /}).waitFor();
    await page.reload();
    await page.getByRole("heading",{name:/^Lượt 1 /}).waitFor();

    if (process.env.LEGACY_REPLAYS) {
      await page.goto(origin+"/#settings");
      await page.getByLabel("Chọn tệp sao lưu v1.8").setInputFiles(process.env.LEGACY_REPLAYS);
      await page.getByRole("status").filter({hasText:"Đã nhập 2 replay."}).waitFor();
    }
    await page.setViewportSize({width:390,height:844});
    await page.goto(origin+"/#team-rank");
    await page.getByRole("heading",{name:"Benchmark & Ranking",exact:true}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.getByRole("button",{name:"Mở điều hướng",exact:true}).click();
    await page.getByRole("link",{name:"Quản lý đội hình",exact:true}).click();
    await page.getByRole("heading",{name:"Quản lý đội hình",exact:true}).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    assert.deepEqual(unexpectedRequests,[]);
    const fallback=await browser.newPage();
    await fallback.addInitScript(()=>{
      const NativeWorker=Worker;
      window.workerAttempts=0;
      window.Worker=class extends NativeWorker {
        constructor(...args) {
          if (++window.workerAttempts===2) throw new Error("Single-worker environment");
          super(...args);
        }
      };
    });
    await fallback.goto(origin+"/#team-rank");
    await fallback.getByText("Chưa benchmark.",{exact:true}).waitFor();
    await fallback.getByLabel("Số trận mỗi cặp").fill("2");
    await fallback.getByLabel("Số worker").fill("2");
    await fallback.getByRole("button",{name:"Chạy Benchmark",exact:true}).click();
    await fallback.getByRole("status").filter({hasText:"Benchmark đã hoàn thành."}).waitFor({timeout:120000});
    assert.equal(await fallback.evaluate(()=>window.workerAttempts),3);
    assert.equal((await checkpoint(fallback)).completed,930);
    console.log("Browser passed: catalog, locked game-core optimizer, 9300 game-core games with pause and reload, worker equivalence and fallback, matrix, stale data, custom tournament with gear, equipped replay, mobile and no API.");
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
