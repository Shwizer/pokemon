"""Apply sourced PvP rulings on top of the base and breakthrough data."""
import hashlib
import re

from .catalog import SOURCE, STATS, cells

PVP_SOURCE = SOURCE.with_name("Pokeland_Legends_Co_che_PvP_v2.0.md")
PVP_VERSION = "2.0"
STATUS = {
    "Xác nhận": "USER_CONFIRMED",
    "Xác nhận theo diễn giải đã chốt": "USER_CONFIRMED",
    "Xác nhận đã sửa": "USER_CONFIRMED",
    "Một phần / mô hình": "PARTIAL_MODEL",
    "Mô hình": "MODEL",
    "Suy ra từ quy tắc nền": "INFERRED",
}

# Existing four presets stay first so saved numeric Team Builder links still work.
TEAMS = {
    "Tam Long Paldea": ("paldea", ["miraidon", "koraidon", "archaludon"], ["P3", "P4", "P5"]),
    "Tam Long Unova": ("unova", ["black-kyurem", "white-kyurem", "unova-kyurem"], ["U1", "U2", "U3"]),
    "Tam Vương Galar": ("galar", ["zacian", "zamazenta", "eternatus"], ["GA1", "GA2", "GA6"]),
    "Tam Thần Necrozma": ("necrozma", ["mega-necrozma", "necrozma-sun", "necrozma-moon"], ["N2", "N5", "N15"]),
    "Song Thần Zygarde": ("zygarde", ["zygarde-flare", "zygarde", "archaludon"], ["Z1", "Z2", "Z4"]),
    "Arceus Sáng Thế": ("arceus", ["arceus", "source-25-24", "source-25-15"], ["AR5", "AR8", "AR10"]),
}

# Section tables 5–13 and 20–23 do not mark the ultimate. It is the skill mapped to the pet's SkillType 4 skill (1000 rage)
# in the 2024-09-14 client, and Flash Cannon for Archaludon, which exists only in the source documents.
RAGE_SKILLS = (
    "arceus-5", "white-kyurem-5", "black-kyurem-5", "unova-kyurem-7", "zacian-6", "zamazenta-6", "eternatus-4",
    "miraidon-6", "koraidon-7", "archaludon-8", "darkrai-8", "unown-12", "zygarde-flare-13", "zygarde-8",
)
# Keys are stable skill IDs; a ruling appears on each affected skill without replacing its original text.
SKILL_RULES = {
    "miraidon-2": "P3", "miraidon-7": "P8", "miraidon-8": "P4", "miraidon-11": "P5",
    "koraidon-2": "P6", "koraidon-5": "P2", "koraidon-6": "P2", "koraidon-7": "P2",
    "koraidon-8": "P8", "koraidon-9": "P4", "koraidon-12": "P5", "archaludon-8": "P7",
    "zygarde-flare-1": "Z3 Z8", "zygarde-flare-2": "Z1", "zygarde-flare-3": "Z2",
    "zygarde-flare-12": "Z5 Z8", "zygarde-flare-14": "Z6", "zygarde-3": "Z4",
    "zygarde-bt-4-1": "Z7",
    "white-kyurem-6": "U1 U2", "black-kyurem-6": "U1 U2",
    "white-kyurem-7": "U4 U5", "black-kyurem-7": "U4 U5",
    "unova-kyurem-2": "U2 U3", "unova-kyurem-3": "U6", "unova-kyurem-7": "U7",
    "zacian-2": "GA5", "zamazenta-4": "GA7", "zamazenta-5": "GA7",
    "zamazenta-11": "GA1", "eternatus-6": "GA4", "eternatus-7": "GA1 GA2 GA3 GA6 GA8",
    "arceus-3": "AR3 AR5", "arceus-5": "AR4 AR5 AR6", "arceus-8": "AR2 AR12",
    "arceus-9": "AR1", "arceus-10": "AR7", "source-25-24-1": "AR8 AR9 AR10 AR11",
    "source-25-24-8": "AR10", "mega-necrozma-1": "N10", "mega-necrozma-6": "N2 N3 N15",
    "necrozma-sun-1": "N2 N15", "necrozma-moon-1": "N2 N15",
    "necrozma-sun-2": "N4 N5 N6 N14", "necrozma-moon-2": "N4 N5 N6 N14",
    "necrozma-sun-6": "N9", "necrozma-moon-6": "N9", "necrozma-moon-7": "N7",
    "necrozma-sun-7": "N8 N11 N12 N13",
}

