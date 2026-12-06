# EHT Workshop 5.5

Weapon-aware attack-speed calibration, with the compact iPhone interface and roster-wide craft decisions retained from 5.4.

## Install

1. Export a backup from **Settings → Backup & restore** in the existing app.
2. Extract this ZIP and upload **all 17 files** to the root of the **same GitHub Pages repository**, replacing matching files. Include the new `speed.js` module alongside `calibration.js`, `triage.js` and `workflows.js`.
3. Open the existing app URL online. Allow the update to install, then close and reopen if necessary. Check that the header shows **5.5**.
4. Check your existing hunters and equipment. Restore the backup only if needed; importing replaces local data.

Keep the same published URL and website storage. The package contains application files, not your personal roster. No build command or package installation is required.

## Calibrate attack speed

ASPD calibration uses a **“naked” hunter**: remove all equipped gear, leaving the game's automatic weapon. That weapon still has an attack interval, and its value differs by class. Enter its actual value manually for each hunter; the app does not assume a universal automatic-weapon interval.

1. Remove the hunter's normal equipment **in-game and in the app**. Clear ASPD rune bonuses in both places too. The app rejects an ASPD measurement while equipment or an ASPD rune bonus remains recorded.
2. Read the stats **out of combat, without temporary buffs**. For a Berserker, use the **before-Fury** reading.
3. Open **Hunter → Calibrate**. Check the ASPD technique, innate grade and shared **Guild ASPD %** against their currently active in-game values.
4. Enter the automatic weapon's ATK SPD under **Weapon · s**, and the hunter's displayed ATK SPD under **Hunter · s**. Both fields use seconds, so a lower value means faster attacks.
5. Save. For Soriks and Morris, the supplied naked readings are **2.00** for the automatic weapon and **0.96** for the hunter. Calibrate each hunter separately.

A reading at **0.25 seconds** cannot establish the underlying multiplier: different uncapped model values can produce the same displayed floor. This does not establish that attacks actually occur faster than the floor. The app therefore requires an observed interval above **0.25**, or above the configured minimum if that is higher. It also rejects incomplete pairs, invalid numbers and materially incompatible weapon/Quicken values.

The automatic weapon is saved as hunter calibration information. **It is never added to Gear or Storage, never occupies an inventory slot, and cannot be assigned by the optimizer.**

### Why the two Inquisitor readings agree

| Weapon interval | Hunter interval | Hunter ÷ weapon |
| --- | --- | --- |
| 2.00 s, automatic weapon | 0.96 s | 0.48 |
| 2.50 s, test weapon | 1.20 s | 0.48 |

Both displayed measurements give the same **0.48 multiplier**. Applying it to the previous 2.40-second fallback gives **1.152 seconds**, which displays as **1.15**. This explains the reported discrepancy without inventing an extra guild or technique bonus.

These observations validate weapon scaling at the tested bonuses. They do not identify every underlying contribution. With a divisor of one, a 0.48 multiplier is equivalent to a 52% reduction; Quicken and other modeled mechanics affect how the components are separated. Displayed values are rounded, so calibration reflects the precision of the readings supplied.

### How the saved calibration is used

The app records the automatic weapon's physical interval separately from the hunter's calibration adjustment. It derives that adjustment after accounting for the recorded innate grade, characteristic, technique, guild bonus, Index/global bonuses, other bonuses and the existing Quicken model. It does not add the same active technique or guild contribution a second time.

When you equip a real weapon, **that weapon's entered interval takes precedence**. Its ASPD stats and the rest of the loadout are evaluated together. The automatic weapon's interval does not become a fallback for an equipped weapon with an unknown interval. The real weapon interval field is directly visible when recording weapons in Craft.

After calibration, actual changes to technique, guild, grade or other modeled bonuses adjust the prediction once. If you are correcting a recorded bonus that was **already active when you measured**, enter a fresh hunter reading in the same save. Otherwise the app will treat the edited value as a new in-game change.

Blank observations preserve saved measurements. A previously entered automatic-weapon interval can remain visible without recalibrating; changing that interval requires a new hunter reading. All hunter edits and the shared guild edit are validated before any are saved. **Reset measurements** removes the ASPD correction and CRIT/EVA measurements while retaining the manually recorded physical automatic-weapon interval.

### CRIT and EVA

CRIT and EVA calibration still uses the hunter's **currently recorded equipment and runes**. It does not require the naked ASPD setup when the ASPD observation is blank. Enter the current displayed CRIT and/or EVA total; blank totals preserve their existing calibration.

