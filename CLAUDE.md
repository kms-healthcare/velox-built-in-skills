# CLAUDE.md

This repo holds exports of the skills built into the Velox app.

- `skills/` is generated from `baseline.json`. Never edit it by hand: change a skill in the app, then
  run `node scripts/baseline.mjs sync --app <a checkout of the Velox app>` and commit the result.
- `node scripts/baseline.mjs check` and `node --test scripts/baseline.test.mjs` are what CI runs. Node 24.
- This repo is public. Nothing private goes in it: no client names, no internal hosts or private repo names.
