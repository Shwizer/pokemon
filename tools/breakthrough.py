"""Read the 18 verified slot tables and join them to exact base profile sections."""
import hashlib
import re

from .catalog import SOURCE, TYPES, cells, fold, skill

SOURCE_PATH = SOURCE.with_name("Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md")
# These fallbacks are the names printed in the base slots. Same-name upgrades remain distinct.
BASE_FALLBACK = {
    4: {0: "Suicune"}, 8: {2: "Safeguard"},
    10: {1: "Iron Tail", 2: "Thunderbolt", 4: "Flash Cannon"},
    12: {2: "Ion Deluge"}, 14: {0: "Aura Break"},
    15: {1: "Dark Pulse", 2: "Tailwind", 3: "Air Cutter", 4: "Hurricane"},
    17: {3: "Invisible Kick"}, 18: {1: "Cross Chop", 2: "Air Slash"},
}
SLOTS = ["Đặc tính", "Skill 1", "Skill 2", "Skill 3", "Nộ"]
# Each override points to a later confirmation that takes priority over the transcribed effects.
RESOLUTION_CODES = {
    (1, 0): ["RQ3"], (1, 4): ["RQ2"],
    (2, 0, 1): ["JI2"], (2, 0, 2): ["JI1"],
    (3, 0): ["XE2", "XE3"], (3, 1, 1): ["XE3"], (3, 2, 2): ["XE1"], (3, 4, 2): ["XE4"],
    (4, 2, 1): ["SU3"], (4, 4, 1): ["SU3"],
    (5, 0): ["TB1"], (5, 2): ["TB2", "TB3"], (6, 4): ["MX3"],
    (7, 0): ["DR1"], (7, 2): ["DR2"], (8, 4, 2): ["HO1", "HO2"],
    (9, 0): ["YV1", "YV2"], (9, 4): ["YV4"], (10, 0): ["DI1", "DI2", "DI3"],
    (11, 0): ["ZE3", "ZE4"], (11, 1, 2): ["ZE1"], (11, 3, 2): ["ZE2"],
    (12, 0): ["RA1", "RA2"], (14, 1): ["ZY1"], (15, 0): ["TO1"],
    (16, 0): ["MA2"], (16, 2): ["MA3"], (16, 3): ["MA3"], (16, 4, 1): ["MA1"],
    (17, 0): ["PH1", "PH2", "PH3"], (17, 1, 2): ["PH1", "PH2"],
    (18, 0): ["KA1", "KA2", "KA4"],
}


def ref(section, line, status="DOCUMENTED"):
    return {"document": "breakthrough", "section": str(section), "line": line,
            "version": "1.0", "updated": "2026-11-28", "status": status}


def normalized_name(name):
    name = re.sub(r"\s*\([^()]*\)", "", name).strip()
    return fold(re.sub(r" [PXY]$", "", name))


def resolve_entry(name, branch, bullets):
    exact = [entry for entry in bullets if fold(entry[1]) == fold(name)]
    if len(exact) == 1:
        return exact[0]
    key = normalized_name(name)
    candidates = [(i, label, body) for i, label, body in bullets if normalized_name(label) == key]
    if len(candidates) > 1:
        suffix = "PXY"[branch - 1]
        candidates = [(i, label, body) for i, label, body in candidates if label.endswith(" " + name.rsplit(" ", 1)[-1]) or label.endswith(" " + suffix)]
    if len(candidates) != 1:
        raise ValueError(f"Unmatched branch {name!r}, choice {branch}: {candidates}")
    return candidates[0]


