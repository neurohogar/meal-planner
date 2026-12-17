"""Equivalence filter for the mutated Examples cells.

A mutation of an Examples cell is equivalent when the warning the spec demands from the
mutated scenario is the same as the one it demands from the original (S4, S6, S7, S8, S9).
The expected warning is recalculated here from the spec, never from planner.py. A
mutated value the step handlers would reject is never equivalent: that mutant must die.
"""

import datetime as dt
import re

DAY = dt.timedelta(days=1)
INPUTS = {
    "aviso-platos-mes 2": {"maximo", "semanas"},
    "aviso-platos-mes 6": {"hoy"},
    "aviso-platos-mes 8": {"hoy"},
    "aviso-platos-mes 9": {"inicio"},
    "aviso-platos-mes 10": {"apariciones"},
    "aviso-platos-mes 11": {"hoy", "semanas"},
}
Q = '"([^"]*)"'
PLACEHOLDER = re.compile(r"<([A-Za-z0-9_]+)>")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
APARICION = re.compile(r"^(\d{4}-\d{2}-\d{2}) (almuerzo|cena)$")


def date(text):
    if not DATE.match(text):
        raise ValueError(text)
    return dt.date.fromisoformat(text)


def monday_of(text):
    day = date(text)
    if day.weekday() != 0:
        raise ValueError(text)
    return day


def whole(text, low, high=None):
    if not re.match(r"^[0-9]+$", text):
        raise ValueError(text)
    n = int(text)
    if n < low or (high is not None and n > high):
        raise ValueError(text)
    return n


def expected_warning(feature, scenario, example):
    """The warning S2-S8 demand for the single dish of the scenario, None if the inputs are malformed."""
    steps = [*(feature.get("background") or []), *scenario["steps"]]
    maximo = None
    weeks = {}  # monday -> {"inicio": date or None, "slots": set of (weekday, comida)}
    hoy = None
    for step in steps:
        if hoy is not None:
            break  # the Then steps only read the outcome
        text = PLACEHOLDER.sub(lambda m: example[m[1]], step["text"])
        if m := re.match(rf"^la casa tiene un máximo de {Q} veces por plato en 4 semanas seguidas$", text):
            maximo = whole(m[1], 1)
        elif re.match(r'^el plato "Sándwich de mortadela" es de tipo "frecuente"$', text):
            pass
        elif m := re.match(rf"^hay menús para las semanas del {Q}$", text):
            for item in m[1].split(", "):
                monday = monday_of(item)
                if monday in weeks:
                    raise ValueError(item)
                weeks[monday] = {"inicio": monday, "slots": set()}
        elif m := re.match(rf"^no hay menú para la semana del {Q}$", text):
            del weeks[monday_of(m[1])]
        elif m := re.match(rf'^"Sándwich de mortadela" aparece el {Q}$', text):
            for item in m[1].split(", "):
                found = APARICION.match(item)
                if not found:
                    raise ValueError(item)
                day = date(found[1])
                monday = day - day.weekday() * DAY
                slot = (day.weekday(), found[2])
                if monday not in weeks or slot in weeks[monday]["slots"]:
                    raise ValueError(item)
                weeks[monday]["slots"].add(slot)
        elif m := re.match(rf'^"Sándwich de mortadela" aparece una vez en cada una de las primeras {Q} semanas$', text):
            for monday in sorted(weeks)[: whole(m[1], 1, len(weeks))]:
                weeks[monday]["slots"].add((0, "almuerzo"))
        elif m := re.match(rf"^el menú de la semana del {Q} tiene como inicio {Q}$", text):
            week = weeks[monday_of(m[1])]
            week["inicio"] = None if m[2] == "ninguno" else date(m[2])
        elif m := re.match(rf'^corro "check" el {Q}$', text):
            hoy = date(m[1])
        else:
            raise ValueError(text)
    return warning(maximo, weeks, hoy)


def warning(maximo, weeks, hoy):
    """S2-S8: the one warning of the dish, or None when there is none (as a tuple)."""
    if maximo is None or hoy is None:
        return ()
    counted = {}  # appearance date -> times
    starts = []
    for week in weeks.values():
        inicio = week["inicio"]
        if inicio is None or inicio.weekday() != 0:
            continue  # S4: a menu without a valid inicio is not counted
        starts.append(inicio)
        for weekday, comida in week["slots"]:
            counted.setdefault(inicio + weekday * DAY, []).append(comida)
    best = ()
    for last in sorted(starts):  # S3: every counted Monday is the last week of a period
        end = last + 6 * DAY
        begin = end - 27 * DAY
        meals = sorted((d, c) for d, cs in counted.items() for c in cs if begin <= d <= end)
        if end >= hoy and len(meals) > maximo:  # S6, S7
            best = (len(meals), begin, end, tuple(meals))  # S8: the latest end wins
    return best


def is_equivalent(feature, candidate):
    scenario = feature["scenarios"][candidate["scenario"]]
    if candidate["key"] not in INPUTS.get(scenario["name"], set()):
        return False
    example = scenario["examples"][candidate["example"]]
    mutated = {**example, candidate["key"]: candidate["mutated"]}
    try:
        return expected_warning(feature, scenario, example) == expected_warning(feature, scenario, mutated)
    except (ValueError, KeyError, IndexError):
        return False