PROFILE_RULES = {"miraidon": "P1", "koraidon": "P1"}

AUDIT_RULINGS = {
    "review-03": ("GA1", "Tách nguồn kế thừa thành lớp độc lập; kiểm tra phạm vi từng nguồn."),
    "review-04": ("U2", "Overclocking trước, Unova lấy chỉ số tại thời điểm kế thừa."),
    "review-06": ("N5", "Khóa Tuyệt Kỹ 3 hiệp. Xem thêm N4/N14 cho cộng và hết hạn tầng."),
    "review-07": ("N6", "Photon Geyser Nguyệt thực dùng CRIT."),
    "stage-necrozma-moon": ("N1", "Cấp thường đã được xác nhận."),
}


def reference(section, line, status="DOCUMENTED"):
    return {"document": "mechanics", "section": str(section), "line": line,
            "version": PVP_VERSION, "updated": "2026-11-28", "status": status}


def load_pvp():
    raw = PVP_SOURCE.read_bytes()
    lines = raw.decode("utf-8").splitlines()
    headings = {int(m[1]): i for i, line in enumerate(lines) if (m := re.match(r"^## (\d+)\. ", line))}
    if list(headings) != list(range(1, 13)):
        raise ValueError("Expected PvP sections 1–12")
    sections = []
    rules = {}
    for number, start in headings.items():
        end = headings.get(number + 1, len(lines))
        sections.append({"id": str(number), "title": lines[start][3:], "source": reference(number, start + 1),
                         "body": "\n".join(lines[start:end]).strip()})
        for i in range(start, end):
            match = re.match(r"^\| ((?:GA|AR|[GPZUN])\d+) \| (.*?) \| (.*) \|$", lines[i])
            if not match:
                continue
            code, status, description = match.groups()
            if code in rules:
                raise ValueError(f"Duplicate ruling {code}")
            rules[code] = {"id": f"pvp-{code}", "code": code, "description": description,
                           "source": reference(number, i + 1, STATUS[status])}
    expected = {f"{key}{n}" for key, count in (("G", 10), ("P", 8), ("Z", 8), ("U", 7),
                ("GA", 8), ("AR", 12), ("N", 15)) for n in range(1, count+1)}
    if set(rules) != expected:
        raise ValueError(f"Unexpected ruling codes: {set(rules) ^ expected}")
    return raw, lines, headings, sections, rules