def integrate(data):
    raw = SOURCE_PATH.read_bytes()
    lines = raw.decode("utf-8").splitlines()
    headings = {int(m[1]): i for i, line in enumerate(lines) if (m := re.match(r"^## (\d+)\. ", line))}
    if sorted(headings) != list(range(1, 23)):
        raise ValueError("Expected breakthrough sections 1–22")
    data["documents"] = {
        "base": {"filename": SOURCE.name, "version": "1.9", "sha256": data["sha256"]},
        "breakthrough": {"filename": SOURCE_PATH.name, "version": "1.0",
                         "sha256": hashlib.sha256(raw).hexdigest()},
    }
    sections = []
    confirmations = {}
    for n, start in headings.items():
        end = headings.get(n + 1, len(lines))
        sections.append({"id": str(n), "title": lines[start][3:],
                         "body": "\n".join(lines[start:end]).strip(), "source": ref(n, start + 1)})
        if n >= 20:
            for i in range(start, end):
                if not lines[i].startswith("- "):
                    continue
                description = lines[i][2:].replace("**", "")
                if n == 21 and description.startswith("Người dùng xác nhận dữ liệu"):
                    continue
                rule = {"id": f"bt-{i+1}", "description": description,
                        "source": ref(n, i + 1, "USER_CONFIRMED")}
                data["rules"].append(rule)
                code = re.match(r"([A-Z]+\d+)\s*(?=[:—])", description)
                if code:
                    confirmations[code[1]] = rule
                elif description.startswith("Tia Băng Cực Lạnh gây Băng Giá"):
                    confirmations["SU3"] = rule
                elif description.startswith("Chính đồng đội hệ Bay"):
                    confirmations["TO1"] = rule
    data["breakthroughSections"] = sections

    by_section = {p["source"]["section"]: p for p in data["profiles"]}
    for n in range(1, 19):
        start, end = headings[n], headings[n + 1]
        source_line = next(i for i in range(start, end) if lines[i].startswith("Nền"))
        section = re.search(r"\bmục (\d+(?:\.\d+)?)", lines[source_line])[1]
        p = by_section[section]
        types = re.search(r"\bhệ (?:cơ thể )?([\wÀ-ỹ]+(?:/[\wÀ-ỹ]+)?)", lines[source_line], re.I)
        if types and all(t in TYPES for t in types[1].split("/")):
            p["types"] = types[1].split("/")
            p["typeSource"] = confirmations["MX2"]["source"] if n == 6 else ref(n, source_line + 1)
        if n == 6:
            p["name"] = "Dark Mewtwo X"
            p["aliases"].append("Shadow Mewtwo X")
            p["identity"] = "USER_CONFIRMED"
        table = [(i, cells(lines[i])) for i in range(start, end) if lines[i].startswith("| ")]
        rows = [(i, row) for i, row in table if row[0].startswith(tuple(SLOTS))]
        image_start = next(i for i in range(start, end) if lines[i].startswith("### Dữ liệu"))
        image_end = next(i for i in range(image_start + 1, end) if lines[i].startswith("### "))
        bullets = []
        for i in range(image_start + 1, image_end):
            if not lines[i].startswith("- "):
                continue
            parts = re.split(r"(?<=\. )(?=Zen Headbutt:)", lines[i][2:])
            for part in parts:
                match = re.match(r"(?:\*\*)?(.*?):(?:\*\*)?\s*(.*)", part)
                if match:
                    label, body = match.groups()
                    label = re.sub(r"\s*\(lv\.1\)$", "", label.split(" – ")[-1], flags=re.I)
                    label = label.split(",")[0]
                    bullets.append((i, label, body))
        if [row[0].split(" (")[0] for _, row in rows] != SLOTS:
            raise ValueError(f"Invalid breakthrough slots for {p['id']}")
        slots = []
        for slot, (row_line, row) in enumerate(rows):
            choices = []
            fallback_name = BASE_FALLBACK.get(n, {}).get(slot)
            for index, name in enumerate(row[1:], 1):
                if name == "—" or "không đột phá)" in name:
                    continue
                i, _, desc = resolve_entry(name, index, bullets)
                # The opening metadata has a known schema (comma list or pipe columns).
                meta = re.sub(r"\([^()]*\)", "", desc)
                meta = re.split(r";|\.(?=\s)", meta, 1)[0].replace("|", ",")
                meta = re.sub(r"\bHệ\s+|\buy lực(?: skill)?\s*:?\s*", "", meta, flags=re.I)
                meta = re.sub(r"(?<=\w)-(DAM|CRIT)", r", \1", meta)
                meta = re.sub(r"^Nham\b", "Đá", meta)
                category = "ability" if slot == 0 else "rage" if slot == 4 else "active"
                entry = skill(name, meta, desc, lines[i], ref(n, i + 1), category)
                if n == 2 and name == "Zen Headbutt":
                    entry.update(type="Siêu", target="Đơn thể", damageKind="CRIT", power=80)
                if category != "ability":
                    explicit_damage = re.search(r"(?:sát thương|\bST)\s+(DAM|CRIT)\b|\bhệ [\wÀ-ỹ]+\s+(DAM|CRIT)\b", desc, re.I)
                    if not entry["damageKind"] and explicit_damage:
                        entry["damageKind"] = next(v.upper() for v in explicit_damage.groups() if v)
                    cd = re.search(r"\bCD(?: skill)?\s*[:=]?\s*(\d+)", desc, re.I)
                    if cd:
                        entry["cooldown"] = int(cd[1])
                codes = RESOLUTION_CODES.get((n, slot), []) + RESOLUTION_CODES.get((n, slot, index), [])
                entry.update(id=f"{p['id']}-bt-{slot}-{index}", branch=index, resolutions=[confirmations[c] for c in codes])
                choices.append(entry)
            base = next((item for item in p["skills"] if fallback_name and
                         normalized_name(item["name"]) == normalized_name(fallback_name)), None)
            if not choices and not base:
                raise ValueError(f"No base fallback for {p['id']} at {SLOTS[slot]} ({fallback_name})")
            slots.append({"label": SLOTS[slot], "choices": choices, "baseSkillId": base["id"] if base else None,
                          "source": ref(n, row_line + 1, "USER_CONFIRMED")})
        p["breakthrough"] = {"title": sections[n - 1]["title"], "slots": slots,
                             "source": sections[n - 1]["source"]}
        fallback_ids = {slot["baseSkillId"] for slot in slots if not slot["choices"]}
        applicable = [item for item in p["skills"] if item["id"] in fallback_ids
                      or item["category"] not in ("ability", "active", "rage")]
        applicable.extend(entry for slot in slots for entry in slot["choices"])
        p["mentions"] = sorted({tag for item in applicable for tag in item["mentions"]})
    for base_rule in data["rules"]:
        if base_rule["source"]["document"] != "base":
            continue
        text = base_rule["description"]
        if re.search(r"Tuyết mất khi Unova", text):
            base_rule["resolution"] = confirmations["C4"]
        elif "Thu Hồi" in text and "chưa xác nhận" in text:
            base_rule["resolution"] = confirmations["C5"]
    for p in data["profiles"]:
        for base_skill in p["skills"]:
            if re.search(r"\bST Thu Hồi\b", base_skill["description"], re.I):
                base_skill["resolutions"] = [confirmations["C5"]]
    resolved_profiles = {p["id"] for p in data["profiles"] if p.get("types")}
    data["issues"] = [i for i in data["issues"] if not
                       (i["id"].startswith("types-") and i["profile"] in resolved_profiles)
                       and i["id"] != "identity-source-25-64"]

    # Surface known conflict decisions alongside the historical notes that triggered them.
    for base_rule in data["rules"]:
        if resolution := base_rule.get("resolution"):
            data["issues"].append({"id": f"priority-{base_rule['id']}", "severity": "INFORMATIONAL",
                "profile": None, "title": "Quy tắc lịch sử đã có xác nhận mới",
                "original": base_rule["description"], "source": base_rule["source"], "resolution": resolution,
                "proposal": "Dùng hồ sơ Đột phá v1.0 cho quy tắc hiện hành.",
                "analysisImpact": "Cập nhật cách đọc kỹ năng và hiệp đồng.", "simulationImpact": "Chỉ dùng để tra cứu.",
                "state": "RESOLVED", "note": None, "revision": 0})
    seen = set()
    for p in data["profiles"]:
        for slot in p.get("breakthrough", {}).get("slots", []):
            for entry in slot["choices"]:
                for resolution in entry["resolutions"]:
                    if resolution["id"] in seen:
                        continue
                    seen.add(resolution["id"])
                    data["issues"].append({"id": f"priority-{resolution['id']}", "severity": "INFORMATIONAL",
                        "profile": p["id"], "title": f"{p['name']} · {resolution['description'].split(':')[0].split(' — ')[0]}",
                        "original": entry["original"], "source": entry["source"], "resolution": resolution,
                        "proposal": "Dùng xác nhận hiện hành khi tra cứu bản đột phá.",
                        "analysisImpact": "Giữ mô tả gốc để đối chiếu.", "simulationImpact": "Nhánh chỉ dùng để tra cứu.",
                        "state": "RESOLVED", "note": None, "revision": 0})
    return data
