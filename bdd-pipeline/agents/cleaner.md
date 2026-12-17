<!-- slot: coverage -->
**Cobertura**: usá la que informa `crapper` (paso siguiente) y subila donde tenga sentido.
<!-- slot: crap -->
**CRAP**: corré `mkdir -p target/coverage/python && python3 -m coverage run --source=planner -m pytest -q tests --ignore=tests/acceptance && python3 -m coverage lcov -o target/coverage/python/lcov.info && ~/Work/vendor/crapper/crapper --use-existing-coverage planner.py` y bajá a 10 o menos cada función que tocó la feature.
<!-- slot: dry -->
**DRY**: corré `~/Work/vendor/dryer/dryer planner.py` y reducí la duplicación donde sea razonable.
