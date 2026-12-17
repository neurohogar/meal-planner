#!/usr/bin/env python3
"""Meal planner: validates weekly menus and generates markdown with shopping lists.

Sources of truth: recetas.toml (dishes and house rules) and menus/<monday>.toml.
Generated files (never edit by hand): recetas.md and menus/<monday>.md.

Usage: python3 planner.py [--root DIR] build|check
"""

import argparse
import datetime as dt
import math
import sys
import tomllib
from pathlib import Path

DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]
DIAS_LABEL = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
COMIDAS = ["almuerzo", "cena"]
MESES = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]
SECCIONES = [
    "Verdulería", "Pollería y carnicería", "Pescadería",
    "Fiambrería y lácteos", "Almacén",
]
DESPENSA = "Despensa"
TIPOS = {
    "frecuente": "Frecuentes",
    "especial": "Especiales (se hacen menos, gustan mucho)",
    "sugerencia": "Sugerencias (fuera del recetario de la casa)",
    "acompañamiento": "Acompañamientos simples (pueden repetirse en la semana)",
    "no-va": "No va",
}  # any other tipo (e.g. "otro" for leftovers) is not listed in recetas.md
TIPOS_CONTROLADOS = {"frecuente", "especial", "sugerencia"}  # counted against max_por_4_semanas
DIAS_POR_PERIODO = 28
TEMPORADAS = {"todo", "verano", "invierno", "fiestas"}
PLURAL_UNITS = {"atado", "lata", "paquete", "frasco", "bolsa", "caja", "cabeza", "plancha", "pote"}
GENERATED = "<!-- Generado por planner.py desde {src}. No editar a mano: editá el .toml y corré `python3 planner.py build`. -->"


# --- loading -----------------------------------------------------------------

def load_recetas(root):
    data = tomllib.loads((Path(root) / "recetas.toml").read_text())
    platos = {p["id"]: p for p in data.get("plato", [])}
    return data.get("reglas", {}), platos, data.get("extra_semanal", [])


def load_menus(root):
    menus = []
    for path in sorted((Path(root) / "menus").glob("*.toml")):
        menus.append((path, tomllib.loads(path.read_text())))
    return menus


def slots(menu):
    """Yield (day index, meal, title, dish ids) for every meal of the week."""
    dias = menu.get("dias", {})
    for i, dia in enumerate(DIAS):
        for comida in COMIDAS:
            value = dias.get(dia, {}).get(comida)
            if isinstance(value, dict):
                yield i, comida, value.get("titulo"), value.get("platos", [])
            else:
                yield i, comida, None, value


# --- validation --------------------------------------------------------------

def validate(path, menu, reglas, platos):
    errors = []
    name = path.name
    inicio = menu.get("inicio")
    if not isinstance(inicio, dt.date):
        return [f"{name}: falta 'inicio' (fecha del lunes)"]
    if inicio.weekday() != 0:
        errors.append(f"{name}: 'inicio' {inicio} no es lunes")
    if path.stem != inicio.isoformat():
        errors.append(f"{name}: el archivo debería llamarse {inicio.isoformat()}.toml")
    temporada = menu.get("temporada")
    if temporada not in TEMPORADAS - {"todo", "fiestas"}:
        errors.append(f"{name}: 'temporada' debe ser verano o invierno")

    prohibidos = [p.lower() for p in reglas.get("prohibidos", [])]
    seen = {}
    tag_count = {}
    for i, comida, _titulo, ids in slots(menu):
        where = f"{name}: {DIAS_LABEL[i]} {comida}"
        if ids is None:
            errors.append(f"{where}: falta la comida")
            continue
        for pid in ids:
            p = platos.get(pid)
            if p is None:
                errors.append(f"{where}: plato desconocido '{pid}'")
                continue
            if pid in seen and p.get("tipo") != "acompañamiento":
                errors.append(f"{where}: {p['nombre']} se repite en la semana (ya está el {seen[pid]})")
            seen.setdefault(pid, f"{DIAS_LABEL[i]} {comida}")
            if p.get("tipo") == "no-va":
                errors.append(f"{where}: {p['nombre']} está marcado como que no va")
            if p.get("temporada", "todo") not in ("todo", "fiestas", temporada):
                errors.append(f"{where}: {p['nombre']} es de {p['temporada']} y el menú es de {temporada}")
            if not p.get("ingredientes") and not p.get("sin_compras"):
                errors.append(f"{where}: {p['nombre']} no tiene ingredientes cargados")
            for tag in p.get("tags", []):
                tag_count[tag] = tag_count.get(tag, 0) + 1
            words = [t.lower() for t in p.get("tags", [])]
            words += [ing["item"].lower() for ing in p.get("ingredientes", [])]
            for banned in prohibidos:
                if any(banned in w for w in words):
                    errors.append(f"{where}: {p['nombre']} lleva {banned}, que está prohibido")
    for tag, limit in reglas.get("max_por_semana", {}).items():
        if tag_count.get(tag, 0) > limit:
            errors.append(f"{name}: {tag} aparece {tag_count[tag]} veces (máximo {limit} por semana)")
    return errors


