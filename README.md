# EHT Workshop 5.13 — Full equipment comparison

## What changed

- **Optimizer comparison:** every equipment stat is displayed in Before → After, even if unchanged or zero. The table sums recorded gear stat lines only, before caps; runes, permanent bonuses and effects are excluded. Calculated combat summary, per-item Equip and Equip set are unchanged. No changes to the scoring engine or saved data schema.

### Retained from v5.12

- **PvE HP:** the default weight falls from 1.0 to **0.25** across PvE survival builds, including B30, Chaos tanks, dungeon and support profiles. DEF stays at **1.5**. HP remains useful, with less influence than before.
- **PvP:** HP stays at **1.5**, DEF at **0.75**. Protected damage profiles continue to ignore optional defensive gains.
- **Individual equip:** each recommended item in an optimizer hunter result has its own **Equip** button. Remaining recommendations stay available after a partial equip. **Equip set** still applies one hunter's complete recommendation.
- **Saved settings:** shared custom weights and individual overrides are preserved, including Strict targets and inactive phase settings.

Damage/survival shares, attack-speed calculations, chance-mitigation treatment and your shared 10% Vampire Bat bonus are retained. The lower HP weight is a practical PvE preference; the app cannot infer actual healing balance or the DEF needed to sustain an encounter. The full mathematical review and limitations are in **MODEL_NOTES.md**.

## Update

1. Export a backup from Settings before updating.
2. Unzip and replace **all app files** in the same GitHub Pages folder. Keep the same website address so Safari can find its existing data.
3. Open the website online once, then reopen the Home Screen app. The header should show **5.13**. Replace the complete app, including `phases.js`, `requirements.js`, `engine.js`, `workflows.js`, `app.js`, `worker.js` and `sw.js`.

Existing data migrates on load. Your current hunters, gear, equipped locations, calibration and edited builds are retained. No recalibration is needed for this update. A fresh installation starts empty; import a workshop backup through Settings → Backup & restore. The optional personalized backup is supplied separately and is not a website file. It is a migrated copy of the last supplied snapshot, not a capture of your current browser data. Import replaces local data; keep your newer records if they have changed.

## Phase switching

Select **Build phase** on Hunters or Optimize: B30 farming, Prepare for Chaos, Chaos 1–10, Chaos 11–20, Chaos 21–30, or Abyss / late game.

Every recognized hunter gets a default build per phase. Individual edits are remembered separately by phase. Classes, skills, characteristics, grades, calibration, items and gear ownership are retained. Previous templates remain available as saved builds.

**Farm enemy** changes automatic Conjuror presets. A manually selected preset stays separate. Open a hunter → Build & targets → Phase builds to choose another preset for any phase. The Enemy field customizes the current build; Neutral gives no racial damage credit.

Phase selection updates recommendations. Open a hunter's optimizer result and use **Equip** for one item or **Equip set** for that hunter. An item replaces only the current item in its slot; displaced gear returns to Storage. Moving gear from another hunter updates both locations. Remaining recommendations are kept, and the last equip can be undone.

## Scoring

Profiles choose **Damage**, **Tank**, or **Hybrid** focus. Pure damage ignores optional defensive gains. Tanks ignore offensive filler while valuing required attack cadence and effects. Hybrid builds compare both. Craft and Optimize share the same role logic.

Attack speed uses the recorded weapon interval, grade, characteristic, technique, guild/global bonuses and class buffs. No ASPD calibration or automatic inventory weapon is added. CRIT/EVA calibration still uses current equipment.

The review screen's **Survival score** uses the same risk-aware defense utility as the optimizer. DEF remains a comparison proxy: this does not estimate damage taken or guarantee survival against a hit. The shared pet contribution is counted before valuing additional equipment lifesteal. You can raise **Total lifesteal %** in a build if desired.

Arena presets select their defense style automatically. **Build & targets → Priorities & weights → Defense style** can change it; edited stat weights remain yours. Unique/Paragon effects, enemy attacks, main-stat quality and full skill rotations are not simulated. Abyss profiles are editable role presets, not a guaranteed readiness test. See BUILD_GUIDE.md for phase policies and MODEL_NOTES.md for the scoring review.

To tune HP manually, open a hunter → **Build & targets → Priorities & weights → HP → Weight**. The new PvE preset value is **0.25**; a hunter's custom value takes precedence. No additional calibration or measurement screen is required.

## Preserved workflows

- Short color-coded Craft recommendations, with independent Save and Discard.
- Spare-gear screening across all configured hunters, including lower priorities.
- Individual optimizer equip, per-hunter set application and per-slot unequip.
- Manual roster order, unrestricted add/delete and shared calibration grades.
- Existing data key/backup schema and scope-specific offline cache.

## Verification

For 5.13, all JavaScript files passed syntax checks. Comparison tests verify all known stat rows, uncapped gear totals, unchanged and zero values, empty sets, exclusion of effects and non-equipment bonuses, and presence of the individual and set equip controls. The 5.12 scoring and migration logic is unchanged. This release was not tested on a physical iPhone.

Serve over HTTPS for offline installation. Opening index.html directly as a local file does not provide the same storage, worker or service-worker behavior.
