import { catalogUrl, equipmentHashUrl, Catalog, Job } from "./data";
import { applyLiveProfile, applyLiveTeams } from "./profile-confirmations";
import { accumulateBatch, type LeagueBatch, type LiveCheckpoint } from "./research/league/live-bench";
import type { LiveTeam, TournamentMode } from "./research/league/live-model";

type Review = {id:string; state:"OPEN"|"REVIEWED"; note:string; revision:number};
type Loadout = {id:string; choices:Record<string, string>};

let dbPromise: Promise<IDBDatabase> | undefined;
function database() {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("pokeland-legends-lab", 2);
    request.onupgradeneeded = () => {
      for (const name of ["jobs", "reviews", "history", "loadouts","live"]) {
        if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name, {keyPath:"id"});
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {db.close();dbPromise=undefined;};
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch(error => {dbPromise=undefined;throw error;});
  return dbPromise;
}

async function read<T>(store: string, id?: string): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const object = db.transaction(store).objectStore(store);
    const request = id === undefined ? object.getAll() : object.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function write<T>(stores: string[], perform: (tx:IDBTransaction, done:(value:T)=>void, fail:(error:Error)=>void)=>void): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, "readwrite");
    let value: T;
    tx.oncomplete = () => resolve(value);
    tx.onabort = () => reject(tx.error ?? new Error("Không thể lưu vào trình duyệt."));
    perform(tx, result=>{value=result;}, error=>{reject(error);tx.abort();});
  });
}

let basePromise: Promise<Omit<Catalog,"battles"|"engine">> | undefined;
export async function loadCatalog(fresh=false): Promise<Catalog> {
  if (!basePromise||fresh) {
    const options={cache:fresh?"no-cache":"default"} as const;
    const pending=Promise.all([fetch(catalogUrl,options),fetch(equipmentHashUrl,options)]).then(async ([response,equipment])=>{
      if (!response.ok) throw new Error(`Không thể tải dữ liệu hồ sơ (${response.status}).`);
      const snapshot:Omit<Catalog,"battles"|"engine">=await response.json();
      const equipmentSha256=equipment.ok?(await equipment.text()).trim():"";
      if (!/^[0-9a-f]{64}$/.test(equipmentSha256)) throw new Error("Không tải được phiên bản tài liệu trang bị.");
      const profiles=snapshot.profiles.map(applyLiveProfile);
      return {...snapshot,equipmentSha256,profiles,teams:applyLiveTeams(snapshot.teams,profiles)};
    });
    basePromise=pending;
    void pending.catch(()=>{if (basePromise===pending) basePromise=undefined;});
  }
  const doc = await basePromise;
  let reviews: Review[] = [], jobs: Job[] = [];
  try {
    [reviews, jobs] = await Promise.all([read<Review[]>("reviews"), read<Job[]>("jobs")]);
  } catch {
    // Static data is still usable if browser storage is unavailable.
  }
  const lookup = new Map(reviews.map(r=>[r.id,r]));
  // Lõi game nạp động để bộ dữ liệu trận (battle-kit.json) không vào gói tải đầu.
  const {GAME_CORE_VERSION,gameCoreNotes,gameCoverage,gameEligibility}=await import("./research/game/adapter");
  const profiles:Catalog["engine"]["profiles"]={}, excluded:Catalog["engine"]["excluded"]={};
  for (const profile of doc.profiles) {
    const reason=gameEligibility(profile);
    if (reason) {excluded[profile.id]=reason;continue;}
    const {source,moves}=gameCoverage(profile);
    profiles[profile.id]={source:profile.source.section,origin:source,moves};
  }
  return {...doc, engine:{version:GAME_CORE_VERSION, assumptions:[...gameCoreNotes],profiles,excluded},
    issues:doc.issues.map(issue=>{
      const saved = lookup.get(`${doc.documents.base.version}:${issue.id}`);
      return {...issue, note:saved?.note??null, revision:saved?.revision??0,
        state:issue.state==="RESOLVED" ? issue.state : saved?.state??issue.state};
    }),
    battles:jobs.filter(j=>j.status==="COMPLETED").reduce((acc, j)=>acc+j.completed,0)};
}

