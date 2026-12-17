"""Step handlers: (pattern, handler) pairs. See docs/acceptance.md of bdd-pipeline."""

import atexit
import contextlib
import datetime as dt
import io
import json
import re
import shutil
import tempfile
import tomllib
from pathlib import Path

import planner

REPO = Path(__file__).resolve().parents[3]
TIPOS = {"frecuente", "especial", "sugerencia", "acompañamiento", "otro", "no-va"}
COMIDAS = ("almuerzo", "cena")
DIAS = ("lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
APARICION = re.compile(r"^(\d{4}-\d{2}-\d{2}) (almuerzo|cena)$")
MORTADELA = "Sándwich de mortadela"
HC_MAXIMO = 70
HC_PESADO = 80


def create_world():
    return {
        "max": None,
        "dishes": [],  # [name, tipo or None when it is not in recetas.toml]
        "weeks": {},  # monday -> {"inicio": date or None}
        "slots": {},  # dish name -> set of (monday, weekday index, comida)
        "heavy": set(),  # (monday, weekday index, comida)
        "root": None,
        "hoy": None,
        "lines": [],
        "code": None,
        "repo": None,
    }


# --- helpers -------------------------------------------------------------------

def parse_date(text):
    assert DATE.match(text), f"fecha mal formada: {text!r}"
    return dt.date.fromisoformat(text)


def parse_monday(text):
    day = parse_date(text)
    assert day.weekday() == 0, f"{text} no es lunes"
    return day


def parse_int(text, low, high=None):
    assert re.match(r"^[0-9]+$", text), f"entero mal formado: {text!r}"
    n = int(text)
    assert n >= low and (high is None or n <= high), f"{n} fuera de rango"
    return n


def parse_slot(world, day, comida):
    assert comida in COMIDAS, f"comida desconocida: {comida!r}"
    monday = day - dt.timedelta(days=day.weekday())
    assert monday in world["weeks"], f"{day} no está en una semana cargada"
    return monday, day.weekday(), comida


def dish_index(world, name):
    for i, (dish, _tipo) in enumerate(world["dishes"]):
        if dish == name:
            return i
    raise AssertionError(f"plato no declarado: {name!r}")


def add_dish(world, name, tipo):
    assert all(dish != name for dish, _ in world["dishes"]), f"plato repetido: {name!r}"
    world["dishes"].append([name, tipo])
    world["slots"][name] = set()


def toml_str(text):
    return json.dumps(text, ensure_ascii=False)


def dish_ids(world):
    return {name: f"plato-{i}" for i, (name, _tipo) in enumerate(world["dishes"])}


def write_house(world, root, with_max=True):
    root = Path(root)
    (root / "menus").mkdir(parents=True, exist_ok=True)
    for old in (root / "menus").glob("*.toml"):
        old.unlink()
    ids = dish_ids(world)
    reglas = ["[reglas]", 'criterios = ["Criterio de prueba."]', "max_por_semana = { mortadela = 2 }"]
    if world["heavy"]:
        reglas.append(f"max_hc_por_comida = {HC_MAXIMO}")
    if with_max and world["max"] is not None:
        reglas.append(f"max_por_4_semanas = {world['max']}")
    parts = ["\n".join(reglas)]
    ingredientes = 'ingredientes = [{ item = "Ingrediente de prueba", cantidad = 1, seccion = "Almacén" }]'
    for name, tipo in world["dishes"]:
        if tipo is None:
            continue
        lines = ["[[plato]]", f"id = {toml_str(ids[name])}", f"nombre = {toml_str(name)}", f"tipo = {toml_str(tipo)}",
                 'temporada = "todo"', "hc = 10"]
        if name == MORTADELA:
            lines.append('tags = ["mortadela"]')
        lines.append(ingredientes)
        parts.append("\n".join(lines))
    parts.append("\n".join(["[[plato]]", 'id = "relleno"', 'nombre = "Relleno"', 'tipo = "acompañamiento"',
                            'temporada = "todo"', ingredientes]))
    parts.append("\n".join(["[[plato]]", 'id = "relleno-pesado"', 'nombre = "Relleno pesado"',
                            'tipo = "acompañamiento"', 'temporada = "todo"', f"hc = {HC_PESADO}", ingredientes]))
    (root / "recetas.toml").write_text("\n\n".join(parts) + "\n", encoding="utf-8")
    for monday, week in sorted(world["weeks"].items()):
        lines = []
        if week["inicio"] is not None:
            lines.append(f"inicio = {week['inicio'].isoformat()}")
        lines += ['temporada = "verano"', ""]
        for d, dia in enumerate(DIAS):
            lines.append(f"[dias.{dia}]")
            for comida in COMIDAS:
                names = [ids[name] for name, _tipo in world["dishes"] if (monday, d, comida) in world["slots"][name]]
                names.append("relleno")
                if (monday, d, comida) in world["heavy"]:
                    names.append("relleno-pesado")
                lines.append(f"{comida} = [{', '.join(toml_str(n) for n in names)}]")
            lines.append("")
        (root / "menus" / f"{monday.isoformat()}.toml").write_text("\n".join(lines), encoding="utf-8")


def run_planner(root, command, hoy):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        code = planner.main(["--root", str(root), command], hoy=hoy)
    return code, out.getvalue().splitlines()


def temp_root():
    root = tempfile.mkdtemp(prefix="aviso-platos-mes-")
    atexit.register(shutil.rmtree, root, True)
    return Path(root)


def house_root(world):
    if world["root"] is None:
        world["root"] = temp_root()
    return world["root"]


def repetition_lines(world):
    assert world["code"] is not None, "todavía no se corrió ningún comando"
    return [line for line in world["lines"] if line.startswith("aviso: ") and " g de HC " not in line]


# --- Given: the house ----------------------------------------------------------

def set_max(world, n):
    world["max"] = parse_int(n, 1)


def unset_max(world):
    world["max"] = None


def plato_tipo(world, name, tipo):
    assert tipo in TIPOS, f"tipo desconocido: {tipo!r}"
    add_dish(world, name, tipo)


def plato_desconocido(world, name):
    add_dish(world, name, None)


def lista_antes(world, first, second):
    assert first != second
    add_dish(world, first, "frecuente")
    add_dish(world, second, "frecuente")


def hay_menus(world, mondays):
    for text in mondays.split(", "):
        monday = parse_monday(text)
        assert monday not in world["weeks"], f"la semana del {text} ya está cargada"
        world["weeks"][monday] = {"inicio": monday}


def no_hay_menu(world, text):
    monday = parse_monday(text)
    assert monday in world["weeks"], f"la semana del {text} no está cargada"
    del world["weeks"][monday]
    for slots in world["slots"].values():
        slots -= {s for s in slots if s[0] == monday}
    world["heavy"] -= {s for s in world["heavy"] if s[0] == monday}


def aparece_el(world, name, listing):
    i = dish_index(world, name)
    for item in listing.split(", "):
        m = APARICION.match(item)
        assert m, f"aparición mal formada: {item!r}"
        slot = parse_slot(world, dt.date.fromisoformat(m[1]), m[2])
        assert slot not in world["slots"][name], f"{name} ya está en {item}"
        world["slots"][world["dishes"][i][0]].add(slot)


def aparece_semanas(world, name, n):
    dish_index(world, name)
    mondays = sorted(world["weeks"])
    for monday in mondays[: parse_int(n, 1, len(mondays))]:
        world["slots"][name].add((monday, 0, "almuerzo"))


def set_inicio(world, text, inicio):
    monday = parse_monday(text)
    assert monday in world["weeks"], f"la semana del {text} no está cargada"
    world["weeks"][monday]["inicio"] = None if inicio == "ninguno" else parse_date(inicio)


def comida_pesada(world, day, comida):
    world["heavy"].add(parse_slot(world, parse_date(day), comida))


def archivos_al_dia(world):
    root = house_root(world)
    write_house(world, root)
    code, _lines = run_planner(root, "build", dt.date(2027, 1, 10))
    assert code == 0, "build de la casa de prueba falló"


# --- When ------------------------------------------------------------------------

def corro(world, command, day):
    assert command in ("check", "build"), f"comando desconocido: {command!r}"
    world["hoy"] = parse_date(day)
    root = house_root(world)
    write_house(world, root)
    world["code"], world["lines"] = run_planner(root, command, world["hoy"])


# --- Then: warnings ----------------------------------------------------------------

def cantidad_avisos(world, n):
    assert len(repetition_lines(world)) == parse_int(n, 0)


def unico_aviso(world, line):
    assert repetition_lines(world) == [line]


def avisos_en_orden(world, first, second):
    lines = repetition_lines(world)
    assert len(lines) == 2
    assert lines[0].startswith(f"aviso: {first} aparece ")
    assert lines[1].startswith(f"aviso: {second} aparece ")


def hc_antes(world, _unused=None):
    hc = [i for i, line in enumerate(world["lines"]) if line.startswith("aviso: ") and " g de HC " in line]
    rep = [i for i, line in enumerate(world["lines"]) if line.startswith("aviso: ") and " g de HC " not in line]
    assert len(hc) == 1 and rep
    assert hc[0] < min(rep)


def codigo(world, n):
    assert world["code"] == parse_int(n, 0)


# --- Then: files ---------------------------------------------------------------------

def generated(root):
    root = Path(root)
    files = {}
    if (root / "recetas.md").exists():
        files["recetas.md"] = (root / "recetas.md").read_text(encoding="utf-8")
    for path in sorted((root / "menus").glob("*.md")):
        files[f"menus/{path.name}"] = path.read_text(encoding="utf-8")
    return files


def archivos_iguales(world):
    assert world["hoy"] is not None
    other = temp_root()
    write_house(world, other, with_max=False)
    code, _lines = run_planner(other, "build", world["hoy"])
    assert code == 0
    mine, theirs = generated(house_root(world)), generated(other)
    assert mine and all(mine.values())
    assert mine == theirs


def sin_archivos(world):
    assert generated(house_root(world)) == {}


# --- Repository rules ----------------------------------------------------------------

def reglas_repo(world):
    world["repo"] = {
        "toml": tomllib.loads((REPO / "recetas.toml").read_text(encoding="utf-8"))["reglas"],
        "md": (REPO / "recetas.md").read_text(encoding="utf-8").splitlines(),
    }


def criterios_incluyen(world, which, criterio):
    repo = world["repo"]
    assert repo is not None
    if which == "toml":
        assert criterio in repo["toml"]["criterios"]
    else:
        assert f"- {criterio}" in repo["md"]


def maximo_repo(world, n):
    assert world["repo"]["toml"]["max_por_4_semanas"] == parse_int(n, 1)


Q = '"([^"]*)"'
steps = [
    (rf"^la casa tiene un máximo de {Q} veces por plato en 4 semanas seguidas$", set_max),
    (r"^la casa no tiene un máximo de veces por plato en 4 semanas seguidas$", unset_max),
    (rf"^el plato {Q} es de tipo {Q}$", plato_tipo),
    (rf"^el plato {Q} no está en recetas\.toml$", plato_desconocido),
    (rf"^recetas\.toml lista {Q} antes que {Q}$", lista_antes),
    (rf"^hay menús para las semanas del {Q}$", hay_menus),
    (rf"^no hay menú para la semana del {Q}$", no_hay_menu),
    (rf"^{Q} aparece el {Q}$", aparece_el),
    (rf"^{Q} aparece una vez en cada una de las primeras {Q} semanas$", aparece_semanas),
    (rf"^el menú de la semana del {Q} tiene como inicio {Q}$", set_inicio),
    (rf"^la comida del \"(\d{{4}}-\d{{2}}-\d{{2}}) (almuerzo|cena)\" supera el máximo de HC$", comida_pesada),
    (r"^los archivos generados están al día$", archivos_al_dia),
    (rf"^corro {Q} el {Q}$", corro),
    (rf"^la cantidad de avisos de platos repetidos es {Q}$", cantidad_avisos),
    (rf"^el único aviso de platos repetidos es {Q}$", unico_aviso),
    (rf"^los avisos de platos repetidos son, en orden, de {Q} y de {Q}$", avisos_en_orden),
    (r"^el aviso de HC sale antes que los de platos repetidos$", hc_antes),
    (rf"^el comando termina con código {Q}$", codigo),
    (r"^los archivos generados son iguales a los de la misma casa sin ese máximo$", archivos_iguales),
    (r"^no se escribió ningún archivo generado$", sin_archivos),
    (r"^las reglas de la casa del repositorio$", reglas_repo),
    (rf"^los criterios de recetas\.(toml|md) incluyen {Q}$", criterios_incluyen),
    (rf"^el máximo de veces por plato en 4 semanas seguidas es {Q}$", maximo_repo),
]
