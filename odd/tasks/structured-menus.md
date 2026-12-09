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
- [ ] T2 S2,S4 planner script + tests (inline)
- [ ] T3 S2,S3,S4 migrate data to TOML, regenerate markdown (inline)
- [ ] T4 S2 pre-commit hook (inline)
- [ ] T5 S1,S3,S5 AGENTS.md, project settings, profile/memory cleanup (inline)

## Log

- L1 (2026-12-09, user): "hace todo" (after the retro listing items 1-6).
- L2: memory decision for S5: built-in file memory wins; Engram plugin disabled for this project, so this document has no Engram mirror.