export type SavedTeams={id:"teams"; dataHash:string; engine:string; teams:LiveTeam[];mode?:TournamentMode};
export function readLiveTeams() {return read<SavedTeams|undefined>("live","teams");}
export function readLiveCheckpoint(id:LiveCheckpoint["id"]="benchmark") {return read<LiveCheckpoint|undefined>("live",id);}
export function saveLiveTeams(value:SavedTeams) {
  return write<void>(["live"],tx=>{tx.objectStore("live").put(value);});
}
export function saveLiveCheckpoint(value:LiveCheckpoint) {
  return write<void>(["live"],tx=>{tx.objectStore("live").put(value);});
}
export function discardLiveCheckpoint(runId:string,id:LiveCheckpoint["id"]="benchmark") {
  return write<void>(["live"],tx=>{
    const store=tx.objectStore("live");
    const request=store.get(id);
    request.onsuccess=()=>{if (request.result?.runId===runId) store.delete(id);};
  });
}
export function commitLiveBatch(runId:string,batch:LeagueBatch,activeMs:number,id:LiveCheckpoint["id"]="benchmark") {
  return write<LiveCheckpoint>(["live"],(tx,done,fail)=>{
    const store=tx.objectStore("live");
    const request=store.get(id);
    request.onsuccess=()=>{
      const value=request.result as LiveCheckpoint|undefined;
      if (!value||value.runId!==runId) {fail(new Error("Checkpoint đã bị thay thế hoặc đã hủy."));return;}
      try {
        const result=accumulateBatch(value,batch,activeMs);
        store.put(result);
        done(result);
      } catch (error) {fail(error instanceof Error?error:new Error(String(error)));}
    };
  });
}

export async function listJobs() {
  const rows = await read<Job[]>("jobs");
  return rows.sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,50);
}
export async function getJob(id:string) {
  const row = await read<Job | undefined>("jobs", id);
  if (!row) throw new Error("Thiết bị này chưa có lần chạy đó.");
  return row;
}
export function saveJob(job:Job) {
  return write<Job>(["jobs"], (tx, done) => {tx.objectStore("jobs").put(job);done(job);});
}
export async function getLoadout(id:string) {
  return (await read<Loadout | undefined>("loadouts", id))?.choices ?? {};
}
export function selectBranch(profile:string, slot:string, branch:string) {
  return write<Record<string,string>>(["loadouts"], (tx, done) => {
    const store = tx.objectStore("loadouts");
    const lookup = store.get(profile);
    lookup.onsuccess = () => {
      const choices = {...(lookup.result as Loadout | undefined)?.choices, [slot]:branch};
      store.put({id:profile, choices});
      done(choices);
    };
  });
}
/** Import completed results from the legacy JSON format without overwriting local runs. */
export async function importLegacyReplays(file:File) {
  if (file.size > 32 * 1024 * 1024) throw new Error("Tệp vượt giới hạn 32 MB.");
  const data:unknown = JSON.parse(await file.text());
  if (!data || typeof data !== "object" || !("dataVersion" in data) || data.dataVersion !== "1.8"
      || !("jobs" in data) || !Array.isArray(data.jobs)) {
    throw new Error("Cần tệp JSON xuất từ bản v1.8.");
  }
  const jobs = data.jobs.filter((job): job is Job => {
    if (!job || typeof job !== "object" || job.status !== "COMPLETED" || typeof job.id !== "string"
        || !/^[\da-f-]{32,36}$/i.test(job.id) || typeof job.created_at !== "string"
        || !Number.isInteger(job.completed) || !Number.isInteger(job.request?.count)) return false;
    const events = job.result?.example?.events;
    return job.result?.dataVersion === "1.8" && Array.isArray(events) && events.length > 0
      && Array.isArray(job.result.assumptions) && events.every(event=>
        event && typeof event.actor === "string" && Array.isArray(event.targets)
        && event.targets.every((target: unknown)=>
          target && typeof target==="object" && "id" in target && typeof target.id==="string"
          && "parts" in target && Array.isArray(target.parts) && target.parts.every(p=>p&&typeof p.kind==="string")));
  });
  return write<number>(["jobs"],(tx,done)=>{
    let added=0;
    const store=tx.objectStore("jobs");
    for (const job of jobs) {
      const request=store.get(job.id);
      request.onsuccess=()=>{
        if (!request.result) {store.put(job);added++;}
        done(added);
      };
    }
    done(added);
  });
}
