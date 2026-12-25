import hashlib
import json
import unittest

from tools.breakthrough import SOURCE_PATH, integrate
from tools.catalog import SOURCE, load
from tools.export_web import ROOT
from tools.mechanics import PVP_SOURCE, integrate_pvp


class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = integrate_pvp(integrate(load()))
        cls.profiles = {p["id"]: p for p in cls.data["profiles"]}

    def test_static_snapshot_matches_source(self):
        static = ROOT / "apps/web/public/catalog"
        self.assertEqual(json.loads((static / "2.0.json").read_text()), self.data)
        self.assertEqual((static / "base.md").read_bytes(), SOURCE.read_bytes())
        self.assertEqual((static / "breakthrough.md").read_bytes(), SOURCE_PATH.read_bytes())
        self.assertEqual((static / "mechanics.md").read_bytes(), PVP_SOURCE.read_bytes())
        equipment = (ROOT / "data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md").read_bytes()
        self.assertEqual((static / "equipment.md").read_bytes(), equipment)
        self.assertEqual((static / "equipment.sha256").read_text().strip(), hashlib.sha256(equipment).hexdigest())

    def test_profiles_and_bst(self):
        self.assertEqual(len(self.data["sections"]), 30)
        self.assertEqual(len(self.data["breakthroughSections"]), 22)
        self.assertEqual(len(self.profiles), 91)
        self.assertEqual({p["source"]["section"] for p in self.profiles.values() if p["id"].startswith("source-")},
                         {f"25.{n}" for n in range(1, 75)})
        for profile in self.profiles.values():
            self.assertEqual(profile["bst"], profile["calculatedBst"], profile["name"])
        self.assertNotIn("arceus-bc", self.profiles)
        self.assertFalse(any(i.get("profile") == "arceus-bc" for i in self.data["issues"]))

    def test_scope_and_precedence(self):
        p = self.profiles["source-25-64"]
        self.assertEqual((p["name"], p["types"]), ("Dark Mewtwo X", ["Hồn", "Ác"]))
        self.assertEqual(p["typeSource"]["document"], "breakthrough")
        self.assertEqual([len(s["choices"]) for s in p["breakthrough"]["slots"]], [1, 3, 3, 3, 3])
        self.assertEqual([b["type"] for b in p["breakthrough"]["slots"][4]["choices"]],
                         ["Ác", "Hồn", "Không thuộc tính"])
        self.assertNotIn("breakthrough", self.profiles["zygarde-flare"])
        self.assertNotIn("breakthrough", self.profiles["source-25-47"])
        self.assertNotIn("breakthrough", self.profiles["source-25-34"])
        self.assertFalse(self.profiles["arceus"]["archiveOnly"])

    def test_branches_and_fallbacks(self):
        upgraded = [p for p in self.profiles.values() if "breakthrough" in p]
        self.assertEqual(len(upgraded), 18)
        self.assertEqual(sum(len(slot["choices"]) for p in upgraded for slot in p["breakthrough"]["slots"]), 109)
        for profile in upgraded:
            for slot in profile["breakthrough"]["slots"]:
                if not slot["choices"]:
                    self.assertIn(slot["baseSkillId"], {s["id"] for s in profile["skills"]})
                for branch in slot["choices"]:
                    self.assertEqual(branch["source"]["version"], "1.0")
        ho_oh = self.profiles["source-25-15"]
        slot = ho_oh["breakthrough"]["slots"][2]
        self.assertEqual(slot["choices"], [])
        self.assertIn(slot["baseSkillId"], [s["id"] for s in ho_oh["skills"] if s["name"] == "Safeguard"])
        eastern = self.profiles["darkrai"]["breakthrough"]["slots"][1]["choices"]
        self.assertEqual(eastern[0]["branch"], 2)

    def test_confirmations_override_source_labels_and_interpretation(self):
        def branch(key, slot, number):
            return self.profiles[key]["breakthrough"]["slots"][slot]["choices"][number]
        foul_play = branch("source-25-73", 4, 0)
        self.assertEqual(foul_play["type"], "Thường")
        self.assertEqual(foul_play["power"], 180)
        self.assertIn("YV4", foul_play["resolutions"][0]["description"])
        self.assertEqual(branch("source-25-74", 1, 1)["type"], "Ác")
        self.assertEqual(branch("source-25-74", 3, 1)["type"], "Không thuộc tính")
        self.assertIn("toàn địch", branch("darkrai", 2, 0)["resolutions"][0]["description"])
        self.assertIn("762%", branch("source-25-54", 2, 1)["resolutions"][0]["description"])
        self.assertTrue(any(issue.get("resolution", {}).get("description", "").startswith("C4:")
                            for issue in self.data["issues"]))

    def test_pvp_rulings_and_priority(self):
        rules = {r["code"]: r for r in self.data["rules"] if "code" in r}
        self.assertEqual(len(rules), 68)
        self.assertEqual(rules["G4"]["source"]["status"], "PARTIAL_MODEL")
        self.assertEqual(rules["G10"]["source"]["status"], "MODEL")
        self.assertEqual(rules["Z7"]["source"]["status"], "INFERRED")
        self.assertEqual(rules["G8"]["source"]["status"], "USER_CONFIRMED")
        for code, rule in rules.items():
            self.assertTrue(PVP_SOURCE.read_text().splitlines()[rule["source"]["line"]-1].startswith(f"| {code} |"))

    def test_necrozma_revision_and_presets(self):
        moon = self.profiles["necrozma-moon"]
        self.assertEqual(moon["stage"], "Thường")
        self.assertEqual(moon["previousStats"]["bst"], 799)
        self.assertEqual(moon["bst"], 958)
        self.assertEqual(self.profiles["mega-necrozma"]["bst"], 1109)
        photon = next(s for s in moon["skills"] if s["name"] == "Photon Geyser")
        self.assertEqual(photon["damageKind"], "CRIT")
        self.assertEqual(photon["resolutions"][2]["code"], "N6")
        self.assertEqual([t["bst"] for t in self.data["teams"]], [3954, 3491, 3940, 3025, 3893, 3864])
        self.assertEqual(self.data["teams"][-1]["ids"], ["arceus", "source-25-24", "source-25-15"])
        self.assertEqual(self.profiles["source-25-35"]["types"], [])

    def test_skills_listed_in_one_bullet(self):
        """Skills sharing a bullet or closed by a full stop are records of their own and keep numbered ids in place."""
        def actives(key):
            return [(s["id"].removeprefix(key + "-"), s["type"], s["target"], s["power"], s["damageKind"])
                    for s in self.profiles[key]["skills"] if s["category"] == "active"]
        self.assertEqual(actives("source-25-64"), [("2", "Điện", "Đơn thể", 80, "DAM"),
            ("shadow-ball", "Hồn", "Đơn thể", 80, "DAM"), ("3", "Siêu", "Đơn thể", 70, "DAM")])
        self.assertEqual(actives("source-25-10"), [("moonblast", "Yêu", "Đơn thể", 100, "CRIT"),
            ("earth-power", "Đất", "Đơn thể", 100, "CRIT"), ("power-gem", "Đá", "Đơn thể", 100, "CRIT")])
        self.assertEqual([a[0] for a in actives("source-25-13")], ["2", "gastro-acid", "crunch"])
        self.assertEqual([a[0] for a in actives("source-25-19")], ["2", "future-sight", "aeroblast"])
        self.assertEqual([a[0] for a in actives("source-25-27")], ["2", "spirit-flash", "psycho-cut"])
        self.assertEqual([a[0] for a in actives("source-25-31")], ["dragon-claw", "2", "3"])
        skills = {s["id"]: s for p in self.data["profiles"] for s in p["skills"]}
        self.assertEqual(skills["source-25-64-2"]["description"], "trúng bay và thêm đòn 100% uy lực lên đơn vị đang bay")
        self.assertEqual(skills["source-25-64-shadow-ball"]["description"], "")
        self.assertEqual(skills["source-25-10-moonblast"]["description"], skills["source-25-10-power-gem"]["description"])
        self.assertEqual(skills["source-25-08-giga-impact"]["category"], "rage")
        self.assertEqual(skills["source-25-08-giga-impact"]["source"]["status"], "INFERRED")

    def test_every_profile_has_three_actives_and_an_ultimate(self):
        for p in self.data["profiles"]:
            kinds = [s["category"] for s in p["skills"]]
            self.assertEqual(kinds.count("rage"), 1, p["id"])
            self.assertGreaterEqual(kinds.count("active"), 3, p["id"])

    def test_pro_entries_keep_their_parentheses(self):
        for p in self.data["profiles"]:
            for s in p["skills"]:
                if s["category"] == "pro":
                    self.assertEqual(s["description"].count("("), s["description"].count(")"), s["id"])
        self.assertEqual([s["id"] for s in self.profiles["source-25-38"]["skills"] if s["category"] == "pro"],
                         ["source-25-38-6", "source-25-38-8"])

    def test_source_coordinates(self):
        raw = {key: (ROOT/"data/source"/doc["filename"]).read_text().splitlines()
               for key,doc in self.data["documents"].items()}
        for p in self.data["profiles"]:
            rows = p["skills"] + [b for s in p.get("breakthrough",{}).get("slots",[]) for b in s["choices"]]
            for s in rows:
                self.assertEqual(s["original"], raw[s["source"]["document"]][s["source"]["line"]-1])


if __name__ == "__main__":
    unittest.main()
