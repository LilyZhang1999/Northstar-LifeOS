# Northstar LifeOS v1.2 — Notion CSV Bridge (2026-11-27)

**Status: read-only, local CSV import. This is NOT a live Notion API connection or automatic synchronization.**

Northstar now has a **Notion Projects** page to visualize your EXISTING Notion Projects and Tasks databases without creating or editing any Notion pages.

### Import your existing databases

1. In your current Northstar version, select **Data & Settings → Export JSON**. Keep the backup somewhere private.
2. Open each EXISTING Notion Projects and Tasks database in Notion, choose `••• → Export → Markdown & CSV`. Unzip the downloaded archive and find the appropriate CSV files. In Notion, choose a view that includes the columns you need; some views may omit properties.
3. Open Northstar v1.2 using **the same browser and origin** as v1.1 if possible. Otherwise use **Data & Settings → Import JSON** to restore the original Northstar backup. Opening a new file path, local server URL or hosting domain may create a new browser storage origin.
4. Open **Notion Projects** in the Northstar sidebar. Choose the Projects CSV, review the auto-detected field mappings, and click **Confirm import**. Then repeat for the Tasks CSV.
5. Check that imported project names, task statuses, relations and counts look correct. If a status is unrecognized, Northstar shows it as unknown and excludes it from completion-rate calculations.
6. Later, export new CSV files from Notion and re-import to refresh the read-only snapshot. **You must import again to see changes made in Notion.**

### Fields and limitations

- Maps common English and Chinese column names for: project/task name, status, due date, relation/project, priority, Notion URL and page ID. You can choose any column using the mapping selectors.
- Quoted CSV fields, Unicode and multiline text are supported.
- Tasks are matched to projects only when the relation column contains an exact project name or a matching Notion page URL/ID; unmatched relations remain visible, and no matches are guessed.
- Completion percentages use **known task statuses** (`Done`, `Complete`, `已完成`, etc.) as the numerator and all **recognizable, active statuses** as the denominator. Unknown statuses are excluded and counted separately; canceled statuses do not count as active tasks.
- Each successful Tasks import creates a timestamped progress observation. The graph uses real imports only; it does not fabricate data for missing days.
- Refreshing imported data replaces only the respective Notion snapshot stored in Northstar. It does **not** delete or rewrite Northstar daily entries, goals, gates, jobs or reviews. Previous aggregate observations remain in the historical chart, although earlier imported task-by-task contents are not retained as versions.
- CSV exports may omit some Notion relations, metadata, comments or content. Notion itself remains the source of truth.
- All imported data stays in your browser's `localStorage`. Full **Northstar JSON backup** includes the imported Notion snapshots and is therefore private. Do not commit backup files to your public GitHub repo.
- Browser storage has limited capacity. Imports larger than 3 MB are blocked, and if an import cannot be saved the app reverts it and shows an error.
- A Notion ChatGPT connection is separate from this website. To implement **true authenticated automatic sync**, the app will need a secured server-side service with Notion permissions. Never put a Notion token in frontend JavaScript, `localStorage`, or public GitHub files.

### Compatibility / regression

- Local storage key stays **`northstar-life-os-v1`**.
- Original `schemaVersion: 1` remains valid: v1/v1.1 JSON backups load without the optional `notion` field.
- The Daily Check-in save/edit logic from v1.1 is unchanged.
- `node tests/notion-bridge.test.cjs` checks CSV parsing, field detection, statuses and relations.
- Browser-level UI testing is recommended locally after deployment; the automated test environment used to prepare this branch blocked browser navigation.

---

## v1.1 — Daily Check-in history editing fix (November 25, 2026)

**Fixed:** v1.0 saved daily entries by `date`, but tried to find them using `id`, so clicking **查看/编辑** returned a blank form. In v1.1:
- Previously saved daily logs are retrieved by `date` and populate all fields.
- Daily date selection and history **查看/编辑** choose the intended date explicitly.
- After saving, the form stays on that date and displays the saved values.
- The save action now says **更新当天记录** when a saved day is selected.
- The **+ 记录今天** button reliably opens today's entry, even after editing a historical date.
- The history list can show older entries with **查看更多历史记录**.
- The localStorage key (`northstar-life-os-v1`) and JSON schema version (`1`) are unchanged, so existing v1 data remains readable.

### IMPORTANT: Preserve your existing records when upgrading

1. Open the **old version** in the browser and location where you entered your data.
2. Open **数据与设置 / Data & Settings → 导出完整数据 · JSON** and save a backup. **Do this before opening/replacing the new version.**
3. Open the v1.1 standalone HTML or the `index.html` from v1.1 source.
4. If your old records are not already visible, choose **数据与设置 → 恢复备份 · Import** and select the exported JSON file. Import replaces the new version's current data, so back up anything you've entered in the new version first.
5. In **Daily Log**, click a history row's **查看/编辑** to verify its fields are populated; update an entry and refresh the browser to verify it persists.

