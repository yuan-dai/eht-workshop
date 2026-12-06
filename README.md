# EHT Workshop 5.0

Mobile-first interface rebuilt from scratch. Uses the v4.4 calculation engine and existing v1 data schema, with the original IndexedDB database key, app identity and backup format. No personal roster or inventory is included in this package.

## Update
1. Export a backup in the old app.
2. Upload every file from this ZIP into the root of the existing GitHub Pages repository, replacing matching names. The old `requirement-ui.js` can be deleted; it is no longer loaded.
3. Reopen online and check the header says 5.0. A service worker update may require reopening once. Do not uninstall the app or clear website storage.
4. Your data should carry over; import the backup only if necessary (import replaces local data).

## Workflow
- **Craft**: Record has one persistent equipment type. Enter the actual rolls, see the automatic evaluation, and save directly to inventory. Filters generates relevant combinations, supports checked state and can prefill a new record.
- **Gear**: Browse by slot, search by name/stat/owner, or open Filters for owner and sort. Tap an item for recipient recommendations, assignment, lock, edit, and deletion. Save timestamps identify items with the same names.
- **Hunters**: Roster first. Calibration opens a dedicated entry screen; tap a hunter for summary, requirements, gear, build targets and individual bonuses. Edit changes identity and innate grades. Most settings are saved on field change; calibration uses an explicit save.
- **Optimize**: Select progression stage and (optionally) priorities. Choose rebuild, redistribute or fill only, then find a plan. Review a hunter for exact gear and stat changes. Apply all atomically, then undo if necessary. Assignments are only in the app, not in-game.
- **Settings**: Shared bonuses, build templates, advanced calculations and backup. Import Index JSON here without changing inventory.

## Model limitations
No changes to v4.4 combat math or solver beyond its release identifier. The solver is heuristic, and output is an estimate. Equipment caps, calibrated totals and individual overrides are preserved. Uncalibrated innate CRIT/EVA are not known. No unverified unique effects, combat uptime, stacking or damage formulas are added. Unassigned gear slots are empty. Crafting pool uncertainty is indicated by an asterisk. All processing/storage is local.
