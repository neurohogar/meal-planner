"""Property tests for the repetition rule, with a fixed seed and no extra dependencies."""
import datetime as dt
import random
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import planner  # noqa: E402

MONDAY = dt.date(2026, 1, 5)
PLATOS = {
    "a": {"nombre": "A", "tipo": "frecuente"},
    "b": {"nombre": "B", "tipo": "especial"},
    "c": {"nombre": "C", "tipo": "acompañamiento"},
}


def random_menus(rng):
    menus = []
    for week in rng.sample(range(8), rng.randint(0, 8)):
        dias = {}
        for dia in planner.DIAS:
            if rng.random() < 0.7:
                dias[dia] = {
                    comida: rng.sample(sorted(PLATOS), rng.randint(0, 2))
                    for comida in planner.COMIDAS
                    if rng.random() < 0.6
                }
        menus.append((f"m{week}", {"inicio": MONDAY + dt.timedelta(weeks=week), "dias": dias}))
    return menus


class RepetitionProperties(unittest.TestCase):
    def cases(self):
        rng = random.Random(20260105)
        for _ in range(150):
            reglas = {"max_por_4_semanas": rng.randint(0, 6)}
            hoy = MONDAY + dt.timedelta(days=rng.randint(-10, 80))
            yield random_menus(rng), reglas, hoy

    def test_at_most_one_warning_per_dish(self):
        for menus, reglas, hoy in self.cases():
            out = planner.repetition_warnings(menus, reglas, PLATOS, hoy)
            self.assertLessEqual(len(out), len(PLATOS))
            for plato in PLATOS.values():
                self.assertLessEqual(sum(w.startswith(plato["nombre"] + " ") for w in out), 1)

    def test_uncontrolled_dishes_never_warn(self):
        for menus, reglas, hoy in self.cases():
            out = planner.repetition_warnings(menus, reglas, PLATOS, hoy)
            self.assertFalse([w for w in out if w.startswith("C ")])

    def test_raising_the_limit_never_adds_warnings(self):
        for menus, reglas, hoy in self.cases():
            low = planner.repetition_warnings(menus, reglas, PLATOS, hoy)
            high = planner.repetition_warnings(menus, {"max_por_4_semanas": reglas["max_por_4_semanas"] + 1}, PLATOS, hoy)
            self.assertLessEqual(len(high), len(low))

    def test_no_limit_means_no_warnings(self):
        for menus, _reglas, hoy in self.cases():
            self.assertEqual(planner.repetition_warnings(menus, {}, PLATOS, hoy), [])

    def test_menu_order_does_not_matter(self):
        rng = random.Random(7)
        for menus, reglas, hoy in self.cases():
            shuffled = menus[:]
            rng.shuffle(shuffled)
            self.assertEqual(
                planner.repetition_warnings(menus, reglas, PLATOS, hoy),
                planner.repetition_warnings(shuffled, reglas, PLATOS, hoy),
            )

    def test_appearances_are_chronological(self):
        for menus, _reglas, _hoy in self.cases():
            for days in planner.appearances([m for _p, m in menus]).values():
                dates = [d for d, _c in days]
                self.assertEqual(dates, sorted(dates))


if __name__ == "__main__":
    unittest.main()
