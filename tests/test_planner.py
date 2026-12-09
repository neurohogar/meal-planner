import subprocess
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import planner  # noqa: E402

RECETAS = textwrap.dedent(
    """
    [reglas]
    criterios = ["Sin tomate."]
    prohibidos = ["tomate"]
    max_por_semana = { garbanzos = 1, pasta = 2 }
    max_hc_por_comida = 70

    [[extra_semanal]]
    item = "Zanahoria"
    cantidad = 1000
    unidad = "g"
    seccion = "Verdulería"

    [[plato]]
    id = "a"
    nombre = "Plato A"
    tipo = "frecuente"
    temporada = "todo"
    hc = 10
    ingredientes = [
      { item = "Zanahoria", cantidad = 300, unidad = "g", seccion = "Verdulería" },
      { item = "Palta", cantidad = 1, seccion = "Verdulería" },
      { item = "Aceite de oliva", seccion = "Despensa" },
    ]

    [[plato]]
    id = "b"
    nombre = "Plato B"
    tipo = "sugerencia"
    temporada = "verano"
    hc = 20
    ingredientes = [{ item = "Palta", cantidad = 2, seccion = "Verdulería" }]
    """
)

FILLERS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "f10", "f11", "f12"]


def plato(pid, tags=(), temporada="todo", tipo="frecuente", ingrediente="Cebolla"):
    tags_toml = ", ".join(f'"{t}"' for t in tags)
    return textwrap.dedent(
        f"""
        [[plato]]
        id = "{pid}"
        nombre = "Plato {pid}"
        tipo = "{tipo}"
        temporada = "{temporada}"
        hc = 5
        tags = [{tags_toml}]
        ingredientes = [{{ item = "{ingrediente}", cantidad = 1, seccion = "Verdulería" }}]
        """
    )


def menu(slots, inicio="2026-12-14", temporada="verano"):
    """slots: 14 dish ids, lunch/dinner alternating from Monday."""
    dias = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]
    out = [f"inicio = {inicio}", f'temporada = "{temporada}"', 'preparacion = ["Remojar."]']
    for i, dia in enumerate(dias):
        out.append(f"[dias.{dia}]")
        out.append(f'almuerzo = ["{slots[2 * i]}"]')
        out.append(f'cena = ["{slots[2 * i + 1]}"]')
    return "\n".join(out) + "\n"


class PlannerTest(unittest.TestCase):
    def project(self, extra_platos="", slots=None, inicio="2026-12-14", temporada="verano"):
        tmp = Path(tempfile.mkdtemp())
        self.addCleanup(lambda: subprocess.run(["rm", "-rf", str(tmp)]))
        fillers = "".join(plato(f) for f in FILLERS)
        (tmp / "recetas.toml").write_text(RECETAS + fillers + extra_platos)
        (tmp / "menus").mkdir()
        slots = slots or ["a", "b"] + FILLERS
        (tmp / "menus" / f"{inicio}.toml").write_text(menu(slots, inicio, temporada))
        return tmp

    def errors(self, root):
        return planner.check(root, require_built=False)

    def test_valid_menu_has_no_errors(self):
        self.assertEqual(self.errors(self.project()), [])

    def test_dish_repeated_within_week(self):
        root = self.project(slots=["a", "a"] + FILLERS)
        self.assertTrue(any("Plato A" in e and "repite" in e for e in self.errors(root)))

    def test_side_dish_may_repeat(self):
        extra = plato("s", tipo="acompañamiento")
        root = self.project(extra, slots=["a", "b"] + FILLERS)
        menu_path = root / "menus" / "2026-12-14.toml"
        text = menu_path.read_text().replace('["a"]', '["a", "s"]').replace('["b"]', '["b", "s"]')
        menu_path.write_text(text)
        self.assertEqual(self.errors(root), [])

    def test_forbidden_tag(self):
        root = self.project(plato("t", tags=["tomate"]), slots=["t", "b"] + FILLERS)
        self.assertTrue(any("tomate" in e for e in self.errors(root)))

    def test_forbidden_ingredient(self):
        root = self.project(plato("t", ingrediente="Tomate perita"), slots=["t", "b"] + FILLERS)
        self.assertTrue(any("tomate" in e.lower() for e in self.errors(root)))

    def test_chickpeas_at_most_once(self):
        extra = plato("g1", tags=["garbanzos"]) + plato("g2", tags=["garbanzos"])
        ok = self.project(extra, slots=["g1", "b"] + FILLERS)
        self.assertEqual(self.errors(ok), [])
        bad = self.project(extra, slots=["g1", "g2"] + FILLERS)
        self.assertTrue(any("garbanzos" in e for e in self.errors(bad)))

    def test_pasta_at_most_twice(self):
        extra = "".join(plato(p, tags=["pasta"]) for p in ("p1", "p2", "p3"))
        ok = self.project(extra, slots=["p1", "p2"] + FILLERS)
        self.assertEqual(self.errors(ok), [])
        bad = self.project(extra, slots=["p1", "p2", "p3"] + FILLERS[1:])
        self.assertTrue(any("pasta" in e for e in self.errors(bad)))

    def test_unknown_dish(self):
        root = self.project(slots=["zzz", "b"] + FILLERS)
        self.assertTrue(any("zzz" in e for e in self.errors(root)))

    def test_season_mismatch(self):
        root = self.project(plato("w", temporada="invierno"), slots=["w", "b"] + FILLERS)
        self.assertTrue(any("invierno" in e for e in self.errors(root)))

    def test_banned_dish(self):
        root = self.project(plato("n", tipo="no-va"), slots=["n", "b"] + FILLERS)
        self.assertTrue(any("no va" in e for e in self.errors(root)))

    def test_start_must_be_monday(self):
        root = self.project(inicio="2026-12-15")
        self.assertTrue(any("lunes" in e for e in self.errors(root)))

    def test_shopping_list_aggregates_items_and_weekly_extra(self):
        root = self.project()
        planner.build(root)
        md = (root / "menus" / "2026-12-14.md").read_text()
        self.assertIn("- [ ] Zanahoria: 1,3 kg", md)
        self.assertIn("- [ ] Palta: 3", md)
        self.assertIn("- [ ] Aceite de oliva", md)
        self.assertIn("Plato B (*)", md)
        recetario = (root / "recetas.md").read_text()
        self.assertIn("Plato A", recetario)
        self.assertIn("Sin tomate.", recetario)

    def test_cli_check_exit_codes_and_stale_markdown(self):
        root = self.project()
        cmd = [sys.executable, str(ROOT / "planner.py"), "--root", str(root)]
        stale = subprocess.run(cmd + ["check"], capture_output=True, text=True)
        self.assertEqual(stale.returncode, 1)
        self.assertIn("build", stale.stdout + stale.stderr)
        built = subprocess.run(cmd + ["build"], capture_output=True, text=True)
        self.assertEqual(built.returncode, 0, built.stderr)
        ok = subprocess.run(cmd + ["check"], capture_output=True, text=True)
        self.assertEqual(ok.returncode, 0, ok.stdout + ok.stderr)
        (root / "menus" / "2026-12-14.toml").write_text(menu(["a", "a"] + FILLERS))
        bad = subprocess.run(cmd + ["check"], capture_output=True, text=True)
        self.assertEqual(bad.returncode, 1)
        self.assertIn("repite", bad.stdout + bad.stderr)


if __name__ == "__main__":
    unittest.main()
