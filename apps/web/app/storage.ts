import { catalogUrl, Catalog, Issue, Job, stats } from "./data";
import { applyProfileConfirmation } from "./profile-confirmations";
import { assumptions, engineProfiles, ENGINE_VERSION } from "./research/engine";

type Review = {id:string; state:"OPEN"|"REVIEWED"; note:string; revision:number};
export type Change = {id:string; entity:"audit"; entity_id:string; version:string; created_at:string;
  previous:Review | null; current:Review};
type Loadout = {id:string; choices:Record<string, string>};

let dbPromise: Promise<IDBDatabase> | undefined;
function database() {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("pokeland-legends-lab", 1);
    request.onupgradeneeded = () => {
      for (const name of ["jobs", "reviews", "history", "loadouts"]) {
        request.result.createObjectStore(name, {keyPath:"id"});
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
    const pending=fetch(catalogUrl,{cache:fresh?"no-cache":"default"}).then(async response => {
      if (!response.ok) throw new Error(`Không thể tải dữ liệu hồ sơ (${response.status}).`);
      const snapshot:Omit<Catalog,"battles"|"engine">=await response.json();
      return {...snapshot,profiles:snapshot.profiles.map(applyProfileConfirmation)};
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
  return {...doc, engine:{version:ENGINE_VERSION, assumptions, profiles:engineProfiles},
    issues:doc.issues.map(issue=>{
      const saved = lookup.get(`${doc.documents.base.version}:${issue.id}`);
      return {...issue, note:saved?.note??null, revision:saved?.revision??0,
        state:issue.state==="RESOLVED" ? issue.state : saved?.state??issue.state};
    }),
    battles:jobs.filter(j=>j.status==="COMPLETED").reduce((acc, j)=>acc+j.completed,0)};
}

export function reviewIssue(version: string, baseVersion:string, issue: Issue, state: Review["state"], note: string) {
  const reviewNote = note.trim();
  if (!reviewNote || reviewNote.length > 1000 || issue.state === "RESOLVED") {
    return Promise.reject(new Error("Chỉ lưu vấn đề đang mở hoặc đã duyệt và lý do từ 1–1.000 ký tự."));
  }
  const id = `${baseVersion}:${issue.id}`;
  return write<Review>(["reviews","history"], (tx, done, fail) => {
    const reviews = tx.objectStore("reviews");
    const lookup = reviews.get(id);
    lookup.onsuccess = () => {
      const previous = lookup.result as Review | undefined;
      if ((previous?.revision ?? 0) !== issue.revision) {
        fail(new Error("Phiên bản đã thay đổi. Tải lại dữ liệu."));
        return;
      }
      const current = {id, state, note:reviewNote, revision:issue.revision + 1};
      reviews.put(current);
      const change: Change = {id:`${id}:${current.revision}`, entity:"audit", entity_id:issue.id,
        version, created_at:new Date().toISOString(), previous:previous??null, current};
      tx.objectStore("history").put(change);
      done(current);
    };
  });
}

export async function history() {
  const rows = await read<Change[]>("history");
  return rows.sort((a,b)=>b.created_at.localeCompare(a.created_at));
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
export function download(name:string, contents:string, type:string) {
  const url = URL.createObjectURL(new Blob([contents], {type}));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
export function exportCsv(data:Catalog) {
  const header = ["id","name","stage",...stats.map(([key])=>key),"bst","source_line"];
  const rows = data.profiles.map(p=>[p.id,p.name,p.stage,...stats.map(([key])=>p.stats[key]),p.bst,p.statsSource.line]);
  download("pokeland-profiles.csv",[header,...rows].map(row=>row.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n"),"text/csv;charset=utf-8");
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
