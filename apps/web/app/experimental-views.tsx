"use client";

import { useEffect, useState } from "react";
import { Heading } from "./catalog-views";
import { number, type Catalog } from "./data";
import type { ExperimentalRanking } from "./research/unified/experimental";
import { importGameEvidence } from "./research/unified/evidence";
import { mechanicProfiles, profileId, referenceProfile, type ProfileId } from "./research/unified/profiles";

const prefix=process.env.NEXT_PUBLIC_BASE_PATH??"";
const pct=(value:number)=>`${number(100*value)}%`;
const band=(values:number[])=>values.map(pct).join(" – ");

export function ExperimentalRankingView({data}:{data:Catalog}) {
  const [ranking,setRanking]=useState<ExperimentalRanking>();
  const [problem,setProblem]=useState("");
  const [selected,setSelected]=useState<ProfileId>(referenceProfile);
  const [team,setTeam]=useState<string>("paldea");
  useEffect(()=>{
    const controller=new AbortController();
    fetch(`${prefix}/catalog/experimental-ranking-v4.json`,{signal:controller.signal}).then(response=>{
      if (!response.ok) throw new Error("Không tải được dữ liệu thử nghiệm.");
      return response.json() as Promise<ExperimentalRanking>;
    }).then(report=>{
      if (report.version!==1||report.official!==false) throw new Error("Phiên bản dữ liệu thử nghiệm không hợp lệ.");
      setRanking(report);
    }).catch((error:Error)=>{if (error.name!=="AbortError") setProblem(error.message);});
    return ()=>controller.abort();
  },[]);
  const profile=ranking?.profiles.find(row=>row.profile===selected);
  const selectedTeam=ranking?.ranges.find(row=>row.team===team);
  const metadata=mechanicProfiles[selected];
  const comparisons=ranking?.comparisons.slice().sort((a,b)=>b.flipRate-a.flipRate);
  return <><Heading title="Xếp hạng lưu trữ v4.0" description="Kết quả mô phỏng nghiên cứu theo từng hồ sơ cơ chế."/>
    <p className="notice">Cả sáu đội còn cơ chế chưa xác minh. Thứ hạng dưới đây phụ thuộc vào các giả thuyết được thử. Ranking và Global Sweep chính thức vẫn khóa.</p>
    {problem&&<p role="alert">{problem}</p>}
    {!ranking&&!problem&&<p role="status">Đang tải đối chứng…</p>}
    {ranking&&profile&&selectedTeam&&<>
      <section className="panel pad spaced">
        <div className="split">
          <label className="field">Hồ sơ xếp hạng<select value={selected} onChange={e=>setSelected(profileId(e.target.value))}>
            {ranking.profiles.map(row=><option key={row.profile} value={row.profile}>{mechanicProfiles[row.profile].label}</option>)}
          </select></label>
          <label className="field">Đội xem matchup<select value={team} onChange={e=>setTeam(e.target.value)}>
            {ranking.ranges.map(row=><option key={row.team}>{row.team}</option>)}
          </select></label>
        </div>
        <p>{metadata.assumptions} <span className="muted">{metadata.source}</span></p>
        <p className="muted">{number(profile.games)} trận/hồ sơ · {ranking.seeds.length} seed · chéo AI và đảo bên. Khoảng mẫu 95% gộp theo seed. Khoảng giữa các hồ sơ đo riêng mức nhạy với giả thuyết.</p>
        <div className="table-wrap"><table><thead><tr><th>Đội</th><th>Hạng</th><th>Thắng</th><th>Khoảng mẫu 95%</th><th>Khoảng hạng qua hồ sơ</th><th>Khoảng thắng qua hồ sơ</th><th>Bằng chứng game</th></tr></thead>
          <tbody>{profile.ranked.map(row=>{
            const range=ranking.ranges.find(item=>item.team===row.team)!;
            return <tr key={row.team}><td>{row.team}</td><td>{row.rank}</td><td>{pct(row.winRate)}</td><td>{band(row.sampling95)}</td>
              <td>{range.rank.join(" – ")}</td><td>{band(range.winRate)}</td><td>Coverage chưa đủ</td></tr>;
          })}</tbody>
        </table></div>
      </section>
      <section className="panel pad spaced">
        <h2>Matchup · {team}</h2>
        <div className="table-wrap"><table><thead><tr><th>Đối thủ</th><th>Thắng</th><th>Khoảng mẫu 95%</th><th>Khoảng qua hồ sơ</th><th>Khuynh hướng mô hình</th></tr></thead>
          <tbody>{selectedTeam.matches.map(row=>{
            const match=profile.matchups[`${team}/${row.other}`];
            return <tr key={row.other}><td>{row.other}</td><td>{pct(match.winRate)}</td><td>{band(match.sampling95)}</td><td>{band(row.winRate)}</td>
              <td>{match.sampling95[0]>.5?"Thuận lợi theo hồ sơ":match.sampling95[1]<.5?"Bất lợi theo hồ sơ":"Chưa phân biệt được"} · thiếu xác minh game</td></tr>;
          })}</tbody>
        </table></div>
      </section>
      <section className="panel pad spaced">
        <h2>Độ nhạy so với hồ sơ tham chiếu</h2>
        <div className="table-wrap"><table><thead><tr><th>Giả thuyết</th><th>Cặp đổi kết quả</th><th>Khoảng mẫu 95%</th><th>Chênh lệch thắng · {team}</th><th>Mã luật</th></tr></thead>
          <tbody>{comparisons?.map(row=><tr key={row.profile}><td>{mechanicProfiles[row.profile].label}</td><td>{pct(row.flipRate)}</td>
            <td>{band(row.flipSampling95)}</td><td>{number(100*row.teamDeltas[team])} điểm %</td><td>{mechanicProfiles[row.profile].affected.join(", ")}</td></tr>)}</tbody>
        </table></div>
      </section>
      <section className="panel pad spaced">
        <h2>Sử dụng và sống sót của Pokémon</h2>
        <p>Các Pokémon được quan sát trong đội hình cố định. Số liệu cá thể chưa đủ để xếp hạng sức mạnh riêng.</p>
        <div className="table-wrap"><table><thead><tr><th>Pokémon</th><th>Lần xuất hiện</th><th>Sống sót</th><th>Chiêu/lần xuất hiện</th></tr></thead>
          <tbody>{Object.entries(profile.pokemon).map(([id,row])=><tr key={id}><td><a href={`#dex/${id}`}>{data.profiles.find(p=>p.id===id)?.name??id}</a></td>
            <td>{number(row.appearances)}</td><td>{pct(row.survived/row.appearances)}</td><td>{number(row.casts/row.appearances)}</td></tr>)}</tbody>
        </table></div>
        <p><a href={`${prefix}/catalog/experimental-ranking-v4.json`} download>Tải kết quả đầy đủ JSON</a></p>
      </section>
    </>}
  </>;
}

