# EHT Workshop 5.8

Per-hunter equipment application, manual roster order, unlimited hunter records, and synchronized grades.

## Install

1. Export a backup from **Settings → Backup & restore** in the existing app.
2. Extract this ZIP and upload **all 17 files** to the root of the **same GitHub Pages repository**, replacing matching files. Include `speed.js` alongside `calibration.js`, `triage.js` and `workflows.js`.
3. Open the existing app URL online. Allow the update to install, then close and reopen if necessary. Check that the header shows **5.8**.
4. Check your existing hunters and equipment. Restore the backup only if needed; importing replaces local data.

Keep the same published URL and website storage. The package contains application files, not your personal roster. No build command or package installation is required.

## Calibrate CRIT and EVA

Keep your gear and runes equipped. Make sure the recorded equipment and rune bonuses match the game, then open **Hunter → Calibrate** and enter the current displayed CRIT and/or EVA totals. Blank observations preserve saved measurements. The calculator subtracts modeled shared bonuses, each hunter’s technique and characteristic, and the capped gear/rune contribution to estimate the individual residual. The remaining controls are CRIT/EVA technique and innate grade. Grade changes save immediately to the single hunter grade record, independently of measurements or technique changes. All grades, including CRIT and EVA, are also editable in **Edit hunter → Details** and display the same values. Use **Save calibration** for measurements and technique edits. Correcting grade metadata does not overwrite any measured CRIT/EVA residuals. Previously saved grades are retained; unsaved edits from earlier versions cannot be recovered from the app. ASPD grade and technique are also editable in **Runes & bonuses → Attack speed**; shared guild ASPD is under **Settings → Shared bonuses**.

The earlier ASPD measurement screen is removed. Imported v5.5 measurement fields are accepted and remain inert for backup compatibility; neither the old weapon reference nor the measurement-derived offset participates in any calculation. No new automatic-weapon record is created. Existing CRIT/EVA calibrations are migrated once, without changing their predictions for the same characteristic. If a characteristic has changed since an old measurement, recalibrate CRIT/EVA once.

## Formula-based attack speed

The model uses the actual recorded weapon interval, the innate ASPD grade, characteristic, technique, guild, Index/global, other ASPD bonuses, gear and runes. The existing Quicken/Fury model is retained. Before the floor is applied:

`interval = weapon base × (1 − total ASPD bonus / 100) / (Fury + Quicken contribution)`

Outside Fury, use 1 in place of Fury. The minimum is 0.25 s by default. With no recorded weapon, the profile labels a configured base estimate **Planned weapon**; the optimizer cannot count an empty weapon slot as meeting a speed threshold. A real recorded weapon is required for a complete usable build. Enter its actual interval where possible. Class/family fallback intervals are planning assumptions.

The seven calibrated records in the supplied backup support the additive model: the two Paladins match exactly, and the Sorcerers match to within 0.005 seconds (display precision). In particular, a 52% bonus gives 2.00 × 0.48 = 0.96 and 2.50 × 0.48 = 1.20. The sample does not separately verify Quicken, Fury, other innate grades or every gear interaction.

## Characteristics

The hunter list displays each characteristic beside the hunter’s name, and the profile summarizes its modeled effect. The shared engine uses Heroic/Swift/Thickheaded ASPD, Heroic/Strong/Fragile ATK, Sharp/Dull CRIT, Nimble/Sluggish EVA, movement bonuses, and Man of Steel's separate 0.90 incoming-damage multiplier in the survival proxy. That multiplier is not added to gear DD chance. Party effects (Charismatic, Strong Leadership, Dead Weight) remain situational; without actual party composition and activation conditions they are not assumed to be permanently active. Noncombat effects are not modeled. Official documentation confirms effect directions; numerical characteristic values come from the community wiki (see references).

## Optimize

Rebuild, Improve and Fill empty slots remain separate from Craft. Maximum depth **10** remains the default. The optimizer uses the chosen real weapon and the rest of the equipment together to meet speed thresholds. It reports unmet targets when inventory is insufficient. It is a heuristic, not an exhaustive proof of the best assignment. Locks, class compatibility, priorities and achieved-speed protection remain enforced.

Open **Optimize → Recommended sets → [hunter] → Equip set**. The single Equip set button is fixed above the navigation bar while reviewing that hunter. It applies only that hunter's proposed set to the saved inventory. The remaining recommendations remain available. There is no roster-wide apply or equipment-coverage action. Transfers from another hunter and removals without a replacement require confirmation; the other hunter's slot may temporarily be empty until you apply their set. Replaced equipment returns to Storage. **Undo last set** reverses the latest application. The app records ownership locally; you still equip the items manually in the game. A new calculation or unrelated data change invalidates pending recommendations.

## Retained workflows

### Craft

Craft opens directly to equipment entry. **Guide** is a secondary action and browsing it preserves an unfinished item. Optional name, enhancement and other details stay collapsed.

| Result | Meaning |
| --- | --- |
| Green: **Soriks upgrade** | Useful improvement for that hunter on a comparable recorded basis. |
| Green: **Soriks potential** | Promising, with an unknown value or quality difference preventing confirmation. |
| Green: **Soriks spare** | Useful to that hunter, including combinations needing other equipment changes. |
| Red: **Dismantle** | Redundant comparable stock, or no modeled use under the conservative checks. |
| Amber: **Review** | The recorded information cannot support a confident decision. |

