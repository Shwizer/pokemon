"""Source parser for the table, subsection and bullet formats in document v1.9."""
import hashlib
import re
import unicodedata
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1] / "data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md"
STATS = ("hp", "dam", "crit", "def", "arm", "speed")
KEY = ("arceus", "white-kyurem", "black-kyurem", "unova-kyurem", "zacian",
       "zamazenta", "eternatus", "miraidon", "koraidon", "archaludon", "darkrai",
       "unown", "zygarde-flare", "zygarde", "mega-necrozma", "necrozma-sun", "necrozma-moon")
CORE = (4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 20, 21, 22, 23, 27, 28, 29)
TYPES = ("Không thuộc tính", "không hệ", "Thường", "Lửa", "Nước", "Điện", "Cỏ", "Băng",
         "Đánh", "Độc", "Đất", "Bay", "Siêu", "Sâu", "Đá", "Hồn", "Rồng", "Ác", "Thép", "Yêu", "∞")
TARGETS = {"đơn": "Đơn thể", "đơn thể": "Đơn thể", "toàn thể": "AOE",
           "quần thể": "AOE", "nhóm": "AOE", "bản thân": "Bản thân"}
ELEMENT_KIND = re.compile(rf"^({'|'.join(TYPES)}|Nham) (DAM|CRIT)$")
# A skill header without its own colon: "Name (Element, target, power, …)" listed with other skills in one bullet.
LISTED = re.compile(rf"(?:^|(?<=\. )|(?<=, )|(?<= và ))(?P<name>[^():;,.]{{1,60}}?) "
                    rf"\((?P<meta>(?:{'|'.join(TYPES)}|Nham),\s*(?:đơn|Quần thể|bản thân)\s*,\s*\d+[^()]*)\)")
MECHANICS = {
    "harvest": r"Harvest|Gặt Hái|Thu hoạch|Hành Quyết|Lưỡi Hái|Thu Hồi",
    "shield": r"hộ thuẫn|khiên",
    "armor": r"Giáp Nặng",
    "control": r"Đóng băng|Tê liệt|Choáng|\bNgủ\b|khống chế",
    "healing": r"hồi HP|hồi máu|hút máu|hút HP",
    "seal": r"phong ấn|khóa Nộ|khóa tuyệt",
    "anti-heal": r"bại huyết|chảy máu|đảo hồi",
    "bypass": r"(?:bỏ qua|xuyên|xóa).{0,50}(?:Hồn Hộ Vệ|hộ thuẫn|khiên)",
}
NAME_FIXES = {7: "Suicune", 68: "Tapu Bulu", 15: "Ho-Oh"}
IDENTITY = {17, 33, 35, 45, 46, 64}
UPPER = {"ho oh": "Ho-Oh", "tapu koko": "Tapu Koko", "raikou": "Raikou"}


def fold(value):
    return "".join(c for c in unicodedata.normalize("NFD", value.lower().replace("đ", "d"))
                   if unicodedata.category(c) != "Mn")


def cells(line):
    return [cell.strip() for cell in line.strip().strip("|").split("|")]


def as_number(value):
    return int(value) if value.isdecimal() else None


def mentions(body):
    return [key for key, pattern in MECHANICS.items() if re.search(pattern, body, re.I)]


def reference(section, line, status="DOCUMENTED"):
    return {"section": section, "line": line, "version": "1.9",
            "updated": "2026-11-28", "document": "base", "status": status}


def skill(name, meta, body, original, source, label=None):
    clean = name.replace("**", "").strip()
    # "Nham" is the source's other name for Đá; "Lửa DAM" gives element and damage kind in one field.
    pieces = [piece for part in re.split(r"[,/]", meta) for piece in ELEMENT_KIND.sub(r"\1,\2", part.strip()).split(",")]
    pieces = ["Đá" if piece == "Nham" else piece for piece in pieces]
    element = next((t for t in TYPES if any(p.casefold() == t.casefold() for p in pieces)), None)
    target = next((TARGETS[p.lower()] for p in pieces if p.lower() in TARGETS), None)
    power = next((int(p) for p in pieces if p.isdecimal()), None) if target else None
    cooldown = re.search(r"\bCD\s*(\d+)|[Hh]ồi chiêu (\d+) lượt", meta + " " + body)
    category = label or ("ability" if "đặc tính" in clean.lower() else
                         "rage" if " — Nộ" in clean else
                         "resonance" if clean == "Resonant Power" else
                         "passive" if "bị động" in meta.lower() else "active")
    kind = next((p for p in pieces if p in ("DAM", "CRIT")), None)
    return {
        "name": clean, "category": category, "type": element, "target": target,
        "power": power, "damageKind": kind,
        "cooldown": int(next(g for g in cooldown.groups() if g)) if cooldown else None,
        "proSlot": None, "metadata": meta, "description": body.strip(),
        "original": original, "source": source, "mentions": mentions(body),
        "execution": "DOCUMENTATION_ONLY",
    }