def warnings(path, menu, reglas, platos):
    limit = reglas.get("max_hc_por_comida")
    out = []
    if not limit:
        return out
    for i, comida, _titulo, ids in slots(menu):
        hc = sum(platos[p].get("hc", 0) for p in ids or [] if p in platos)
        if hc > limit:
            out.append(f"{path.name}: {DIAS_LABEL[i]} {comida} tiene ~{hc} g de HC (más de {limit})")
    return out


def valid_start(menu):
    """Return the menu's 'inicio' if it is a date that falls on Monday, else None."""
    inicio = menu.get("inicio")
    return inicio if type(inicio) is dt.date and inicio.weekday() == 0 else None


def appearances(menus):
    """Map each dish id to its (date, meal) appearances, in chronological order."""
    by_dish = {}
    for menu in sorted(menus, key=valid_start):
        for i, comida, _titulo, ids in slots(menu):
            for pid in ids or []:
                by_dish.setdefault(pid, []).append((valid_start(menu) + dt.timedelta(days=i), comida))
    return by_dish


def repetition_warnings(menus, reglas, platos, hoy):
    """Warn once per dish served more than `max_por_4_semanas` times in 4 weeks in a row not over by `hoy`."""
    limit = reglas.get("max_por_4_semanas")
    if limit is None:
        return []
    dated_menus = [menu for _path, menu in menus if valid_start(menu)]
    period_ends = sorted({valid_start(menu) + dt.timedelta(days=6) for menu in dated_menus}, reverse=True)
    by_dish = appearances(dated_menus)
    out = []
    for pid, plato in platos.items():
        if plato.get("tipo") not in TIPOS_CONTROLADOS:
            continue
        for end in period_ends:  # latest first: only the latest exceeded period is reported
            start = end - dt.timedelta(days=DIAS_POR_PERIODO - 1)
            meals = [(day, comida) for day, comida in by_dish.get(pid, []) if start <= day <= end]
            if end >= hoy and len(meals) > limit:
                listed = ", ".join(f"{short_date(day)} {comida}" for day, comida in meals)
                out.append(
                    f"{plato['nombre']} aparece {len(meals)} veces entre el {short_date(start)} "
                    f"y el {short_date(end)} (máximo {limit}): {listed}"
                )
                break
    return out


# --- rendering ---------------------------------------------------------------

def fmt_num(x):
    return f"{x:g}".replace(".", ",")


def fmt_qty(cantidad, unidad):
    if unidad in ("g", "ml"):
        big = "kg" if unidad == "g" else "l"
        if cantidad >= 1000:
            return f"{fmt_num(round(cantidad / 1000, 1))} {big}"
        return f"{int(math.ceil(cantidad / 50) * 50)} {unidad}"
    n = int(math.ceil(cantidad))
    if unidad in (None, "u"):
        return str(n)
    return f"{n} {unidad}{'s' if n > 1 and unidad in PLURAL_UNITS else ''}"


def shopping(menu, platos, extras):
    totals = {}
    despensa = []
    for _i, _comida, _titulo, ids in slots(menu):
        for pid in ids or []:
            for ing in platos.get(pid, {}).get("ingredientes", []):
                if ing.get("seccion") == DESPENSA or "cantidad" not in ing:
                    if ing["item"] not in despensa:
                        despensa.append(ing["item"])
                    continue
                key = (ing["seccion"], ing["item"], ing.get("unidad", "u"))
                totals[key] = totals.get(key, 0) + ing["cantidad"]
    extra_keys = set()
    for ex in extras:
        key = (ex["seccion"], ex["item"], ex.get("unidad", "u"))
        totals[key] = totals.get(key, 0) + ex["cantidad"]
        extra_keys.add(key)
    by_section = {}
    for key, qty in totals.items():
        seccion, item, unidad = key
        line = f"{item}: {fmt_qty(qty, unidad)}"
        if key in extra_keys:
            line += " (incluye extra semanal)"
        by_section.setdefault(seccion, []).append((item, line))
    return by_section, sorted(despensa)


def fecha(d, year=True, month=True):
    s = str(d.day)
    if month:
        s += f" de {MESES[d.month - 1]}"
    if year:
        s += f" de {d.year}"
    return s


def short_date(d):
    return f"{d.day}/{d.month}"


def week_title(inicio):
    fin = inicio + dt.timedelta(days=6)
    if inicio.year != fin.year:
        return f"del {fecha(inicio)} al {fecha(fin)}"
    if inicio.month != fin.month:
        return f"del {fecha(inicio, year=False)} al {fecha(fin)}"
    return f"del {inicio.day} al {fecha(fin)}"


