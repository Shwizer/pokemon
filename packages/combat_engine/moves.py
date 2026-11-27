"""Manually reviewed research subset. Numbers come from the indicated profile sections."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Move:
    name: str
    power: int
    kinds: tuple[str, ...]
    target: str = "single"
    harvest: float = 0
    rage: bool = False
    cooldown: int = 0
    pierce_defense: bool = False
    pierce_shield: bool = False
    dispel_shield: bool = False
    ignore_guard: bool = False
    dispel_guard: bool = False
    stun: bool = False
    armor: bool = False
    reset_self: bool = False
    special_uses_dam: bool = False


NO_GUARD = {"ignore_guard": True, "dispel_guard": True}
SHIELD = {"pierce_shield": True, "dispel_shield": True}
MOVES = {
    "miraidon": (
        Move("Dragon Surge", 105, ("crit",), harvest=.35, **SHIELD),
        Move("Shock Wave", 105, ("crit",), harvest=.35, pierce_defense=True, **NO_GUARD),
        Move("Electro Drift", 190, ("crit",), "all", .35, rage=True, stun=True, **NO_GUARD),
    ),
    "koraidon": (
        Move("Outrage", 105, ("dam", "crit"), **SHIELD),
        Move("Broken Light Waves", 130, ("dam", "crit"), **NO_GUARD),
        Move("Collision Course", 190, ("dam", "crit"), "all", rage=True, stun=True,
             special_uses_dam=True, **NO_GUARD),
    ),
    "archaludon": (
        Move("Electro Shot", 80, ("crit",), harvest=.15),
        Move("Dragon Cheer", 0, (), "allies", cooldown=3, armor=True),
        Move("Breaking Swipe", 70, ("crit",), "all", cooldown=3),
        Move("Flash Cannon", 180, ("crit",)),
        Move("G-Max Depletion", 80, ("crit",), reset_self=True),
    ),
    "white-kyurem": (
        Move("Dragon Roar", 100, ("crit",)),
        Move("Glaciate", 50, ("crit",), "all"),
        Move("Fusion Flare", 90, ("crit",)),
    ),
    "black-kyurem": (
        Move("Dragon Roar", 100, ("dam",)),
        Move("Glaciate", 50, ("dam",), "all"),
        Move("Fusion Bolt", 90, ("dam",)),
    ),
    "unova-kyurem": (Move("Outrage Blade", 80, ("dam", "crit"), ignore_guard=True),),
    "arceus": (Move("Realm of Origin", 80, ("dam", "crit"), **NO_GUARD),),
    "necrozma-sun": (Move("Mirror Light", 70, ("dam",), **NO_GUARD, **SHIELD),
                    Move("Searing Sunraze Smash", 150, ("dam",), rage=True, **NO_GUARD, **SHIELD)),
    "necrozma-moon": (Move("Shadow Claw", 70, ("crit",), **NO_GUARD, **SHIELD),),
    "mega-necrozma": (Move("Outrage", 50, ("dam", "crit"), cooldown=3, **NO_GUARD, **SHIELD),),
}

# The remaining effects of every selected skill are outside this research model.
SOURCE_SECTIONS = {"miraidon": "11", "koraidon": "12", "archaludon": "13", "white-kyurem": "5",
                   "black-kyurem": "6", "unova-kyurem": "7", "arceus": "4.2",
                   "necrozma-sun": "28", "necrozma-moon": "29", "mega-necrozma": "27"}
