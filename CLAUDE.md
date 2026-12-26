# Working rules

## Communication

- Talk to the user in Italian: simple, concise, plain words instead of jargon.
- Report only what matters, and skip the obvious. Mark each item with an emoji:
  - 📌 important information
  - ⚠️ problem
  - 🔀 deviation from the plan or the request
- When something is unclear, doubtful or contradictory, ask before proceeding.
- Ask every question through the interactive question tool (`AskUserQuestion`), and give the pros and cons of each option in its description.

## Documentation

- Write all docs in English.
- Put all docs in `docs/`. Only `CLAUDE.md` stays in the root, where Claude Code loads it.

## Git

- Each milestone gets its own branch.

## Tests

- Before launching tests expected to take more than 5 minutes, warn the user with an estimated duration.
- Run graphical tests in the background whenever possible, so the main work continues uninterrupted.

## Agent skills

### Issue tracker

Issues and specs are local markdown files under `.scratch/` (the exception to the `docs/` rule). See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: the five canonical role names, unchanged. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `docs/GLOSSARY.md` (wherever a skill says root `GLOSSARY.md`, use this path) plus `docs/adr/`. See `docs/agents/domain.md`.
