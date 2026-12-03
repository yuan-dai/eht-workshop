# EHT Workshop v2.0 — update your existing app

## Update without losing data (iPhone)

1. In your **installed** EHT Workshop Home Screen app, tap **Export backup** and save the JSON to Files or iCloud Drive. This is the current data on your phone. Keep it private.
2. Download and extract the v2.0 ZIP in Files. The archive contains public app code and a generic empty inventory, not your personal roster.
3. In Safari, sign into GitHub and open the existing `yuan-dai/eht-workshop` repository. Select **Add file → Upload files** (Request Desktop Website if necessary). Select the extracted files, not the ZIP or its containing folder, and commit them to the same `main` branch at the repository root, replacing the files with the same names. Do not create a new repository, unpublish Pages, change the custom domain, or clear site data.
4. Check the repository's Pages deployment has completed. Open the existing Home Screen app while online, close it through the app switcher, then open it again. The header should say **v2.0**. The service worker installs the new cache and activates after all assets are available. If the old version is still shown, reopen online once more after the GitHub deployment finishes. Do not uninstall or clear website data to force an update.
5. Your roster, settings, real equipment, owners, locks and applicable filter checkmarks load automatically from the same IndexedDB database. The migration removes demo-flagged items and removes the invalid DR stat from items, preferences, and filter lists. It does not turn DR into DD. Existing real items are retained even if their only old roll was DR. All unassigned slots are assumed empty.
6. If the updated app does not show your latest data, tap **Import backup** and select the private JSON you exported in step 1. Old backup files are accepted and migrated automatically. Import replaces the current local data after confirmation; use your latest backup, not the original starter backup if you've added gear since then.
7. Once **Offline ready** appears, test Airplane Mode, closing and reopening the app. Export a fresh backup after confirming the migration. No laptop is needed for optimization.

## Optimizer

- **Build from scratch** (default): consider all unlocked eligible gear, including storage and equipped items, starting with empty unlocked slots. Locked gear stays put. The previous allocation is retained as a safety incumbent if the rebuild does not improve the weighted objective while preserving achieved speed targets and satisfied required effects.
- **Fill empty slots only**: preserve every existing assignment; distribute stored unlocked gear into vacant slots.
- **Optimize existing builds**: start with the current assignments, consider exchanging and replacing unlocked gear.
- Quick: globally match each equipment slot across hunters via maximum-weight assignment. Advanced and Deep add bounded coordinated two-slot searches. Whole-roster optimization remains a heuristic across complete sets; not exact combat DPS or a guarantee of the global multi-slot optimum.
- Incomplete loadouts are permitted. If a Chaos Dark Lord has no Dodge weapon, the app may still recommend armor, gloves and other slots. It will not newly assign a wrong-effect weapon to that designated slot. Missing required effects and unknown speed inputs are reported. Conflicting duplicate slots or invalid weapon classes must be fixed; unconfigured profiles are excluded.
- Approve the proposed assignments to save them. Changes are never applied automatically.

## Crafting and inventory

Run the filter checklist for the chosen slot, tap Use to prefill stat types, enter real rolls, evaluate and save useful gear directly to storage. Unassigned slots are empty, not missing records. DD is the chance of reducing damage taken by 25%; DR is no longer an ordinary gear roll. Dismantle candidates require review. Locked equipment, rare effects, unknown mechanics, incomplete profiles and differing base item strengths remain reasons for caution. The optimizer models entered gear only, not gear that is absent from the app.

## Data and limitations

No external calculation service, cloud database or account integration. The public repository hosts static app files only. Keep private JSON backups out of GitHub. Local storage may be lost if app/site data are cleared or iOS evicts it. No automatic device-to-device sync. Historical editable speed formula, stat caps, effect preferences and target weights remain as in the previous version; unique skills, virtue effects and absolute combat performance are not modeled. New tiers may require base interval overrides. Future profiles are configurable, not verified optimal targets.

## Verification

The revision was tested using the original private roster backup, containing 20 active hunters and 18 demo items. A separate engine test verified removal of all 18 dummy records, DR removal, idempotent migration, preservation of a genuine item and assignment/lock, all three optimizer modes, armor-only assignment to all 20 active hunters, required Dodge and Stun restrictions, no duplicated slot assignments, and correct maximum-weight matching. A mobile-sized Chromium fixture with a simulated local database and a real Blob worker passed migration, optimization/application, and equipment evaluation/saving. The test environment blocked real HTTP/HTTPS navigation, so deployment on live GitHub Pages, actual iPhone Safari storage and service-worker update on your device remain unverified.
