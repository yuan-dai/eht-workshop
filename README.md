# EHT Workshop 5.1 — Equipment & calibration update

A targeted update to the v5.0 mobile-first interface. The original v1 backup format, IndexedDB key, app identity, seed data, build templates, combat formulas, and optimizer algorithm are unchanged. This ZIP contains app files only; your personal roster and gear are stored on your device, not in the ZIP.

## Install over v5.0

1. In the existing app, open Settings → Backup & restore → Export backup. Save the JSON backup somewhere safe.
2. Extract this ZIP. Upload **all 13 files** into the root of the same GitHub Pages repository, replacing matching filenames. Keep the repository and published app URL unchanged.
3. Open the app online. Check that the header reads **5.1**. The updated service worker may require reopening the app again after it installs. Do not uninstall the app or clear website storage.
4. Verify the hunter and equipment counts. Only import the exported backup if necessary: importing replaces local data.

## What changed

### Equipment workflow

- Hunters → select a hunter → Equipment → tap any slot (occupied or empty). The slot picker retains the hunter context and provides a Back button. Tap the current item for its details, or choose another compatible item directly from storage. The source selector can also show gear equipped to other hunters. Changing assignments returns replaced equipment to storage, and transfers require confirmation. Compatible weapon classes are enforced.
- To unequip one item, open its slot or gear details and choose **Unequip to storage**. The item and recorded rolls remain in inventory.
- To remove all assignments, open **Gear → Manage equipped gear → Unequip all**. The same screen can be opened for one hunter through **Equipment → Manage**. Locked items are excluded by default; explicitly select **Include locked equipment** to move them too. The items retain their lock status. An immediate Undo action is available until the notification expires or the data changes.
- The gear-detail assignment picker also supports planned hunters independently of the optimizer. To manually move or replace a locked item individually, unlock it first.

### Calibration

- Hunters → Calibrate stats, or select a hunter → Calibrate CRIT / EVA.
- Enter displayed in-game CRIT/EVA percentages measured outside combat. Match the measurement state to the game. Automatic mode uses recorded gear and recorded CRIT/EVA rune bonuses to select a starting state for each hunter; override it when necessary.
- Expand **Technique & innate grades** for each hunter to inspect and edit that hunter's Secret Technique ASPD percentage and all innate stat grades. The individual calibration screen opens these fields by default.
- Blank observations preserve existing calibration. You may save technique/grade edits without re-entering CRIT/EVA. Bulk saves validate all entries before committing any changes. Unsaved calibration edits prompt before leaving the screen.
- CRIT/EVA innate residuals remain measurement-based; editing a grade does not invent a CRIT/EVA contribution. ASPD grade and the per-hunter Secret Technique ASPD percentage feed the existing speed formula. Other Secret Technique bonuses are shared in Settings.

### Optimizer

- **Rebuild all eligible loadouts** (default): starts with participating hunters' unlocked gear removed; searches the eligible gear pool and storage. The original assignments remain a safe incumbent.
- **Improve current loadouts**: starts from existing assignments and may swap or replace unlocked gear using both equipped and stored items.
- **Fill empty slots only**: keeps existing assignments and uses unlocked storage gear for empty slots.
- Locked gear and ineligible hunters remain protected. Eligibility uses the existing configured-hunter and valid-loadout rules (and the Include planned hunters setting).
- Search effort defaults to **Maximum (10)**. You may select a faster search under Search effort. This is a heuristic search, not a guarantee of a global optimum. Review the plan before applying it; assignments are changed only in this app.

## Other workflows preserved

- Craft: record gear rolls, evaluate and save, or generate filters.
- Gear: search, filter, sort, inspect recommendations, edit and lock items.
- Hunters: requirements, build templates, individual bonuses, calibration.
- Settings: shared bonuses, Index JSON import, build templates, advanced calculations, backup and restore.

## Verification and limitations

JavaScript syntax checks and direct JavaScript tests covered navigation state, manual assignment and replacement, bulk unequip and undo, locked item protection, grade/technique and observation saves, atomic validation, v1 data migration, localStorage persistence, and the optimizer worker in all three modes at depth 10. The actual Safari/iPhone UI and browser IndexedDB/service-worker upgrade were not verified in a live browser because local navigation is blocked in the test environment. Export your backup first. No new or unverified game formulas were introduced.
