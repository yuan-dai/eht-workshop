# EHT Workshop 5.10 — build phases

## Update

1. Export a backup from Settings before updating.
2. Unzip and replace **all app files** in the same GitHub Pages folder. Keep the same website address so Safari can find its existing data.
3. Open the website online once, then reopen the Home Screen app. The header should show **5.10**. Upload the new `phases.js` with the other files.

Existing data migrates on load. A fresh installation starts empty; import a workshop backup through Settings → Backup & restore. The personalized phase backup is supplied separately and is not a website file. Import replaces local data, so use your newest backup if you have recorded more gear since the supplied snapshot.

## Phase switching

Select **Build phase** on Hunters or Optimize: B30 farming, Prepare for Chaos, Chaos 1–10, Chaos 11–20, Chaos 21–30, or Abyss / late game.

Every recognized hunter gets a default build per phase. Individual edits are remembered separately by phase. Classes, skills, characteristics, grades, calibration, items and gear ownership are retained. Previous templates remain available as saved builds.

**Farm enemy** changes automatic Conjuror presets. A manually selected preset stays separate. Open a hunter → Build & targets → Phase builds to choose another preset for any phase. The Enemy field customizes the current build; Neutral gives no racial damage credit.

Phase selection updates recommendations. Apply equipment through **Equip set** on each hunter’s optimizer result. There is no global equip-all action.

## Scoring

Profiles choose **Damage**, **Tank**, or **Hybrid** focus. Pure damage ignores optional defensive gains. Tanks ignore offensive filler while valuing required attack cadence and effects. Hybrid builds compare both. Craft and Optimize share the same role logic.

Attack speed uses the recorded weapon interval, grade, characteristic, technique, guild/global bonuses and class buffs. No ASPD calibration or automatic inventory weapon is added. CRIT/EVA calibration still uses current equipment.

DEF is a survival-index approximation. Unique/Paragon effects, enemy attacks, main-stat quality and full skill rotations are not simulated. Abyss profiles are editable role presets, not a guaranteed readiness test. See BUILD_GUIDE.md for sources and policies.

## Preserved workflows

- Short color-coded Craft recommendations, with independent Save and Discard.
- Spare-gear screening across all configured hunters, including lower priorities.
- Per-hunter set application and per-slot unequip.
- Manual roster order, unrestricted add/delete and shared calibration grades.
- Existing data key/backup schema and scope-specific offline cache.

## Verification

Validated against the supplied 22-hunter, 164-item backup: phase/override round trips, role scoring, actual optimizer workers, ownership preservation and UI event/markup checks. This release was not tested on a physical iPhone. Package integrity and persistent delivery were checked separately.

Serve over HTTPS for offline installation. Opening index.html directly as a local file does not provide the same storage, worker or service-worker behavior.
