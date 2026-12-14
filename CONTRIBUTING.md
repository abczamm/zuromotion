# Contributing

Thanks for helping. The most valuable contributions are **failures you hit and the fix**.

## Ways to contribute
1. **A failure case**: open an issue with the brief, the agent and model, what looked wrong, and a screenshot or contact sheet. Better: a PR adding a row to `skills/zuromotion-qa/references/common-failures.md`.
2. **A style pack**: copy `skills/zuromotion-styles/references/style-flat-vector.md`, fill every field, add the theme to `skills/zuromotion-kit/assets/src/zuromotion/themes.ts`, add a row to the table in `skills/zuromotion-styles/SKILL.md`.
3. **A kit component**: pure function of the frame, typed, exported from `index.ts`, no CSS transitions, no randomness, documented in `zuromotion-kit/SKILL.md`.
4. **A tested agent**: tell us which agent you ran it on, which folder worked, and what broke.

## Rules for skill text
- `name` equals the folder name, lowercase with hyphens.
- `description` is a single plain line, no `: ` inside, says what it does and when to use it, includes Indonesian and English trigger words.
- `SKILL.md` body under 500 lines. Put detail in `references/` and tell the agent when to read it.
- Instructions in English, user-facing output defaults to Indonesian, switches to English only when the user asks.
- Do not name agent-specific tools in instructions. Write "if you can run shell commands".
- Never claim something works unless you ran it.

## Before a PR
```bash
npm run validate
npm test
```
Add a test for any new script behavior.