def apply_stat_updates(profiles, lines, start, end, rule):
    ids = {"Mega Necrozma": "mega-necrozma", "Necrozma Nhật thực": "necrozma-sun",
           "Necrozma Nguyệt thực": "necrozma-moon"}
    seen = set()
    for line in range(start, end):
        if not lines[line].startswith("| "):
            continue
        row = cells(lines[line])
        if len(row) != 9 or row[0] not in ids:
            continue
        p = profiles[ids[row[0]]]
        seen.add(row[0])
        original = p["stats"]
        updated = dict(zip(STATS, map(int, row[2:8]), strict=True))
        bst = sum(updated.values())
        # Check the source table against the stated round-half-up calculation.
        if bst != int(row[8]) or any((value * 12 + 5) // 10 != updated[k] for k, value in original.items()):
            raise ValueError(f"PvP N1 stat update does not reconcile: {row[0]}")
        source = reference("8.1", line + 1, "USER_CONFIRMED")
        p.update({"stats": updated, "bst": bst, "calculatedBst": bst, "statsSource": source,
                  "types": row[1].split("/"), "typeSource": source, "stage": "Mega" if p["id"] == "mega-necrozma" else "Thường",
                  "stageSource": rule["source"], "identity": "USER_CONFIRMED",
                  "previousStats": {"values": original, "bst": p["bst"], "source": p["statsSource"]},
                  "mechanicsRules": [rule]})
    if seen != set(ids):
        raise ValueError("Expected N1 to revise exactly three forms")


def apply_presets(profiles, lines, start, end, rules):
    by_name = {}
    for line in range(start, end):
        if not lines[line].startswith("| "):
            continue
        row = cells(lines[line])
        if len(row) != 4 or row[0] not in TEAMS:
            continue
        name = row[0]
        key, ids, codes = TEAMS[name]
        members = [profiles[i] for i in ids]
        bst = sum(p["bst"] for p in members)
        resonant = sum(p["resonant"] for p in members)
        if bst != int(row[2]) or resonant != int(row[3]):
            raise ValueError(f"PvP preset does not reconcile: {name}")
        by_name[name] = {"id": key, "name": name, "ids": ids,
                         "bst": bst, "resonant": resonant, "source": reference(9, line + 1),
                         "rules": [rules[code] for code in codes]}
    if set(by_name) != set(TEAMS):
        raise ValueError("Expected all six PvP presets")
    return [by_name[name] for name in TEAMS]


def integrate_pvp(data):
    raw, lines, headings, sections, rules = load_pvp()
    # The current roster keeps the CH form. Historical source documents retain both entries.
    data["profiles"] = [p for p in data["profiles"] if p["id"] != "arceus-bc"]
    data["issues"] = [i for i in data["issues"] if i["profile"] != "arceus-bc" and i["id"] != "review-01"]
    profiles = {p["id"]: p for p in data["profiles"]}
    data.update(version=PVP_VERSION, mechanicsSections=sections)
    data["documents"]["mechanics"] = {"filename": PVP_SOURCE.name, "version": PVP_VERSION,
                                       "sha256": hashlib.sha256(raw).hexdigest()}
    data["rules"].extend(rules.values())
    apply_stat_updates(profiles, lines, headings[8], headings[9], rules["N1"])
    data["teams"] = apply_presets(profiles, lines, headings[9], headings[10], rules)

    skills = {}
    for profile in profiles.values():
        if codes := PROFILE_RULES.get(profile["id"]):
            profile["mechanicsRules"] = [rules[code] for code in codes.split()]
        for item in profile["skills"]:
            skills[item["id"]] = item
            if item["category"] == "resonance":
                item.setdefault("resolutions", []).insert(0, rules["G8"])
        for slot in profile.get("breakthrough", {}).get("slots", []):
            skills.update((item["id"], item) for item in slot["choices"])
    for key, codes in SKILL_RULES.items():
        item = skills[key]
        item["resolutions"] = [rules[code] for code in codes.split()] + item.get("resolutions", [])
    for key in RAGE_SKILLS:
        skills[key]["category"] = "rage"
    for key, damage in (("necrozma-sun-2", "DAM"), ("necrozma-moon-2", "CRIT")):
        skills[key].update(type="Không thuộc tính", target="AOE", power=50, damageKind=damage)

    for item in data["rules"]:
        if item["source"]["document"] != "base":
            continue
        description = item["description"]
        if "chủ sở hữu gục" in description and "Resonant Power" in description:
            item["resolution"] = rules["G8"]
        elif "Nộ" in description and "max 90 %" in description:
            item["resolution"] = rules["G6"]

    for issue in data["issues"]:
        if issue["id"] in AUDIT_RULINGS:
            code, proposal = AUDIT_RULINGS[issue["id"]]
            issue.update(state="RESOLVED", resolution=rules[code], proposal=proposal)

    line = next(i for i in range(headings[12], len(lines)) if lines[i].startswith("Hai thông tin"))
    identity_rule = {"id": "pvp-devil-forms", "description": lines[line], "source": reference(12, line + 1, "DOCUMENTED")}
    data["rules"].append(identity_rule)
    for key, species in (("source-25-35", "Groudon"), ("source-25-46", "Kyogre")):
        profiles[key]["aliases"].append(species)
        profiles[key]["mechanicsRules"] = [identity_rule]
    return data