def split_pro(value):
    """Pro entries of one bullet, each with the number of separators found inside its own parentheses."""
    first, *rest = re.split(r"(;\s+(?=[\w“])|,\s+(?=[A-ZÀ-Ỹ][\w .-]+\s*\())", value)
    items = [[first, 0]]
    for separator, part in zip(rest[::2], rest[1::2]):
        if items[-1][0].count("(") > items[-1][0].count(")"):
            items[-1] = [items[-1][0] + separator + part, items[-1][1] + 1]
        else:
            items.append([part, 0])
    return items


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", fold(name)).strip("-")


def skill_headers(value, inline):
    """Skill headers in one bullet with their bodies, in source order.

    Headers joined by "," or "và" share the description that follows the last one; a header closed by "."
    has none. `listed` marks the headers that have no colon of their own.
    """
    found = {match.start(): (match, False) for match in inline.finditer(value)}
    for match in LISTED.finditer(value):
        # A listed name may be the tail of an inline header that starts earlier; that header already covers it.
        if not any(other.start() <= match.start() < other.end() for other, _ in found.values()):
            found[match.start()] = (match, not value[match.end():].startswith(":"))
    ordered = [found[start] for start in sorted(found)]
    headers, body = [], ""
    for position in range(len(ordered) - 1, -1, -1):
        match, listed = ordered[position]
        stop = ordered[position + 1][0].start() if position + 1 < len(ordered) else len(value)
        rest = value[match.end():stop]
        if not listed:
            body = rest.removeprefix(":").rstrip(". ")
        elif rest not in (", ", " và "):
            body = ""
        headers.append((match, listed or match.re is LISTED, body))
    return headers[::-1]


def extract_skills(lines, start, end, section):
    data = []
    heading = ""
    in_table = False
    inline = re.compile(
        r"(?:^|(?<=\. ))(?P<name>[^():;]{1,115}?) \((?P<meta>[^()\n]+)\)\s*:\s*"
    )
    for index in range(start, end):
        original = lines[index]
        if original.startswith("### "):
            heading = original.casefold()
        if original.startswith("|"):
            row = cells(original)
            if row[0] == "Kỹ năng":
                in_table = True
                continue
            if in_table and len(row) == 3 and not row[0].startswith("---"):
                category = None
                if row[0] == "Prism Armor (Bị) — đặc tính" or "đặc tính" in heading and not data:
                    category = "ability"
                data.append(skill(*row, original, reference(section, index + 1), category))
            continue
        in_table = False
        if not original.startswith("- "):
            continue
        value = original[2:]
        ref = reference(section, index + 1)
        if section.startswith("25."):
            # Several source bullets contain multiple skills; retain the full line on each record.
            starts = skill_headers(value, inline)
            if value.startswith("Đặc tính "):
                name, _, desc = value.removeprefix("Đặc tính ").partition(":")
                data.append(skill(name, "", desc, original, ref, "ability"))
            elif value.startswith("Pro ") or value.startswith("Pro:"):
                pro = re.split(r"\. (?:Skill phụ|CH:|Cấp |Hướng:|Tên |Resonant Power)", value, maxsplit=1)[0]
                for item, joined in split_pro(re.sub(r"^Pro[: ]+", "", pro)):
                    title = item.split(" (", 1)[0].strip(" .")
                    if title and len(title) < 100:
                        data.append(skill(title, "", item, original, ref, "pro") | {"joined": joined})
                starts = [header for header in starts if "Skill phụ" in header[0]["name"]]
            if not value.startswith("Đặc tính "):
                for match, recovered, body in starts:
                    name = match["name"].strip()
                    prefix = next((p for p in ("Nộ dự kiến ", "Nộ ", "Skill phụ dự kiến ", "Skill phụ ")
                                   if name.startswith(p)), "")
                    label = "rage" if prefix.startswith("Nộ") else "dynamax" if prefix else "active"
                    if name.startswith(("Hướng:", "Pro", "+")):
                        continue
                    source = reference(section, index + 1, "INFERRED" if "dự kiến" in prefix else "DOCUMENTED")
                    data.append(skill(name.removeprefix(prefix), match["meta"], body, original, source, label))
                    if recovered:
                        data[-1]["recovered"] = True
        elif "đặc tính" in heading and value.startswith("**") and ":**" in value:
            title, desc = value.split(":**", 1)
            data.append(skill(title, "", desc, original, ref, "ability-component"))
    return data


