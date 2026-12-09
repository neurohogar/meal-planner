<img src="assets/icon.svg" width="64" height="64" alt="">

# meal-planner

Menús semanales y listas de compras. Las reglas y los platos están en `recetas.toml`; cada semana en `menus/<lunes>.toml`.

```sh
python3 planner.py build   # regenera recetas.md y menus/*.md
python3 planner.py check   # valida las reglas de la casa
git config core.hooksPath .githooks   # activa el chequeo antes de cada commit
```