Browser `localStorage` is scoped to the browser and origin. A newly downloaded `file://` HTML file, a different file location, or a different browser may not share storage with the older HTML, even though the storage key stays the same. **JSON Export/Import is the reliable migration method.**

# Northstar · Personal Operating System

A modifiable, offline-first personal development tracker for the 2026–2036 vision: **The World × Ten of Cups** — professional autonomy **and** a fulfilling life.

## Run it

**Simplest:** unzip and open `index.html` in your browser. The app works without installing packages. For more reliable browser storage, run a local server instead:

```bash
cd Northstar-LifeOS
python -m http.server 8000
```

Open http://localhost:8000 in the same browser each time. Keep the server running while you use the app, and stop it with Ctrl+C.

> Browser storage on `file://` pages may be inconsistent. If data persistence is important, use `http://localhost:8000` or deploy as a static website. Because storage is tied to browser + URL origin, changing between file://, localhost and an online deployment **will not sync data**. Use JSON export/import for migration.

## What is included

- **Overview:** live weekly summaries, goal Gate completion and time-series charts (30/90/180 days).
- **Daily log:** real dated deep-work, applications, coding, product development, sleep, energy, mood, autonomy, social connection and reflection.
- **Goals & Gates:** short (through Spring 2027), medium (2027–2030), long (2030–2036); fully editable goals, timelines, milestones and evidence.
- **Career pipeline:** application stage, company, job, work-authorisation notes, job link, next action.
- **Weekly review:** verifiable outputs, obstacles, root-cause hypothesis, next week's one experiment.
- **Vision:** editable mission and Dan Koe's six principles as a guide.
- **Data:** local autosave, full JSON backup/recovery, CSV for daily logs.

All initial milestones are **unchecked**. There are **no invented historical logs** or trend points.

## Making the platform yours

1. Open **Vision** and edit the 6-month, 3-year and 10-year vision.
2. Open **Goals**. Rename, delete, add goals or Gates. Keep goals verifiable.
3. Open **Daily Log** and record data for the day; use empty fields rather than a false zero.
4. Add individual applications in **Career**; you don't need to enter every single job if it's too much work.
5. Write one **Weekly Review** each week. Check the actual trends in Overview.
6. Use **Data → Download JSON** at least weekly and before editing the source code.

## Architecture / Extend it

- `index.html`: app shell, sidebar, dialog, script/style inclusions.
- `styles.css`: all design tokens, layout and responsive styling.
- `app.js`: state model (`initialState`), CRUD, local persistence, views, chart rendering, event delegation.
- `PLATFORM_BUILDER_PROMPT.md`: detailed prompt to hand to an AI app builder for a full-stack, synced version.

### Add a metric

1. Add to `METRICS` (e.g. `walking:['Walking','minutes']`).
2. Add the field in `renderDaily()` and `dailySubmit()` and `loadDateIntoForm()`.
3. Add the field to `exportCsv()` if you want it in exported data.
4. If its data shape isn't a daily number, adapt the data extraction in `drawChart()`.
5. After changing any stored data structures, bump `schemaVersion` and add a migration function in `validated()`, rather than breaking imports.

### Add a page

1. Add a `[data-view]` navigation button in `index.html`.
2. Add a label to `viewNames` and a `renderNewPage()` in `app.js`.
3. Register it in the `views` object in `render()`.
4. Use delegated `data-action` buttons with `handleAction()` for extra interactions.

### Privacy and limitations

- Local storage is **not encrypted**, private only in the sense that the app does not send it to a server. Anyone with access to your unlocked browser profile may access the data. Do not store ID numbers, confidential research data, immigration documents or medical details.
- No remote backup or cross-device sync.
- Reset and JSON import can replace data; backup first.
- This is a self-management tool, not immigration or medical advice.
- If you later add login/cloud storage, implement actual authentication, user-specific access control, encrypted transit, private databases, GDPR/CCPA considerations where applicable and backup/restore testing.
- Any professional product built from PhD code or developed alongside employment may be subject to university/employer intellectual-property rules and immigration employment restrictions. Check relevant agreements before publishing or commercializing.

## What counts as progress?

*Leading indicators:* protected work sessions, learning-through-building, applications, sleep, self-direction.

*Lagging indicators:* Gates closed with evidence, manuscripts completed, interviews, offers, product adoption.

A high weekly productivity score is never a substitute for health, real relationships or decision autonomy.

---

Version 1.0 · No accounts / no backend / no analytics tracking / no fabricated history.