def load(path=SOURCE):
    raw = Path(path).read_bytes()
    lines = raw.decode("utf-8").splitlines()
    headings = {}
    for index, line in enumerate(lines):
        match = re.match(r"^#{2,3} (\d+(?:\.\d+)?)\. ", line)
        if match:
            headings[match[1]] = index
    major = {int(key): value for key, value in headings.items() if "." not in key}
    if sorted(major) != list(range(1, 31)):
        raise ValueError("Expected source sections 1–30")
    base = [(row, i) for i in range(major[2], major[3])
            if lines[i].startswith("|") and len(row := cells(lines[i])) == 10
            and (row[2].isdecimal() or row[2] == "—")]
    extra = {int(row[0]): (row, i) for i in range(major[25], headings["25.1"])
             if lines[i].startswith("|") and len(row := cells(lines[i])) == 10 and row[0].isdecimal()}
    if len(base) != 18 or sorted(extra) != list(range(1, 75)):
        raise ValueError("Expected 18 main table entries and 74 additional entries")
    body_types = {}
    for i in range(headings["14.1"], headings["14.2"]):
        if lines[i].startswith("|"):
            row = cells(lines[i])
            if len(row) == 3:
                values = row[1].split(" (")[0].split("/")
                if all(v in TYPES for v in values):
                    body_types[row[0]] = (values, reference("14.1", i + 1))
    issues, profiles = [], []

    def issue(key, section, line, title, original, severity="MEDIUM", profile=None,
              impact="Không dùng trường chưa xác minh để chấm sức mạnh hoặc thực thi."):
        issues.append({"id": key, "severity": severity, "profile": profile, "title": title,
                       "original": original, "source": reference(section, line, "UNKNOWN"),
                       "analysisImpact": impact, "simulationImpact": impact,
                       "proposal": "Đối chiếu ảnh hoặc thử nghiệm có log trước khi chuẩn hóa.",
                       "state": "OPEN"})

    def add(key, name, stage, numbers, statline, section, start, end, aliases=(), identity="DOCUMENTED"):
        stats = dict(zip(STATS, (as_number(n) for n in numbers[:6]), strict=True))
        bst = as_number(numbers[6])
        all_stats = all(n is not None for n in stats.values())
        calculated = sum(stats.values()) if all_stats else None
        if calculated != bst or not all_stats:
            issue(f"stats-{key}", "25" if section.startswith("25.") else "2", statline + 1,
                  "Thiếu chỉ số" if not all_stats else "BST không khớp", lines[statline], "HIGH", key)
        types, type_source = body_types.get(name, ([], None))
        if section in ("27", "28", "29"):
            types = {"27": ["Siêu", "Rồng"], "28": ["Siêu", "Thép"], "29": ["Siêu", "Hồn"]}[section]
            type_source = reference(section, start + 3, "USER_CONFIRMED" if section != "29" else "DOCUMENTED")
        skills = extract_skills(lines, start, end, section)
        # Skills listed without a colon take a name-based id, and an entry once split in two keeps both numbers,
        # so the numbered ids of the others never shift.
        order = 0
        for item in skills:
            if item.pop("recovered", False):
                item["id"] = f"{key}-{slug(item['name'])}"
            else:
                order += 1
                item["id"] = f"{key}-{order}"
                order += item.pop("joined", 0)
        source = reference(section, start + 1)
        description = "\n".join(lines[start:end]).strip()
        profiles.append({"id": key, "name": name, "stage": stage, "dynamax": "Dynamax" in stage,
                         "resonant": "CH" in stage, "types": types, "typeSource": type_source,
                         "stats": stats, "bst": bst, "calculatedBst": calculated,
                         "aliases": list(aliases), "source": source,
                         "statsSource": reference("25" if section.startswith("25.") else "2", statline + 1,
                                                  "DOCUMENTED" if all_stats else "UNKNOWN"),
                         "identity": identity, "skills": skills, "description": description,
                         "mentions": sorted({tag for item in skills for tag in item["mentions"]}),
                         "coverage": 0, "archiveOnly": key == "arceus-bc"})
        if not types:
            issue(f"types-{key}", section, start + 1, "Chưa có hệ cơ thể chuẩn hóa", lines[start],
                  "LOW", key, "Chặn các kết luận cần hệ cơ thể.")
        if identity == "UNKNOWN":
            issue(f"identity-{key}", section, start + 1, "Danh tính cần đối chiếu", lines[start], "HIGH", key)
        if identity == "INFERRED":
            issue(f"stage-{key}", section, start + 1, "Cấp tiến hóa còn tạm xác định", lines[start], "MEDIUM", key)

    for (row, line), key, number in zip(base[:17], KEY, CORE, strict=True):
        start = headings["4.2"] if key == "arceus" else major[number]
        end = headings["4.4"] if key == "arceus" else major.get(number + 1, len(lines))
        alias = {"arceus": ("Creator Arceus",), "zacian": ("Sword King",),
                 "zamazenta": ("Shield King",), "necrozma-sun": ("Dusk Mane Necrozma",),
                 "necrozma-moon": ("Dawn Wings Necrozma",), "unown": ("Entei",)}.get(key, ())
        add(key, row[0], row[1], row[2:9], line, "4.2" if key == "arceus" else str(number),
            start, end, alias, "INFERRED" if key == "necrozma-moon" else "DOCUMENTED")
    row, line = base[-1]
    add("arceus-bc", row[0], row[1], row[2:9], line, "4.1", headings["4.1"], headings["4.2"],
        ("Creator Arceus",))

    for number, (row, line) in extra.items():
        section = f"25.{number}"
        start = headings[section]
        end = headings.get(f"25.{number + 1}", major[26])
        title = lines[start].split(". ", 1)[1]
        title = re.sub(r"(?:[ -]+(?:ch|bá chủ|cộng hưởng|dynamax))+$", "", title, flags=re.I)
        name = NAME_FIXES.get(number, UPPER.get(title, title[0].upper() + title[1:]))
        add(f"source-25-{number:02d}", name, row[2], row[3:10], line, section, start, end,
            (row[1],), "UNKNOWN" if number in IDENTITY else "DOCUMENTED")

    findings = [
        ("Arceus", "Ruins", "Tên Home / Ruins chưa được đối chiếu"),
        ("Archaludon", "Tụ Quang bật đến", "Thời hạn Tụ Quang có hai cách ghi"),
        ("Eternatus", "chưa nêu riêng liệu bản sao", "Chưa biết quy tắc gộp nội tại kế thừa"),
        ("Unova Kyurem", "Mô hình kế thừa chỉ số", "Chưa biết thứ tự kế thừa chỉ số"),
        ("Hồ sơ bổ sung", "Giá trị bất thường giữ theo ảnh", "Tám nhóm số bất thường cần đối chiếu ảnh"),
        ("Necrozma", "200 lần sát thương 3%", "Sát thương Photon Geyser và khóa Nộ 100 hiệp chưa xác minh"),
        ("Necrozma", "Riêng Nguyệt thực", "Loại DAM của Photon Geyser Nguyệt thực cần xác nhận"),
        ("Spell of the Unown", "Cơ sở tính 25% ST chuẩn", "Cơ sở chuyển đổi sát thương chuẩn còn thiếu"),
        ("Darkrai", "cách giảm lượt Ngủ với nhiều", "Cách đếm lượt Ngủ qua nhiều thành phần còn thiếu"),
        ("Benchmark", "không chứa 4.800", "Thiếu mã, CSV và log benchmark gốc trong checkout"),
    ]
    for j, (subject, match, title) in enumerate(findings, 1):
        offset = next(i for i, line in enumerate(lines) if match in line)
        section = max((n for n in major if major[n] <= offset))
        issue(f"review-{j:02d}", str(section), offset + 1, f"{subject} · {title}", lines[offset],
              "INFORMATIONAL" if subject == "Benchmark" else "HIGH")
        if j in (1, 2, 5, 6, 7):
            issues[-1]["source"]["status"] = "CONFLICTING"

    rules = []
    for n in (3, 15, 16, 17, 18, 24, 26):
        end = major.get(n + 1, len(lines))
        for i in range(major[n], end):
            if lines[i].startswith("- "):
                status = "USER_CONFIRMED" if n in (16, 17, 18, 24) else "DOCUMENTED"
                if re.search(r"chưa|có vẻ|không rõ|giả định", lines[i], re.I):
                    status = "UNKNOWN" if n == 15 else "DOCUMENTED"
                rules.append({"id": f"r{n}-{len(rules)+1}", "description": lines[i][2:],
                              "source": reference(str(n), i + 1, status)})
    sections = [{"id": str(n), "title": lines[i].removeprefix("## "),
                 "body": "\n".join(lines[i:major.get(n + 1, len(lines))]).strip(),
                 "source": reference(str(n), i + 1)} for n, i in major.items()]
    assert len({p["id"] for p in profiles}) == len(profiles) == 92
    return {"version": "1.9", "file": SOURCE.name, "sha256": hashlib.sha256(raw).hexdigest(),
            "profiles": profiles, "issues": issues, "rules": rules, "sections": sections}
