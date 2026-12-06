# EHT Workshop 5.4

An iPhone-first update built from the recovered 5.2 design source, with the 5.3 workflow and data-compatibility fixes carried forward.

## Install

1. In your existing app, export a backup from **Settings → Backup & restore**.
2. Extract this ZIP and upload **all 16 files** to the root of the **same GitHub Pages repository**, replacing matching files. The new modules `calibration.js`, `triage.js` and `workflows.js` must be included.
3. Open the existing app URL online. After the update installs, close and reopen if necessary. The header should show **5.4**.
4. Your existing hunters, inventory and settings should load from the same device storage. Restore your backup only if needed: importing replaces local data.

Keep the existing published URL and website data. This package contains the application, not a copy of your personal roster. All app assets are included; no build command or package installation is required.

## What changed

### Craft

Craft opens directly to equipment entry. **Guide** is a secondary header action; its filters no longer change an unfinished item. Equipment type and tier sit together. Weapon class appears when needed; a custom weapon base is visible when required or already entered. Name, upgrades and other optional details stay collapsed.

The result is one short, color-coded line:

| Result | Meaning |
| --- | --- |
| Green: **Soriks upgrade** | A useful single-slot improvement on a comparable recorded basis. |
| Green: **Soriks potential** | Promising, but quality or an unknown value prevents a confirmed comparison. |
| Green: **Soriks spare** | Useful stats for that hunter, including combinations that may need other equipment changes. |
| Red: **Dismantle** | Redundant comparable stock, or no modeled use under the conservative conditions below. |
| Amber: **Review** | The recorded information cannot support a confident decision. |

**Save** and **Discard** always stay in the same positions and work independently of the result. Save adds the equipment to Storage. Discard clears only the unsaved entry. Both reset stats while preserving equipment type, tier and weapon class for the next item; Undo is available. No action changes equipment inside the game.

The app calls these equipment **stats**; the workflow does not imply that crafted stats can be rerolled. Detailed set optimization stays in Optimize.

### Fast decisions across the roster

Craft checks every nonempty hunter, including Planned hunters when the optimizer's “Include planned hunters” option is off. It names the highest-priority beneficiary when multiple hunters can use an item. A lower-priority hunter's upgrade is still retained when P1 has no use for it.

The quick check compares one replacement slot per eligible hunter and caches the current roster models. It does not run the optimizer. A useful stat combination can remain a spare even if a single replacement cannot currently improve a hunter.

Before rejecting redundant stock, it requires enough distinct, comparable, no-worse items to cover the entire compatible roster. An equipped item counts once. Locked items, unknown stats, special effects and equipment assigned outside that roster do not become freely available spare stock. Tier, main attribute, enhancement, sacred/improvement levels, virtue, unique properties and weapon base must match for this stock comparison.

The separate “no use” rejection requires a fully understood compatible roster, no unmodeled properties, and a current same-basis item in that slot for every compatible hunter. Empty slots or different quality/base values return Review. Reductions in excess alone are not advertised as upgrades.

This is a conservative screening heuristic, not proof of an optimal equipment set or a prediction of future hunters. User targets and recorded equipment determine its recommendations.

### Hunters and equipment

The profile groups its key stats and target progress into one overview. Each equipped slot has **Unequip** beside it; tap the slot to choose a replacement. Ordinary unequipping moves the item to Storage immediately, with Undo. A locked item's removal asks for confirmation and preserves the lock.

Manual assignment remains available without running Optimize. Moving another hunter's gear asks for confirmation; replacing gear from Storage is directly reversible. Class compatibility and locked replacements remain protected.

Gear shows the current **hunter name or Storage** on every item. Search, equipment and location filters stay on the page. There is no bulk unequip action. Item details expose assignment, editing and locking without an optimizer report.

Routine rune edits show ASPD, CRIT, EVA and any existing nonzero extras. Other runes, speed settings and advanced combat values remain available in collapsed sections. Hunter identity editing and optional details are grouped more compactly.

### Calibration

Calibration always uses the hunter's **currently recorded equipment and runes**. Enter the current CRIT and/or EVA total displayed in-game. Blank totals preserve the saved calibration.