**Save** and **Discard** stay in fixed positions and work independently of the recommendation. Save adds the item to Storage. Discard clears only the unsaved entry. Equipment type, tier and weapon class remain selected for the next item, and Undo is available. No action changes equipment inside the game.

The fast check includes every nonempty hunter, including Planned hunters even if the optimizer currently excludes them. P1 takes priority when hunters compete; an item useful only to a lower-priority hunter is still retained. Craft does not run a full optimizer search for each item.

Redundant-stock rejection requires enough distinct, comparable, no-worse items to cover the entire compatible roster. Locked gear and externally reserved items do not become free spare stock. Unknown properties, different base quality and empty slots prevent unsupported rejection. Useful combinations can remain spares even when one immediate replacement would not improve the current set.

### Hunters and Gear

Use **Hunters → Reorder** and the up/down arrows to set a persistent manual order. **+ Add** creates a new hunter without a fixed slot limit. Use **Hunter → Edit → Delete hunter** to remove a record; its equipped items return to Storage. Unlock locked gear before deleting. On first migration, unused legacy placeholders are removed; meaningful or owned legacy records are preserved. The roster's manual order is separate from optimization priorities.

Hunter profiles group key stats and target progress together. Each equipped slot has its own **Unequip** action; tap the slot to choose replacement gear. Ordinary unequipping moves the item to Storage with Undo. A locked item's removal requires confirmation and preserves its lock.

Gear displays the **current hunter name or Storage** for every item. Search, slot and location filters stay on the page. Manual assignment, editing and locking remain available without running Optimize. There is no bulk unequip action.

Routine rune edits show ASPD, CRIT, EVA and existing nonzero bonuses. Other runes, speed settings and advanced combat values remain in disclosures. The light/dark interface retains consistent 48px form controls, 16px input text, safe-area spacing and secondary touch targets of at least 44px.

## Data compatibility

The v1 backup format, IndexedDB key, application identity and seed data are retained. Existing profiles, targets, priorities, inventory IDs, individual techniques and CRIT/EVA calibrations remain available after import and reload. Old ASPD measurements are no longer needed and are ignored; the original backup remains compatible.

The supplied 5.3 interpretation of legacy `baseCrit` plus an individual CRIT technique is retained. Marked legacy totals include that technique once. A fresh CRIT observation replaces the legacy value. If you manually used the unreleased 5.2 build with an unmarked, already-adjusted `baseCrit` and a CRIT override, enter the current in-game CRIT total once to resolve that older ambiguity.

## Validation and limits

For 5.8, 42 automated checks passed using the supplied backup, real optimizer code, synthetic transfers and a 390×844 Chromium DOM preview with the actual app scripts and styles. Verified per-hunter application, persistent ownership in serialized state, transfer confirmation/cancellation, remaining recommendations, undo, roster order, additions beyond 30, safe deletion, and preservation of all 164 gear records and seven calibrated hunters. Direct local page navigation was blocked, so live Safari, IndexedDB persistence and service-worker deployment were not tested in this environment.

For 5.7, 24 JavaScript assertions passed using simulated DOM events, a serialized storage round trip and the supplied backup. These cover immediate grade saving, both editor directions, failed observation validation, preservation of existing measurements and inventory, and recording fresh measurements. Actual browser navigation was blocked by the environment.

In the prior 5.6 release, 92 automated assertions passed against the uploaded v5.5 backup and synthetic loadouts, including all seven speed measurements, the preservation of 164 gear records and 30 hunter slots, characteristic migration, current-gear CRIT/EVA calibration, removal of the speed controls, and a depth-10 optimizer weapon-plus-armor test. The browser environment blocked local navigation; live iPhone/Safari rendering, actual browser storage persistence, and service-worker activation remain unverified. CRIT/EVA calibration depends on correct current gear, runes, and buffs. Characteristic combat-output and survival estimates remain planning proxies, not exact in-game DPS or damage simulations.

## References

The two weapon/hunter measurements and the fact that automatic-weapon intervals differ by class come from the user's in-game observations in this conversation. The prior game and design research is retained:

- [Official Hunter documentation](https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter): equipment CRIT/EVA caps and minimum attack interval. Equipment caps differ from the hunter's total displayed percentages.
- [Official Hunter Characteristics](https://evilhunter.zendesk.com/hc/en-us/articles/360039887431-Hunter-Characteristics).
- [Community characteristic magnitudes](https://evil-hunter-tycoon.fandom.com/wiki/Hunter_Characteristics).
- [Official Chaos option modification](https://evilhunter.zendesk.com/hc/en-us/articles/24404869683225-How-to-use-the-Chaos-Option-Modification-function): DD is a chance of damage reduction, not an equivalent percentage of unconditional reduction.
- [Sasvatara progression guide, version 1.373, community mirror](https://www.scribd.com/document/937354907/Eht-Comprehensive-Guide-by-Sasvatara-1).
- [Excision/Riddim class-build guide, community mirror](https://www.scribd.com/document/699970593/EvilHunterTycoon-full-guide).
- [Apple layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout).

Community build targets remain editable planning suggestions. The EVA technique maximum of 10% follows the user's in-game correction. Existing user targets are not overwritten by guide suggestions.
