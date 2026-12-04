# EHT Workshop v3.0 — mobile interface and optimizer review

## Update the existing app (no new repository or reinstall)

1. Open the same EHT Workshop instance you normally use on your iPhone. Tap **Export backup** and save the JSON privately to Files/iCloud Drive.
2. Extract the v3.0 ZIP in Files. Upload all 12 extracted files to the root of your existing GitHub Pages repository, replacing the old files. `ui.css` is a new required file. Do not upload your JSON backup, the ZIP itself, or the enclosing folder.
3. Commit to the existing publishing branch (`main`). Once Pages finishes deploying, close the existing app, then reopen it online. The header should show **v3.0**. If it still shows the old version, close/reopen again online after the deployment has completed; the service worker must install and activate its new cache. Do not clear website data, change the domain, unpublish Pages, or uninstall the Home Screen app.
4. Your existing hunter roster, inventory, locks, assignments, profiles and settings should load automatically from the unchanged local database key and schema. If necessary, import the latest private backup from step 1. Import replaces local data after confirmation. As in v2, the migration removes demo items and obsolete DR rolls; unassigned slots are treated as empty.
5. Confirm the inventory and roster are correct. Check **Offline ready** and test reopening in Airplane Mode. Export a fresh backup after confirming the update.

## Optimize: review and equip

- Choose Build from scratch, Fill empty slots only or Optimize existing builds, then a search depth.
- The proposed loadouts are grouped by hunter. Each hunter card shows current → proposed model score, score difference, and slot count. Expand **All stat changes for this hunter** for the detailed combined result.
- Each incoming item shows its exact recorded stat rolls, special effects, tier, recorded quality details and permanent inventory ID. No unique manual item name is necessary. Search the Gear tab by a stat, item name or inventory ID. Identical items can share the same name; their rolls/recorded properties distinguish them.
- **Equip** updates one independent move in the planner. If a swap displaces another item or depends on coordinated transfers, **Equip + linked move** or **Equip linked set** applies the required moves together after confirmation. These actions recheck locks, slots, weapon class, speed targets, required effects and the safety of the remaining plan. If an isolated move is not safe, use the linked set or Apply all. A replaced item returns to storage unless the proposal moves it to another hunter.
- The score beside an individual incoming item is the modeled gain if used alone; it is not an additive allocation of the full set gain. The hunter card shows the actual combined projected score. Scores represent weighted goals, not damage-per-second estimates.
- **Apply all remaining changes** approves the pending distribution together. The remaining recommendations refresh after each equip action. **Undo last equip** reverses the most recent optimizer assignment transaction in the current session. Other edits or a new optimization invalidate the previous proposal and undo. Export backups for longer-term recovery.
- The app cannot equip items in the actual game. Use the listed rolls to identify and equip the corresponding pieces in-game, and update the planner to reflect your decisions.

## Hunter and Settings interface

Uniform, labeled touch controls (50 CSS pixels high at phone widths), full-width long selections, collapsible hunter subsections, a compact equipped gear list and stat progress, and categorized Settings. Stat and effect rules are edited one option at a time rather than through a wide table. Crafting and inventory retain their previous workflow and calculation rules.

## Model and data limits

The existing v2 calculation engine and heuristic search are preserved. No external server, accounts, telemetry or game integration. GitHub Pages only hosts static files. IndexedDB stores your data locally; backups are important because clearing site data, removing the installed app, or storage eviction can remove it. No automatic sync across devices. The app uses editable community-derived speed and build assumptions; unique abilities, virtue effects, absolute combat DPS and all equipment-tier mechanics are not fully simulated. Do not dismantle items solely because of a model recommendation. No guaranteed global optimality.

## Verification

The v3 files were syntax-checked and tested in a 430 × 932 mobile-sized Chromium fixture with the prior backup format, a real calculation worker (loaded from a Blob), and simulated local persistence. Verified: 20 same-name armor recommendations with distinct rolls; all 20 empty hunters receive armor; direct equip, undo and apply all; atomic same-slot exchange; locked equipment rejection; an achieved-ASPD two-slot protection test; linked set application; consistent form heights; no horizontal page overflow on Hunter/Settings; profile/stat option editing navigation; crafting filter prefill and saving a new item; saved snapshot reopening. No uncaught JavaScript errors in these tests. Real HTTP navigation is blocked in the test environment, so live GitHub deployment, iPhone Safari rendering, IndexedDB durability and actual service-worker activation on the user's phone were not directly tested. The database key, backup schema and manifest identity are unchanged and the updated service worker includes the new CSS file.
