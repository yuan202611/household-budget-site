# Hearthbook

A little clarity for the life you share. Hearthbook is an original, offline household budget site with warm paper colors, evergreen accents, and a local-first ledger.

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/yuan202611/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/yuan202611/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

## Open it

Double-click **app/index.html** in Chrome, or run the included preview server with Node.js 22.18 or newer:

```sh
node serve.ts
```

Open http://localhost:8080. No package installation or build step is needed. The app itself makes no external network requests and uses no third-party JavaScript libraries, fonts, or images. The README badge above is outside the app.

## Your household, in balance

- **Dashboard:** monthly income, spending, surplus, savings rate, six-month cash flow, spending shares, and recent transactions.
- **Transactions:** add, edit, and delete income or expenses; filter by month, category, type, or keyword; export the filtered ledger as CSV.
- **Budgets:** edit six monthly category limits, see the amount remaining, and identify overspending by color and text.
- **Insights:** six-month totals, category analysis, and a month-by-month review. Select a month in the review to open its transactions.

Every merchant name in the ledger opens its edit form. Forms support keyboard navigation and Escape to close. On a phone, wide transaction tables can be scrolled horizontally while the page stays within the viewport.

## Demo data and privacy

On first opening, 25 fictional transactions are generated for each of the current month and five prior months, relative to the device date. Dates in the current month never go beyond today. A newly encountered month is seeded once; deleted demo transactions stay deleted. Figures are USD, stored and calculated in integer cents. Budget limits apply to all months.

Changes stay in this browser's localStorage. There is no login, sync, bank connection, or server database. The browser reports if storage is unavailable; changes then last only for the current visit. A file URL and an HTTP URL have separate browser storage. Clearing site data resets the ledger, so export anything you want to retain. CSV exports include positive amounts plus an explicit income/expense column and escape formula-like text.

The savings rate is (income minus spending) divided by income; with no income it displays zero. The 20% savings reference is a flexible planning benchmark, not a promised outcome.

## Source map

- app/index.html — accessible shell and transaction, budget, and deletion dialogs.
- app/styles.css — original responsive design.
- app/data.js — categories, calendar-relative sample data, storage, and accounting.
- app/charts.js — original SVG bars and CSS spending ring.
- app/app.js — route rendering, forms, filtering, and CSV export.
- main.ts, serve.ts, vendor/makefun-frontend.ts — official kit hand-in and preview files.
- shots.json — actual screenshot routes and viewport sizes.

## Produce the submission output

PowerShell:

```powershell
New-Item -ItemType Directory -Force out
$env:MAKEFUN_OUTPUT_DIR = "out"
node main.ts
```

This copies app/ and screenshots/ and builds out/dossier.json with the unmodified official library. out/ is not committed.

## Verification

Tested in installed desktop Chrome at 1280 px and phone layout at 390 × 844: all four routes; expense and income creation; edit, delete and cancel; reload persistence; budget changes and overspending; month, category, type and keyword filters; CSV content; direct file opening; and date simulation at January 1, 2027. Screenshots are unedited Chrome captures of the delivered site.

MIT licensed. Built in a single Codex conversation for make.fun.
