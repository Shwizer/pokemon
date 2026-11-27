import unittest

from apps.api.catalog import load
from packages.combat_engine.engine import Combatant, damage_component, matchup_multiplier, resolve_hit, simulate
from packages.combat_engine.moves import MOVES, Move
from packages.combat_engine.optimizer import optimize


class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source = load()
        cls.profiles = {p["id"]: p for p in cls.source["profiles"]}

    def test_all_source_entries_reconciled(self):
        self.assertEqual(len(self.source["sections"]), 29)
        self.assertEqual(len(self.profiles), 92)
        self.assertEqual({p["source"]["section"] for p in self.profiles.values() if p["id"].startswith("source-")},
                         {f"25.{n}" for n in range(1, 75)})
        self.assertEqual(sum(len(p["skills"]) for p in self.profiles.values()), 735)

    def test_missing_values_stay_missing(self):
        self.assertIsNone(self.profiles["arceus-bc"]["bst"])
        self.assertTrue(all(value is None for value in self.profiles["arceus-bc"]["stats"].values()))
        self.assertEqual(self.profiles["source-25-25"]["types"], [])
        self.assertEqual(self.profiles["source-25-71"]["stage"], "BC")

    def test_all_numerical_bst(self):
        for profile in self.profiles.values():
            self.assertEqual(profile["bst"], profile["calculatedBst"], profile["name"])

    def test_corrected_aliases_and_separate_skills(self):
        self.assertEqual(self.profiles["source-25-07"]["name"], "Suicune")
        self.assertIn("cuicune ch dynamax", self.profiles["source-25-07"]["aliases"])
        self.assertEqual(self.profiles["source-25-68"]["name"], "Tapu Bulu")
        self.assertIn("Primordial Sea", [row["name"] for row in self.profiles["source-25-41"]["skills"]])
        self.assertNotEqual(self.profiles["arceus"]["id"], self.profiles["arceus-bc"]["id"])

    def test_source_coordinates_and_curated_move_names(self):
        for profile in self.profiles.values():
            for skill in profile["skills"]:
                self.assertGreater(skill["source"]["line"], profile["source"]["line"])
                self.assertIn(skill["original"], profile["description"])
        for key, moves in MOVES.items():
            for move in moves:
                self.assertIn(move.name, self.profiles[key]["description"])

    def test_reproducibility_and_mode(self):
        left = [self.profiles[k] for k in ("miraidon", "koraidon", "archaludon")]
        right = [self.profiles[k] for k in ("white-kyurem", "black-kyurem", "unova-kyurem")]
        result = simulate(left, right, seed=303)
        self.assertEqual(result, simulate(left, right, seed=303))
        self.assertEqual(len(result["events"]), result["actions"])
        self.assertTrue(any(e["targets"] for e in result["events"]))
        with self.assertRaisesRegex(ValueError, "Strict Mode"):
            simulate(left, right, mode="strict")
        with self.assertRaisesRegex(ValueError, "solo"):
            simulate([self.profiles["arceus"], *left[:2]], right)
        self.assertGreater(simulate(left[:1], right[:1])["actions"], 0)
        self.assertGreater(simulate(left[:2], right[:2])["actions"], 0)

    def test_optimizer_honors_locks(self):
        result = optimize(self.profiles.values(), ["white-kyurem", "black-kyurem", "unova-kyurem"],
                          ["miraidon", "koraidon"], 1000, .6)
        self.assertEqual(result["candidates"], 7)
        for row in result["leaders"]:
            self.assertTrue({"miraidon", "koraidon"}.issubset(row["ids"]))
            self.assertEqual(row["wins"] + row["draws"] + row["losses"], 3)

    def test_shield_guard_and_harvest_are_distinct(self):
        actor = Combatant(self.profiles["miraidon"], 0, 0)
        target = Combatant(self.profiles["unova-kyurem"], 1, 0)
        target.guard = True
        target.shield = 100
        hit = Move("test", 100, ("dam", "crit"), harvest=.4)
        events = resolve_hit(hit, actor, target, 3, .6)
        self.assertEqual([e["kind"] for e in events], ["guard"])
        self.assertEqual(target.shield, 100)
        target.armor = 1
        target.locked_shield = True
        bypass = Move("test", 100, (), harvest=.4, pierce_shield=True, dispel_shield=True)
        events = resolve_hit(bypass, actor, target, 3, .6)
        self.assertEqual(events[0]["hpDamage"], target.max_hp * .25)
        self.assertEqual(target.shield, 100)


class RulesTests(unittest.TestCase):
    def test_independent_layers(self):
        self.assertAlmostEqual(damage_component(100, 100, reductions=[.7,.7]), 9)
        self.assertAlmostEqual(damage_component(100, 100, increases=[.5,.5]), 225)
        for layers, reduction in enumerate([.18,.36,.54], 1):
            self.assertAlmostEqual(damage_component(100, 100, reductions=[.18*layers]), 100*(1-reduction))

    def test_resonance_and_damage_kinds(self):
        for sources, expected in enumerate([100,150,200,250]):
            self.assertEqual(damage_component(100, 200, resonance=sources), expected)
            self.assertEqual(damage_component(100, 200, resonance=sources, immune=True), 100)
        self.assertEqual(damage_component(100, 200, "harvest", resonance=3, armor=True, reductions=[.9]), 50)
        self.assertEqual(damage_component(100, 200, "true", resonance=3, armor=True, reductions=[.9]), 100)

    def test_type_modifier_only_affects_excess(self):
        self.assertEqual(matchup_multiplier(2, increases=[1]), 3)
        self.assertEqual(matchup_multiplier(2, reductions=[.9]), 1.1)
        self.assertEqual(matchup_multiplier(.5, increases=[1]), .5)


if __name__ == "__main__":
    unittest.main()
