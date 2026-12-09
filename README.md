# EHT Workshop 5.11 — survival balance

## What changed

- **PvE:** reliable DEF and HP carry more of the survival score. Evasion remains useful with reduced influence.
- **PvP:** arena presets favor HP over DEF. No fixed armor-bypass percentage is assumed.
- **DD:** smoothly approaches its full 25% damage-reduction benefit at 100% proc chance.
- **Chaos tank:** EVA40 and DD100 are soft goals; required Dodge and attack-speed priorities remain. Explicit custom and Strict requirements are preserved.
- **Vampire Bat:** your reported 10% shared lifesteal is included once. Change it in Settings → Shared bonuses. Lifesteal targets now mean the total from pet, runes and gear; 10% is a scoring target, not a game cap.
- **Craft:** surplus lifesteal cannot create a false upgrade or spare recommendation. All compatible hunters still participate, with P1 taking priority.

Existing damage/survival shares and the attack-speed formula are retained. The full mathematical review, rationale and official sources are in **MODEL_NOTES.md**.

## Update

1. Export a backup from Settings before updating.
2. Unzip and replace **all app files** in the same GitHub Pages folder. Keep the same website address so Safari can find its existing data.
3. Open the website online once, then reopen the Home Screen app. The header should show **5.11**. Replace the complete app, including `phases.js`, `requirements.js`, `engine.js`, `workflows.js`, `app.js`, `worker.js` and `sw.js`.

Existing data migrates on load. Your current hunters, gear, equipped locations, calibration and edited builds are retained. No recalibration is needed for this update. A fresh installation starts empty; import a workshop backup through Settings → Backup & restore. The optional personalized backup is supplied separately and is not a website file. It is a migrated copy of the last supplied snapshot, not a capture of your current browser data. Import replaces local data; keep your newer records if they have changed.

## Phase switching

Select **Build phase** on Hunters or Optimize: B30 farming, Prepare for Chaos, Chaos 1–10, Chaos 11–20, Chaos 21–30, or Abyss / late game.

Every recognized hunter gets a default build per phase. Individual edits are remembered separately by phase. Classes, skills, characteristics, grades, calibration, items and gear ownership are retained. Previous templates remain available as saved builds.

**Farm enemy** changes automatic Conjuror presets. A manually selected preset stays separate. Open a hunter → Build & targets → Phase builds to choose another preset for any phase. The Enemy field customizes the current build; Neutral gives no racial damage credit.

Phase selection updates recommendations. Apply equipment through **Equip set** on each hunter’s optimizer result. There is no global equip-all action.

## Scoring

Profiles choose **Damage**, **Tank**, or **Hybrid** focus. Pure damage ignores optional defensive gains. Tanks ignore offensive filler while valuing required attack cadence and effects. Hybrid builds compare both. Craft and Optimize share the same role logic.

Attack speed uses the recorded weapon interval, grade, characteristic, technique, guild/global bonuses and class buffs. No ASPD calibration or automatic inventory weapon is added. CRIT/EVA calibration still uses current equipment.

The review screen's **Survival score** uses the same risk-aware defense utility as the optimizer. DEF remains a comparison proxy: this does not estimate damage taken or guarantee survival against a hit. The shared pet contribution is counted before valuing additional equipment lifesteal. You can raise **Total lifesteal %** in a build if desired.

Arena presets select their defense style automatically. **Build & targets → Priorities & weights → Defense style** can change it; edited stat weights remain yours. Unique/Paragon effects, enemy attacks, main-stat quality and full skill rotations are not simulated. Abyss profiles are editable role presets, not a guaranteed readiness test. See BUILD_GUIDE.md for phase policies and MODEL_NOTES.md for the scoring review.

## Preserved workflows

- Short color-coded Craft recommendations, with independent Save and Discard.
- Spare-gear screening across all configured hunters, including lower priorities.
- Per-hunter set application and per-slot unequip.
- Manual roster order, unrestricted add/delete and shared calibration grades.
- Existing data key/backup schema and scope-specific offline cache.

## Verification

Validated against the supplied 22-hunter, 164-item backup: phase/override round trips, role scoring, actual optimizer workers, ownership preservation and UI event/markup checks. Additional checks cover smooth DD benefits, reduced EVA influence, total lifesteal, surplus handling and preservation of explicit custom constraints. This release was not tested on a physical iPhone. Package integrity and delivery are checked separately.

Serve over HTTPS for offline installation. Opening index.html directly as a local file does not provide the same storage, worker or service-worker behavior.
