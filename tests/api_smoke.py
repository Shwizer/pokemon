"""Smoke tests for a disposable running stack, using only the standard library."""
import csv
import io
import json
import os
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ORIGIN = os.environ.get("LAB_URL", "http://127.0.0.1:3000")
TOKEN = os.environ.get("POKELAND_ADMIN_TOKEN")


def send(path, *, method="GET", body=None, token=None, expected=200):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    if body is not None:
        headers["Content-Type"] = "application/json"
    request = Request(ORIGIN + "/api" + path, method=method,
                      data=None if body is None else json.dumps(body).encode(), headers=headers)
    try:
        with urlopen(request, timeout=10) as response:
            assert response.status == expected, response.status
            return response.read()
    except HTTPError as error:
        assert error.code == expected, error.read().decode()
        return error.read()


def lookup(path):
    return json.loads(send(path))


def simulate():
    request = {"left": ["miraidon", "koraidon", "archaludon"],
               "right": ["black-kyurem", "white-kyurem", "unova-kyurem"], "count": 50, "seed": 15000}
    send("/simulations", method="POST", body={**request, "mode": "strict"}, expected=422)
    job = json.loads(send("/simulations", method="POST", body=request, expected=202))
    for _ in range(80):
        job = lookup("/simulations/" + job["id"])
        if job["status"] not in {"QUEUED", "RUNNING"}:
            break
        time.sleep(.15)
    assert job["status"] == "COMPLETED", job["status"]
    assert job["completed"] == 50
    assert sum(job["result"]["counts"].values()) == 50
    assert job["result"]["example"]["events"][0]["turn"] == 1


def review(issue):
    body = {"state": "REVIEWED", "note": "Kiểm thử trên database tách riêng.",
            "revision": issue["revision"]}
    route = "/audit/" + issue["id"]
    send(route, method="PATCH", body=body, expected=401)
    if TOKEN:
        send(route, method="PATCH", body=body, token=TOKEN)
        send(route, method="PATCH", body=body, token=TOKEN, expected=409)
        row = lookup("/history")[0]
        assert row["entity_id"] == issue["id"]
        assert row["previous"]["revision"] == issue["revision"]
        assert row["current"]["review_state"] == "REVIEWED"
        send(route, method="PATCH", body={**body, "state": "OPEN", "revision": issue["revision"] + 1},
             token=TOKEN)


def main():
    assert lookup("/health")["dataVersion"] == "1.8"
    catalog = lookup("/catalog")
    assert len(catalog["profiles"]) == 92
    assert sum(len(p["skills"]) for p in catalog["profiles"]) == 735
    raw = next((Path(__file__).resolve().parents[1] / "data/source").glob("*.md")).read_bytes()
    assert send("/source") == raw
    assert len(list(csv.DictReader(io.StringIO(send("/export.csv").decode())))) == 92
    assert "7.7" in lookup("/sections/19")["body"]
    assert "người dùng" in lookup("/sections/29")["body"]
    review(catalog["issues"][0])
    simulate()
    print("API smoke PASS", "(including authorized review, stale revision and history)" if TOKEN else "")


if __name__ == "__main__":
    main()