export function GameEvidenceView() {
  const [report,setReport]=useState<ReturnType<typeof importGameEvidence>>();
  const [error,setError]=useState("");
  async function load(file?:File) {
    if (!file) return;
    setReport(undefined);setError("");
    try {
      if (file.size>2_000_000) throw new Error("Tệp vượt quá 2 MB.");
      setReport(importGameEvidence(JSON.parse(await file.text())));
    } catch (error) {setError((error as Error).message);}
  }
  return <><Heading title="Dữ liệu thực chiến" description="Đối chiếu quan sát từ game với dự đoán của từng hồ sơ cơ chế."/>
    <section className="panel pad spaced"><p>Ghi nguồn video, mốc thời gian, chỉ số và trang bị trước khi nhập. Tệp được xử lý trên thiết bị của bạn.</p>
      <div className="actions"><a className="secondary" href={`${prefix}/catalog/game-evidence-v4-template.json`} download>Tải mẫu JSON</a>
        <a className="text-button" href={`${prefix}/catalog/game-validation-v4.md`}>Hướng dẫn đo và điền mẫu</a></div>
      <label className="field">Tệp quan sát JSON<input type="file" accept=".json,application/json" onChange={e=>void load(e.target.files?.[0])}/></label>
      {error&&<p className="notice" role="alert">{error}</p>}
    </section>
    {report&&<section className="panel pad spaced"><h2>Kết quả đối chiếu</h2><p role="status">{report.records.length} quan sát hợp lệ.</p>
      <p className="muted">{report.note}</p>
      {report.records.map(row=><details key={row.id} className="record pad"><summary>{row.id} · {row.rule}</summary>
        <p>Nguồn · {row.source}</p><p>Quan sát · {row.sampling95&&typeof row.observation==="number"?pct(row.observation):String(row.observation)}</p>
        {row.sampling95&&<p>Khoảng mẫu 95% · {band(row.sampling95)}</p>}
        <div className="table-wrap"><table><thead><tr><th>Hồ sơ</th><th>Dự đoán</th><th>Đối chiếu</th></tr></thead>
          <tbody>{row.predictions.map(p=><tr key={p.profile}><td>{mechanicProfiles[p.profile].label}</td>
            <td>{p.predicted===null?"Chưa có mô hình đối chiếu":typeof p.predicted==="number"?row.sampling95?pct(p.predicted):number(p.predicted):p.predicted}</td>
            <td>{p.withinSampling95!==null?p.withinSampling95?"Trong khoảng mẫu":"Ngoài khoảng mẫu":p.matchesCategory!==null?p.matchesCategory?"Trùng quan sát":"Khác quan sát":p.delta!==null?number(p.delta):"—"}</td></tr>)}</tbody>
        </table></div>
      </details>)}
    </section>}
  </>;
}