ASPD, CRIT and EVA technique values and innate grades are shown together. Individual CRIT and EVA techniques accept 0–10%; an explicit zero is preserved. A per-hunter technique replaces the shared default once. There are no measurement-state controls or repeated technique/grade summaries. Other innate grades stay collapsed.

Technique changes and observations entered together are processed together. Invalid entries prevent partial saves. A successful single-hunter save returns to the originating profile; bulk calibration stays open. Innate grade colors do not invent an unverified numerical CRIT/EVA contribution: enter a fresh game total after those innate stats change.

### Optimize

Rebuild, Improve and Fill empty slots remain separate from Craft, with brief mode hints and search depth under a disclosure. Maximum depth (10) remains the default. Review the proposed assignments, apply them, then match the equipment in-game.

The existing combat formulas and assignment-search algorithm are retained. The optimizer remains heuristic. Locked items, hunter eligibility, class compatibility and target-protection rules continue to apply.

### Layout

The recovered design uses compact grouped rows, a consistent neutral light/dark palette, safe-area spacing and clear focus states. Normal form inputs and selects are 48px tall with 16px text; secondary targets are at least 44px. Select styling is normalized so iPhone controls line up with percentage inputs.

Craft has a stable action area with feedback immediately above Save/Discard. Optional information uses disclosures. Long hunter names and gear locations wrap. Unchanged verdicts are not repeatedly announced while typing, and old confirmation messages clear when entry begins again.

## Data compatibility

The v1 backup format, IndexedDB key, application identity and seed data are retained. Existing profiles, targets, priorities, inventory IDs and individual techniques survive import and reload.

Legacy `baseCrit` plus a per-hunter technique follows the supplied 5.3 interpretation. On a later technique edit, 5.4 records that the legacy total already includes the technique so it cannot be added twice. A fresh CRIT observation replaces that legacy value.

The unreleased 5.2 build did not mark its already-adjusted legacy totals. If you manually used that build and have this uncommon combination of `baseCrit` and an individual CRIT technique, enter the current in-game CRIT total once to remove the ambiguity. Ordinary residual calibrations and v5.1 data are unaffected.

## Validation

68 automated checks passed across integration, calibration, v5.3 compatibility and fast triage. They cover Save/Discard independence, lower-priority and planned hunters, spare-stock counts, unknown-quality safeguards, manual assignment/Unequip/Undo, guide navigation, current-loadout calibration, explicit zero techniques, atomic validation, import/save/reload and all three real optimizer-worker modes at depth 10.

A local Node benchmark with 30 hunters and 1,600 items evaluated 120 candidates at approximately **5 ms median** and **7 ms p95** after the roster snapshot was cached. These are development-machine timings, not iPhone performance measurements.

Script syntax, referenced assets, service-worker asset coverage and ZIP integrity were checked. Responsive dimensions were reviewed at 320, 360, 375, 390 and 430px. **Live iPhone/Safari rendering, browser IndexedDB persistence and service-worker activation were not exercised in this environment.**

## Game and design references

The earlier research review is retained. These sources inform the model and editable planning targets; they do not make every community build suggestion universal.

- [Official Hunter documentation](https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter): equipment CRIT/EVA caps and minimum attack interval. Equipment caps are distinct from the hunter's total displayed percentages.
- [Official Hunter Characteristics](https://evilhunter.zendesk.com/hc/en-us/articles/360039887431-Hunter-Characteristics).
- [Official Chaos option modification](https://evilhunter.zendesk.com/hc/en-us/articles/24404869683225-How-to-use-the-Chaos-Option-Modification-function): DD is a chance of damage reduction, not the same percentage of unconditional reduction.
- [Sasvatara progression guide, version 1.373, community mirror](https://www.scribd.com/document/937354907/Eht-Comprehensive-Guide-by-Sasvatara-1).
- [Excision/Riddim class-build guide, community mirror](https://www.scribd.com/document/699970593/EvilHunterTycoon-full-guide).
- [Apple layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout): hierarchy, grouping, alignment and safe areas.

The EVA technique maximum of 10% follows the user's in-game correction. Existing user targets have not been overwritten by guide suggestions.
