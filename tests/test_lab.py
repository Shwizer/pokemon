import json
import unittest

from tools.breakthrough import SOURCE_PATH, integrate
from tools.catalog import SOURCE, load
from tools.export_web import ROOT


class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = integrate(load())
        cls.profiles = {p["id"]: p for p in cls.data["profiles"]}

    def test_static_snapshot_matches_source(self):
        static = ROOT / "apps/web/public/catalog"
        self.assertEqual(json.loads((static / "1.9.json").read_text()), self.data)
        self.assertEqual((static / "base.md").read_bytes(), SOURCE.read_bytes())
        self.assertEqual((static / "breakthrough.md").read_bytes(), SOURCE_PATH.read_bytes())

    def test_profiles_and_bst(self):
        self.assertEqual(len(self.data["sections"]), 30)
        self.assertEqual(len(self.data["breakthroughSections"]), 22)
        self.assertEqual(len(self.profiles), 92)
        self.assertEqual({p["source"]["section"] for p in self.profiles.values() if p["id"].startswith("source-")},
                         {f"25.{n}" for n in range(1, 75)})
        for profile in self.profiles.values():
            self.assertEqual(profile["bst"], profile["calculatedBst"], profile["name"])
        self.assertIsNone(self.profiles["arceus-bc"]["bst"])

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
        self.assertTrue(self.profiles["arceus-bc"]["archiveOnly"])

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

    def test_source_coordinates(self):
        raw = {key: (ROOT/"data/source"/doc["filename"]).read_text().splitlines()
               for key,doc in self.data["documents"].items()}
        for p in self.data["profiles"]:
            rows = p["skills"] + [b for s in p.get("breakthrough",{}).get("slots",[]) for b in s["choices"]]
            for s in rows:
                self.assertEqual(s["original"], raw[s["source"]["document"]][s["source"]["line"]-1])


if __name__ == "__main__":
    unittest.main()
