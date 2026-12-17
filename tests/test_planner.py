import contextlib
import datetime as dt
import io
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
        fillers = "".join(plato(f, tipo="acompañamiento") for f in FILLERS)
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

    def run_main(self, root, command, **kwargs):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = planner.main(["--root", str(root), command], **kwargs)
        return code, out.getvalue().splitlines()

    def repeated_dish_project(self, limit=3, hc=5):
        """Four valid weeks from 2026-12-14 with dish "m" every Monday, and `hc` grams in it."""
        root = self.project(plato("m").replace("hc = 5", f"hc = {hc}"), slots=["m"] + FILLERS + ["f1"])
        recetas = root / "recetas.toml"
        recetas.write_text(recetas.read_text().replace("[reglas]", f"[reglas]\nmax_por_4_semanas = {limit}"))
        for inicio in ("2026-12-21", "2026-12-28", "2027-01-04"):
            (root / "menus" / f"{inicio}.toml").write_text(menu(["m"] + FILLERS + ["f1"], inicio))
        return root

    def test_commands_print_repetitions_after_hc_without_failing(self):
        root = self.repeated_dish_project(hc=80)
        for command in ("build", "check"):
            with self.subTest(command=command):
                code, lines = self.run_main(root, command, hoy=dt.date(2027, 1, 10))
                self.assertEqual(code, 0)
                self.assertTrue(all("g de HC" in line for line in lines[:4]), lines)
                self.assertTrue(lines[4].startswith("aviso: Plato m aparece 4 veces"), lines)

    def test_repetitions_are_printed_even_with_errors(self):
        root = self.repeated_dish_project()
        (root / "menus" / "2027-01-04.toml").write_text(menu(["m", "m"] + FILLERS, "2027-01-04"))
        for command in ("build", "check"):
            with self.subTest(command=command):
                code, lines = self.run_main(root, command, hoy=dt.date(2027, 1, 10))
                self.assertEqual(code, 1)
                self.assertIn("aviso: Plato m aparece 5 veces", "\n".join(lines))
                self.assertFalse((root / "recetas.md").exists())

    def test_without_a_date_main_uses_today(self):
        this_monday = dt.date.today() - dt.timedelta(days=dt.date.today().weekday())
        for monday, warned in [(this_monday, True), (this_monday - dt.timedelta(days=7), False)]:
            with self.subTest(monday=monday):
                root = self.project(slots=["a"] * 4 + FILLERS[:10], inicio=monday.isoformat())
                recetas = root / "recetas.toml"
                recetas.write_text(recetas.read_text().replace("[reglas]", "[reglas]\nmax_por_4_semanas = 3"))
                _code, lines = self.run_main(root, "check")
                self.assertEqual(any("Plato A aparece 4 veces" in line for line in lines), warned)


def semana(inicio, *comidas, pid="m"):
    """A loaded menu where `pid` is served at the given "<dia> <comida>" meals."""
    dias = {}
    for dia, comida in (c.split() for c in comidas):
        dias.setdefault(dia, {})[comida] = [pid]
    fecha = dt.date.fromisoformat(inicio) if isinstance(inicio, str) else inicio
    return Path(f"{inicio}.toml"), {"inicio": fecha, "dias": dias}


