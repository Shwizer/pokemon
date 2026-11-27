import math
import time
from datetime import datetime
from uuid import UUID

from psycopg.types.json import Jsonb

from packages.combat_engine.engine import ASSUMPTIONS, VERSION as ENGINE, simulate
from .database import VERSION, connect, profiles


def interval(wins, count):
    z = 1.96
    proportion = wins / count
    midpoint = proportion + z*z/(2*count)
    margin = z * math.sqrt(proportion*(1-proportion)/count + z*z/(4*count**2))
    divisor = 1 + z*z/count
    return [max(0, (midpoint-margin)/divisor), min(1, (midpoint+margin)/divisor)]


def public_job(row):
    return {key: str(value) if isinstance(value, (UUID, datetime)) else value
            for key, value in row.items()}


def claim():
    with connect() as con:
        return con.execute("""
            UPDATE simulation_runs SET status='RUNNING', updated_at=now()
            WHERE id=(
                SELECT id FROM simulation_runs
                WHERE status='QUEUED' OR (status='RUNNING' AND updated_at < now()-interval '5 minutes')
                ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT 1
            ) RETURNING *
        """).fetchone()


def run(job):
    request = job["request"]
    with connect() as con:
        by_id = {p["id"]: p for p in profiles(con)}
    left = [by_id[key] for key in request["left"]]
    right = [by_id[key] for key in request["right"]]
    counts = {"left": 0, "right": 0, "draw": 0}
    sums = {}
    example = None
    actions = 0
    for i in range(request["count"]):
        result = simulate(left, right, seed=request["seed"] + i, scale=request["scale"],
                          strategy=request["strategy"], trace=i == 0)
        counts[result["winner"]] += 1
        actions += result["actions"]
        for key, values in result["totals"].items():
            total = sums.setdefault(key, dict.fromkeys(values, 0))
            for stat, amount in values.items():
                total[stat] += amount
        if i == 0:
            example = result
        if (i + 1) % 20 == 0 or i + 1 == request["count"]:
            with connect() as con:
                updated = con.execute("""
                    UPDATE simulation_runs SET completed=%s, updated_at=now()
                    WHERE id=%s AND status='RUNNING'
                """, (i + 1, job["id"])).rowcount
            if not updated:
                return
    count = request["count"]
    summary = {"counts": counts, "example": example, "actionsMean": actions/count,
               "meanTotals": {key: {stat: value/count for stat, value in values.items()}
                              for key, values in sums.items()},
               "leftWinInterval": interval(counts["left"], count),
               "dataVersion": VERSION, "engineVersion": ENGINE, "assumptions": ASSUMPTIONS}
    with connect() as con:
        con.execute("UPDATE simulation_runs SET status='COMPLETED', result=%s, updated_at=now() "
                    "WHERE id=%s AND status='RUNNING'", (Jsonb(summary), job["id"]))


def main():
    while True:
        job = claim()
        if not job:
            time.sleep(.5)
            continue
        try:
            run(job)
        except Exception:
            import logging
            logging.exception("Simulation job failed")
            with connect() as con:
                con.execute("UPDATE simulation_runs SET status='FAILED', error=%s, updated_at=now() "
                            "WHERE id=%s AND status='RUNNING'", ("Lỗi khi xử lý mô phỏng.", job["id"]))


if __name__ == "__main__":
    main()
