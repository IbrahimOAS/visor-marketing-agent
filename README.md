# VISOR Marketing Agent

Automates the VISOR Growth OS flow around one rule: market identity transformation, not fitness.

## Setup

1. Install Node.js 20+.
2. Copy `.env.example` to `.env` and add `OPENAI_API_KEY`.
3. Run a command:

```bash
npm run bootstrap
npm run weekly
npm run daily
npm run ads
npm run analytics -- --file data/analytics-sample.csv
npm run campaign -- --theme "Become Your Future Self"
npm run flow
```

Outputs are written to `outputs/` with dated filenames.

## Commands

- `npm run bootstrap` creates the starter folder structure.
- `npm run daily` creates a daily reel, carousel, story, X post, push notification, and CTA.
- `npm run weekly` creates a weekly growth plan.
- `npm run ads` creates 10 paid ad concepts.
- `npm run analytics -- --file path/to/results.csv` reviews performance data.
- `npm run campaign -- --theme "Theme"` creates a campaign plan.
- `npm run flow` runs the daily package every time, weekly planning on Mondays, and analytics review on Fridays when a data file is provided.
- `npm run check` verifies required files and environment.

If no API key is set, the agent writes the exact prompt package to `outputs/` so it can still be run manually.

## Suggested Schedule

Run this once per day from Task Scheduler, cron, or any automation tool:

```bash
npm run flow -- --file data/analytics-sample.csv
```

Monday creates the daily package plus weekly plan. Friday creates the daily package plus analytics review. Other days create the daily package.