class RepetitionWarningsTest(unittest.TestCase):
    PLATOS = {"m": {"id": "m", "nombre": "Mortadela", "tipo": "frecuente"}}
    CUATRO_SEMANAS = [
        semana("2026-12-14", "lunes almuerzo"),
        semana("2026-12-21", "martes cena"),
        semana("2026-12-28", "domingo almuerzo"),
        semana("2027-01-04", "domingo cena"),
    ]

    def avisos(self, menus, hoy="2026-12-14", platos=PLATOS, reglas={"max_por_4_semanas": 3}):
        return planner.repetition_warnings(menus, reglas, platos, dt.date.fromisoformat(hoy))

    def test_dish_over_the_limit_lists_count_period_and_meals(self):
        self.assertEqual(
            self.avisos(self.CUATRO_SEMANAS),
            ["Mortadela aparece 4 veces entre el 14/12 y el 10/1 (máximo 3): "
             "14/12 almuerzo, 22/12 cena, 3/1 almuerzo, 10/1 cena"],
        )

    def test_dish_at_the_limit_is_fine(self):
        self.assertEqual(self.avisos(self.CUATRO_SEMANAS, reglas={"max_por_4_semanas": 4}), [])

    def test_without_a_limit_there_are_no_warnings(self):
        self.assertEqual(self.avisos(self.CUATRO_SEMANAS, reglas={}), [])

    def test_meals_are_listed_by_date_even_if_menus_are_not(self):
        self.assertEqual(self.avisos(self.CUATRO_SEMANAS[::-1]), self.avisos(self.CUATRO_SEMANAS))

    def test_warns_until_the_last_sunday_of_the_period(self):
        for hoy, cantidad in [("2026-12-01", 1), ("2027-01-10", 1), ("2027-01-11", 0)]:
            with self.subTest(hoy=hoy):
                self.assertEqual(len(self.avisos(self.CUATRO_SEMANAS, hoy)), cantidad)

    def test_meals_more_than_four_weeks_apart_do_not_add_up(self):
        menus = self.CUATRO_SEMANAS[:3] + [semana("2027-01-11", "lunes almuerzo")]
        self.assertEqual(self.avisos(menus), [])

    def test_shows_only_the_latest_exceeded_period(self):
        menus = self.CUATRO_SEMANAS + [semana("2027-01-11", "lunes cena"), semana("2027-01-18")]
        avisos = self.avisos(menus)
        self.assertEqual(len(avisos), 1)
        self.assertIn("4 veces entre el 21/12 y el 17/1", avisos[0])
        self.assertTrue(avisos[0].endswith(": 22/12 cena, 3/1 almuerzo, 10/1 cena, 11/1 cena"))

    def test_period_needs_a_menu_only_in_its_last_week(self):
        menus = [
            semana("2026-12-14", "lunes almuerzo", "martes almuerzo", "jueves cena"),
            semana("2026-12-28", "lunes cena"),
        ]
        self.assertIn("entre el 7/12 y el 3/1", self.avisos(menus, "2027-01-03")[0])
        self.assertEqual(self.avisos(menus, "2027-01-04"), [])

    def test_only_main_dishes_are_counted(self):
        casos = {"frecuente": 1, "especial": 1, "sugerencia": 1, "acompañamiento": 0, "otro": 0, "no-va": 0}
        for tipo, cantidad in casos.items():
            with self.subTest(tipo=tipo):
                platos = {"m": {"id": "m", "nombre": "M", "tipo": tipo}}
                self.assertEqual(len(self.avisos(self.CUATRO_SEMANAS, platos=platos)), cantidad)

    def test_unknown_dish_is_ignored(self):
        self.assertEqual(self.avisos(self.CUATRO_SEMANAS, platos={}), [])

    def test_menu_without_a_valid_monday_is_not_counted(self):
        for inicio in (None, "2026-12-29", "lunes", dt.datetime(2026, 12, 28)):
            with self.subTest(inicio=inicio):
                path, menu = semana("2026-12-28", "domingo almuerzo")
                menu["inicio"] = dt.date(2026, 12, 29) if inicio == "2026-12-29" else inicio
                menus = self.CUATRO_SEMANAS[:2] + [(path, menu)] + self.CUATRO_SEMANAS[3:]
                self.assertEqual(self.avisos(menus), [])

    def test_no_menus_no_warnings(self):
        self.assertEqual(self.avisos([]), [])

    def test_warnings_follow_the_order_of_recetas(self):
        menus = self.CUATRO_SEMANAS + [
            semana(m["inicio"].isoformat(), "lunes cena", pid="z") for _p, m in self.CUATRO_SEMANAS
        ]
        z = {"id": "z", "nombre": "Zapallitos", "tipo": "especial"}
        avisos = self.avisos(menus, platos={"z": z, **self.PLATOS})
        self.assertEqual([a.split()[0] for a in avisos], ["Zapallitos", "Mortadela"])


if __name__ == "__main__":
    unittest.main()