def slot_text(titulo, ids, platos):
    names = []
    for pid in ids or []:
        p = platos[pid]
        names.append(p["nombre"] + (" (*)" if p.get("tipo") == "sugerencia" else ""))
    body = " + ".join(names)
    if titulo:
        return f"{titulo}: {body}" if body else titulo
    return body or "-"


def slot_hc(ids, platos):
    hc = sum(platos[p].get("hc", 0) for p in ids or [])
    return f"~{hc} g" if hc else "-"


def render_menu(path, menu, platos, extras):
    inicio = menu["inicio"]
    out = [
        GENERATED.format(src=f"menus/{path.name}"),
        "",
        f"# Menú semana {week_title(inicio)}",
        "",
        "Reglas de la casa: ver `recetas.md`. HC = carbohidratos aproximados por porción "
        "(pesar para calcular la insulina). (*) = sugerencia fuera del recetario de la casa.",
        "",
        "## Menú",
        "",
        "| Día | Almuerzo | HC | Cena | HC |",
        "|---|---|---|---|---|",
    ]
    rows = {}
    for i, comida, titulo, ids in slots(menu):
        rows.setdefault(i, []).extend([slot_text(titulo, ids, platos), slot_hc(ids, platos)])
    for i in range(7):
        day = inicio + dt.timedelta(days=i)
        out.append(f"| {DIAS_LABEL[i]} {day.day} | " + " | ".join(rows[i]) + " |")
    if menu.get("preparacion"):
        out += ["", "## Preparación anticipada", ""]
        out += [f"- {p}" for p in menu["preparacion"]]
    by_section, despensa = shopping(menu, platos, extras)
    out += ["", "## Lista de compras"]
    for seccion in SECCIONES + sorted(set(by_section) - set(SECCIONES)):
        if seccion in by_section:
            out += ["", f"### {seccion}"]
            out += [f"- [ ] {line}" for _item, line in sorted(by_section[seccion])]
    if despensa:
        out += ["", "### Revisar en la despensa"]
        out += [f"- [ ] {item}" for item in despensa]
    return "\n".join(out) + "\n"


def render_recetas(reglas, platos):
    out = [
        GENERATED.format(src="recetas.toml"),
        "",
        "# Recetario de la casa",
        "",
        "Para 2 personas (Reimon y Agus). HC = carbohidratos aproximados por porción.",
        "",
        "## Criterios",
        "",
    ]
    out += [f"- {c}" for c in reglas.get("criterios", [])]
    for tipo, titulo in TIPOS.items():
        rows = [p for p in platos.values() if p.get("tipo") == tipo]
        if not rows:
            continue
        out += ["", f"## {titulo}", "", "| Plato | Temporada | HC | Notas |", "|---|---|---|---|"]
        for p in rows:
            hc = f"~{p['hc']} g" if p.get("hc") else "-"
            temporada = "Todo el año" if p.get("temporada", "todo") == "todo" else p["temporada"].capitalize()
            out.append(f"| {p['nombre']} | {temporada} | {hc} | {p.get('notas', '')} |")
    return "\n".join(out) + "\n"


# --- commands ----------------------------------------------------------------

def outputs(root):
    reglas, platos, extras = load_recetas(root)
    files = {Path(root) / "recetas.md": render_recetas(reglas, platos)}
    for path, menu in load_menus(root):
        if not validate(path, menu, reglas, platos):
            files[path.with_suffix(".md")] = render_menu(path, menu, platos, extras)
    return files


def check(root, require_built=True):
    reglas, platos, _extras = load_recetas(root)
    errors = []
    for path, menu in load_menus(root):
        errors += validate(path, menu, reglas, platos)
    if require_built and not errors:
        for path, text in outputs(root).items():
            if not path.exists() or path.read_text() != text:
                errors.append(f"{path.relative_to(root)} está desactualizado: corré `python3 planner.py build`")
    return errors


def build(root):
    errors = check(root, require_built=False)
    if errors:
        return errors
    for path, text in outputs(root).items():
        path.write_text(text)
    return []


def main(argv=None, hoy=None):
    """Run a command; `hoy` (a date, today by default) decides which 4-week periods are over."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--root", default=Path(__file__).resolve().parent, type=Path)
    parser.add_argument("command", choices=["build", "check"])
    args = parser.parse_args(argv)
    errors = build(args.root) if args.command == "build" else check(args.root)
    reglas, platos, _ = load_recetas(args.root)
    menus = load_menus(args.root)
    avisos = [w for path, menu in menus for w in warnings(path, menu, reglas, platos)]
    avisos += repetition_warnings(menus, reglas, platos, hoy or dt.date.today())
    for w in avisos:
        print(f"aviso: {w}")
    for e in errors:
        print(f"error: {e}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
