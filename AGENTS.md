# Meal planner

Weekly menus and shopping lists for Reimon and Agus.

- `recetas.toml` holds the house rules and every dish. Read it before planning menus or suggesting dishes.
- `menus/<monday ISO date>.toml` holds one week each, referencing dish ids from `recetas.toml`.
- Edit only the `.toml` files, then run `python3 planner.py build`: `recetas.md` and `menus/*.md` are generated.
- `python3 planner.py check` validates the rules and is run by the pre-commit hook (enable per clone: `git config core.hooksPath .githooks`). Tests: `python3 -m unittest discover -s tests`.
- Write dish names, notes and menus in Rioplatense Spanish.
- Health context (type 1 diabetes, insulin ratios): `~/.claude/profile.md`.
- New behavior in `planner.py` goes through BDD: rules in `docs/spec.md`, scenarios in `features/`, step handlers in `tests/acceptance/steps/`, driven by `bdd-pipeline` (`bdd-pipeline status`). Changing menus or dishes does not.
