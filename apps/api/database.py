import os
from pathlib import Path

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

from .catalog import STATS, load

VERSION = "1.8"
ROOT = Path(__file__).resolve().parents[2]


def connect():
    return psycopg.connect(os.environ["DATABASE_URL"], row_factory=dict_row, connect_timeout=4)


def import_source(data):
    version = data["version"]
    with connect() as con:
        con.execute("SELECT pg_advisory_xact_lock(18001)")
        for path in sorted((ROOT / "database/migrations").glob("*.sql")):
            con.execute(path.read_text())
        existing = con.execute("SELECT sha256 FROM source_documents WHERE version=%s", (version,)).fetchone()
        if existing:
            if existing["sha256"] != data["sha256"]:
                raise ValueError("Nội dung nguồn đã đổi. Cần tạo phiên bản dữ liệu mới.")
            return False
        con.execute("INSERT INTO source_documents VALUES (%s,%s,%s)",
                    (version, data["file"], data["sha256"]))
        for profile in data["profiles"]:
            payload = {key: value for key, value in profile.items()
                       if key not in ("skills", "stats", "bst", "calculatedBst", "statsSource")}
            con.execute("INSERT INTO profiles VALUES (%s,%s,%s,%s,%s,%s)",
                        (version, profile["id"], profile["name"], profile["stage"],
                         profile["identity"], Jsonb(payload)))
            con.execute("INSERT INTO base_stats VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
                        (version, profile["id"], *(profile["stats"][key] for key in STATS),
                         profile["bst"], profile["calculatedBst"], Jsonb(profile["statsSource"])))
            for position, skill in enumerate(profile["skills"]):
                con.execute("INSERT INTO skills VALUES (%s,%s,%s,%s,%s)",
                            (version, skill["id"], profile["id"], position, Jsonb(skill)))
        for table, key in (("source_sections", "sections"), ("combat_rules", "rules"), ("audit_issues", "issues")):
            with con.cursor() as cursor:
                cursor.executemany(f"INSERT INTO {table} (version,id,payload) VALUES (%s,%s,%s)",
                                   [(version, row["id"], Jsonb(row)) for row in data[key]])
        con.execute("INSERT INTO change_history(version,entity,entity_id,current) VALUES (%s,'source',%s,%s)",
                    (version, version, Jsonb({"profiles": len(data["profiles"]), "sha256": data["sha256"]})))
    return True


def profiles(con):
    sql = """
        SELECT p.payload, s.*, COALESCE(k.rows, '[]'::jsonb) AS skills
        FROM profiles p JOIN base_stats s ON p.version=s.version AND p.id=s.profile_id
        LEFT JOIN LATERAL (
          SELECT jsonb_agg(payload ORDER BY position) AS rows FROM skills
          WHERE version=p.version AND profile_id=p.id
        ) k ON true
        WHERE p.version=%s
        ORDER BY (p.payload->'source'->>'line')::int
    """
    return [{**r["payload"], "stats": {key: r[key] for key in STATS}, "bst": r["bst"],
             "calculatedBst": r["calculated_bst"], "statsSource": r["source"], "skills": r["skills"]}
            for r in con.execute(sql, (VERSION,))]


def catalog(con):
    document = con.execute("SELECT * FROM source_documents WHERE version=%s", (VERSION,)).fetchone()
    issues = [{**row["payload"], "state": row["review_state"], "note": row["review_note"],
               "revision": row["revision"]}
              for row in con.execute("SELECT * FROM audit_issues WHERE version=%s ORDER BY id", (VERSION,))]
    return {**document, "profiles": profiles(con), "issues": issues,
            "rules": [r["payload"] for r in con.execute(
                "SELECT payload FROM combat_rules WHERE version=%s ORDER BY (payload->'source'->>'line')::int", (VERSION,))]}


def cli():
    import argparse
    import json
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--export", choices=("json", "md"))
    args = parser.parse_args()
    if args.export:
        from .catalog import SOURCE
        if args.export == "md":
            print(SOURCE.read_text(), end="")
        else:
            with connect() as con:
                print(json.dumps(catalog(con), ensure_ascii=False, indent=2))
        return
    data = load()
    changed = import_source(data) if not args.dry_run else False
    print(json.dumps({"dryRun": args.dry_run, "inserted": changed, "sha256": data["sha256"],
                      "profiles": len(data["profiles"]), "sections": len(data["sections"]),
                      "skills": sum(len(p["skills"]) for p in data["profiles"]),
                      "issues": len(data["issues"])}))


if __name__ == "__main__":
    cli()