ASPD, CRIT and EVA technique values and innate grades remain together in the compact matrix. Individual CRIT/EVA techniques accept 0–10%; explicit zero values are preserved. There are no measurement-state selectors or repeated grade/technique summaries. A successful single-hunter save returns to the originating profile; bulk calibration stays open.

## Optimize with calibrated speed

Rebuild, Improve and Fill empty slots remain separate from Craft. Maximum depth **10** remains the default. The optimizer evaluates a real weapon and the rest of a hunter's gear together, using that weapon's interval and the calibrated bonuses when assessing speed thresholds.

An automatic weapon cannot earn equipment-target credit. An empty recorded weapon slot remains incomplete for planning, and its speed target shows **Needs weapon** rather than being credited from the automatic weapon's faster interval. A calibrated naked reading can still appear on the hunter profile as the current observed setup.

Review the proposed assignments, apply them in the app, then match them in-game. Unmet targets remain visible when available equipment cannot reach them. The search remains heuristic; calibration does not make it an exhaustive proof of the best equipment set. Locked gear, class compatibility, hunter eligibility and target-protection rules remain enforced.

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

Hunter profiles group key stats and target progress together. Each equipped slot has its own **Unequip** action; tap the slot to choose replacement gear. Ordinary unequipping moves the item to Storage with Undo. A locked item's removal requires confirmation and preserves its lock.

Gear displays the **current hunter name or Storage** for every item. Search, slot and location filters stay on the page. Manual assignment, editing and locking remain available without running Optimize. There is no bulk unequip action.

Routine rune edits show ASPD, CRIT, EVA and existing nonzero bonuses. Other runes, speed settings and advanced combat values remain in disclosures. The light/dark interface retains consistent 48px form controls, 16px input text, safe-area spacing and secondary touch targets of at least 44px.

## Data compatibility

The v1 backup format, IndexedDB key, application identity and seed data are retained. Existing profiles, targets, priorities, inventory IDs, individual techniques and CRIT/EVA calibrations remain available after import and reload. New ASPD calibration fields are optional; old backups do not receive invented measurements.

The supplied 5.3 interpretation of legacy `baseCrit` plus an individual CRIT technique is retained. Marked legacy totals include that technique once. A fresh CRIT observation replaces the legacy value. If you manually used the unreleased 5.2 build with an unmarked, already-adjusted `baseCrit` and a CRIT override, enter the current in-game CRIT total once to resolve that older ambiguity.

## Validation and limits

**115 automated checks passed** across weapon scaling, naked-calibration guards, capped readings, shared guild and technique edits, zero values, atomic saves, backup compatibility, actual optimizer-worker behavior, automatic-weapon planning limits, roster-wide craft decisions and the retained equipment workflows.

Script syntax, referenced assets, service-worker coverage and ZIP integrity are checked during packaging. **Live iPhone/Safari rendering, browser IndexedDB persistence and service-worker activation have not been exercised in this environment.**

Calibration is only as reliable as the weapon interval, displayed hunter reading and recorded conditions. It does not identify an unknown temporary buff, establish an unknown class mechanic, or recover an exact hidden value from a capped display. The app preserves the existing modeled mechanics and makes the measured adjustment explicit instead of assuming every hunter has the same automatic weapon.

## References

The two weapon/hunter measurements and the fact that automatic-weapon intervals differ by class come from the user's in-game observations in this conversation. The prior game and design research is retained:

- [Official Hunter documentation](https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter): equipment CRIT/EVA caps and minimum attack interval. Equipment caps differ from the hunter's total displayed percentages.
- [Official Hunter Characteristics](https://evilhunter.zendesk.com/hc/en-us/articles/360039887431-Hunter-Characteristics).
- [Official Chaos option modification](https://evilhunter.zendesk.com/hc/en-us/articles/24404869683225-How-to-use-the-Chaos-Option-Modification-function): DD is a chance of damage reduction, not an equivalent percentage of unconditional reduction.
- [Sasvatara progression guide, version 1.373, community mirror](https://www.scribd.com/document/937354907/Eht-Comprehensive-Guide-by-Sasvatara-1).
- [Excision/Riddim class-build guide, community mirror](https://www.scribd.com/document/699970593/EvilHunterTycoon-full-guide).
- [Apple layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout).

Community build targets remain editable planning suggestions. The EVA technique maximum of 10% follows the user's in-game correction. Existing user targets are not overwritten by guide suggestions.
