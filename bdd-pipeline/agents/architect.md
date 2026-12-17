<!-- slot: archCheck -->
**Separación**: las reglas (`validate`, `shopping`) reciben datos y devuelven datos; leer y escribir archivos queda en `load_*`, `outputs`, `check` y `build`. Solo biblioteca estándar en `planner.py`.
<!-- slot: propertyTests -->
**Property tests** en `tests/test_properties.py` con `random` y semilla fija, sin sumar dependencias: invariantes de las reglas que tocó la feature. Listo cuando cada regla nueva con una propiedad expresable tiene la suya.
<!-- slot: architectGreen -->
`python3 planner.py check` y `pytest -q tests --ignore=tests/acceptance`
