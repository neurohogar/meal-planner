# Structured menus

Objective: apply the retro of 2026-12-09 (items 1-6). Branch: `feat/structured-menus`. Delivery: single branch, user decides push/PR. Test runner: `python3 -m unittest discover -s tests`.

## Specs

- S1 (retro 1): an `AGENTS.md` index: read the house rules before planning, where menus live and how they are named, "Escribí el contenido en español rioplatense."
- S2 (retro 2): dishes as structured data with ingredients and per-serving quantities, menus as a list of dishes per day. A script generates the shopping list and validates: no dish repeated within the week, no tomato, chickpeas at most once a week, at most 2 pasta dinners. Wired into a pre-commit hook.
- S3 (retro 3): one source of truth for the household food rules; `profile.md` health only; drop the rules from menu headers; delete the duplicated memory.
- S4 (retro 4): edits happen on structured data and the markdown is regenerated (no sed on tables).
- S5 (retro 5): decide which memory system wins for this project; disable the Engram hooks for this project if possible.
- S6 (retro 6): price/season source. Assumption: no authorized price source exists; report as a pending decision.

## Tasks

- [x] T1 S1-S6 baseline: commit existing markdown (47f43e8)
- [x] T2 S2,S4 planner script + tests (inline) — RED: ImportError / side-dish test failing; GREEN 13/13 (51cea18, 1ecce3b)
- [x] T3 S2,S3,S4 migrate data to TOML, regenerate markdown (inline) — build+check exit 0 (1ecce3b)
- [x] T4 S2 pre-commit hook (inline) — blocked a commit repeating César in week 1, exit 1 (73a14c0)
- [x] T5 S1,S3,S5 AGENTS.md, project settings, profile/memory cleanup (inline) (see last commit)
- [ ] T6 S6 price/season source — pending user decision: no authorized source available

## Log

- L1 (2026-12-09, user): "hace todo" (after the retro listing items 1-6).
- L2: memory decision for S5: built-in file memory wins; Engram plugin disabled for this project, so this document has no Engram mirror.
- L3: shopping lists are now computed from per-dish ingredients, so quantities differ slightly from the hand-made lists; pantry items moved to "Revisar en la despensa".
- L4: S5 verification pending: the Engram plugin opt-out in .claude/settings.json takes effect on the next session.
