import csv
import io
import os
import secrets
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.responses import FileResponse, PlainTextResponse
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field

from packages.combat_engine.engine import ASSUMPTIONS, VERSION as ENGINE, validate_teams
from packages.combat_engine.moves import MOVES, SOURCE_SECTIONS
from packages.combat_engine.optimizer import optimize
from .catalog import SOURCE, STATS
from .database import VERSION, catalog, connect, profiles
from .jobs import public_job

app = FastAPI(title="Pokeland Legends Lab", version=VERSION, docs_url=None, redoc_url=None,
              openapi_url=None)


class Simulation(BaseModel):
    model_config = ConfigDict(extra="forbid")
    left: list[str] = Field(min_length=1, max_length=3)
    right: list[str] = Field(min_length=1, max_length=3)
    count: int = Field(ge=1, le=1000, default=1)
    seed: int = Field(ge=0, le=2**32 - 1, default=1000)
    scale: float = Field(ge=.2, le=.9, default=.6)
    mode: Literal["research", "strict"] = "research"
    strategy: Literal["balanced", "defensive", "focus"] = "balanced"


class Optimization(BaseModel):
    model_config = ConfigDict(extra="forbid")
    opponents: list[str] = Field(min_length=3, max_length=3)
    locked: list[str] = Field(max_length=3, default_factory=list)
    seed: int = Field(ge=0, le=2**32 - 1, default=1000)
    scale: float = Field(ge=.2, le=.9, default=.6)


class Review(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    state: Literal["OPEN", "REVIEWED"]
    note: str = Field(min_length=1, max_length=1000)
    revision: int = Field(ge=0)


@app.get("/api/health")
def health():
    with connect() as con:
        version = con.execute("SELECT version FROM source_documents WHERE version=%s", (VERSION,)).fetchone()
    if not version:
        raise HTTPException(503, "Chưa nhập dữ liệu nguồn.")
    return {"status": "ok", "dataVersion": VERSION, "engineVersion": ENGINE}


@app.get("/api/catalog")
def get_catalog():
    with connect() as con:
        response = catalog(con)
        metrics = con.execute("SELECT COALESCE(sum(completed),0) AS battles FROM simulation_runs "
                              "WHERE status='COMPLETED'").fetchone()
    response.update(metrics)
    response["engine"] = {"version": ENGINE, "assumptions": ASSUMPTIONS,
                          "profiles": {key: {"source": SOURCE_SECTIONS[key],
                                             "moves": [m.name for m in moves]}
                                       for key, moves in MOVES.items()}}
    return response


@app.get("/api/source")
def source():
    return FileResponse(SOURCE, media_type="text/markdown; charset=utf-8", filename=SOURCE.name)


@app.get("/api/sections/{section}")
def section(section: str):
    with connect() as con:
        row = con.execute("SELECT payload FROM source_sections WHERE id=%s AND version=%s",
                          (section, VERSION)).fetchone()
    if not row:
        raise HTTPException(404, "Không tìm thấy mục nguồn.")
    return row["payload"]


@app.get("/api/history")
def history():
    with connect() as con:
        return list(con.execute("SELECT * FROM change_history ORDER BY id DESC LIMIT 100"))


@app.get("/api/export.csv")
def export_csv():
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(("id", "name", "stage", *STATS, "bst", "source_line"))
    with connect() as con:
        for p in profiles(con):
            writer.writerow((p["id"], p["name"], p["stage"], *p["stats"].values(), p["bst"],
                             p["statsSource"]["line"]))
    return PlainTextResponse(output.getvalue(), media_type="text/csv",
                             headers={"Content-Disposition": 'attachment; filename="profiles.csv"'})


@app.patch("/api/audit/{issue_id}")
def review_issue(issue_id: str, body: Review, authorization: Annotated[str | None, Header()] = None):
    token = os.environ.get("POKELAND_ADMIN_TOKEN")
    if not token or not authorization or not secrets.compare_digest(
        authorization.encode(), f"Bearer {token}".encode()
    ):
        raise HTTPException(401, "Thiếu quyền quản trị.")
    with connect() as con:
        before = con.execute("SELECT review_state, review_note, revision FROM audit_issues "
                             "WHERE version=%s AND id=%s FOR UPDATE", (VERSION, issue_id)).fetchone()
        if not before:
            raise HTTPException(404, "Không tìm thấy vấn đề.")
        if before["revision"] != body.revision:
            raise HTTPException(409, "Phiên bản đã thay đổi. Tải lại dữ liệu.")
        after = con.execute("UPDATE audit_issues SET review_state=%s, review_note=%s, revision=revision+1 "
                            "WHERE version=%s AND id=%s RETURNING review_state,review_note,revision",
                            (body.state, body.note, VERSION, issue_id)).fetchone()
        con.execute("INSERT INTO change_history(version,entity,entity_id,previous,current) "
                    "VALUES (%s,'audit',%s,%s,%s)", (VERSION, issue_id, Jsonb(before), Jsonb(after)))
    return after


@app.post("/api/simulations", status_code=202)
def enqueue(request: Simulation):
    with connect() as con:
        by_id = {p["id"]: p for p in profiles(con)}
        try:
            validate_teams([by_id[i] for i in request.left], [by_id[i] for i in request.right], request.mode)
        except KeyError:
            raise HTTPException(422, "Hồ sơ không tồn tại.")
        except ValueError as exc:
            raise HTTPException(422, str(exc))
        con.execute("SELECT pg_advisory_xact_lock(18002)")
        active = con.execute("SELECT count(*) AS n FROM simulation_runs WHERE status IN ('QUEUED','RUNNING')").fetchone()
        if active["n"] >= 8:
            raise HTTPException(429, "Hàng đợi đã đầy.")
        data = {**request.model_dump(), "engineVersion": ENGINE}
        job = con.execute("INSERT INTO simulation_runs(id,version,status,request) "
                          "VALUES (%s,%s,'QUEUED',%s) RETURNING *", (uuid4(), VERSION, Jsonb(data))).fetchone()
    return public_job(job)


@app.get("/api/simulations")
def list_jobs(limit: Annotated[int, Query(ge=1, le=50)] = 20):
    with connect() as con:
        rows = con.execute("SELECT id, status, completed, request, created_at, updated_at, version "
                           "FROM simulation_runs ORDER BY created_at DESC LIMIT %s", (limit,))
        return [public_job(r) for r in rows]


@app.get("/api/simulations/{job_id}")
def get_job(job_id: UUID):
    with connect() as con:
        row = con.execute("SELECT * FROM simulation_runs WHERE id=%s", (job_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Không tìm thấy lần chạy.")
    return public_job(row)


@app.delete("/api/simulations/{job_id}")
def cancel_job(job_id: UUID):
    with connect() as con:
        row = con.execute("UPDATE simulation_runs SET status='CANCELLED', updated_at=now() "
                          "WHERE id=%s AND status IN ('QUEUED','RUNNING') RETURNING id", (job_id,)).fetchone()
    if not row:
        raise HTTPException(409, "Lần chạy đã kết thúc hoặc không tồn tại.")
    return {"status": "CANCELLED"}


@app.post("/api/optimizer")
def optimize_teams(body: Optimization):
    with connect() as con:
        candidates = profiles(con)
    try:
        result = optimize(candidates, body.opponents, body.locked, body.seed, body.scale)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    return {**result, "engineVersion": ENGINE, "version": VERSION, "seed": body.seed,
            "scale": body.scale, "assumptions": ASSUMPTIONS}
