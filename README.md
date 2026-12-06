# EHT Workshop v4.4 — Balanced builds, calibration and gear caps

## Update
1. Export your current private backup in the existing app.
2. Extract this ZIP and upload all 14 files to your existing GitHub Pages repository root, replacing the old files. Do not upload personal backups or Index-only JSON to GitHub.
3. Reopen the existing app online and verify **v4.4**. The database key and backup schema are unchanged. Do not uninstall or clear website data.
4. In Settings → Permanent buffs, import the separate personal Index-only JSON, or enter your current Collection + Set totals. Then calibrate from Hunters → Bulk CRIT / EVA calibration or an individual hunter. The Index import updates only Index totals.

## Build logic
- Every configured template (including configured custom templates) migrates once to Balanced progress with role-based shared priorities. Numeric targets, stat weights, intentional Ignore rules, progression tiers, individual overrides, inventory and locks remain. Existing template-level priority/shortage rules change once. Blank/future templates remain unconfigured. Reset individual overrides to template if you want them to inherit the new defaults.
- DPS: attack interval first, CRIT and relevant EVA share the next rank. Chaos Conjurors: required Demonlord weapon effect first, attack interval next, CRIT next; ignore survival per Sasvatara. Other damage bonuses use complementary estimated combat output. Boss, PvP and Chaos racial specialization remains specific to the selected enemy.
- Chaos Dark Lord: required Dodge first, ASPD/DD/EVA share the next rank, DEF/HP/lifesteal share supporting-stat progress. Other tanks balance defensive targets; Barbarian Fury speed comes first. A missing required effect remains an explicit warning. Compatible temporary weapons are allowed until the required weapon is available; already met effects are protected. Stun/taunt prohibitions and locks remain.
- Shared ranks use concave normalized progress (1 minus squared deficit); completed-count tie-breaks follow progress. High priority supporting goals also use diminishing returns in Balanced progress. Combat output and Strict progress remain selectable. Stat thresholds are planning objectives, not hard feasibility guarantees.
- Equipment + rune caps: CRIT 50%, EVA 40%, DD 100% (modeled probability), ASPD limit calculated per hunter from the 0.25 floor, weapon, innate speed, buffs and Fury. Excess capped rolls yield no extra positive combat utility and are penalized as a later tie-break. A piece with excess rolls may still be best because of other stats. The cap panel shows raw, cap and excess; editable build goals may be lower. ATK, DEF, HP, CD, racial and lifesteal targets are not asserted to be game caps. Reference rolls are scoring units, not verified per-tier maximum rolls. Official Hellfire ranges are not assumed to apply to Primal.

## Calibration and assumptions
- Secret Technique defaults: 10% CRIT/EVA, 15% HP/ATK/DEF; ASPD stays in its existing per-hunter field. Guild assumptions: 5% CRIT, 15% HP/ATK/DEF, 5% ASPD (existing global speed setting), no confirmed EVA. All editable. Index starts at zero until imported or entered; separate personal file is not bundled.
- Calibrate equipped, gearless with no runes, or gearless with recorded runes. Enter displayed CRIT/EVA outside combat. Store residual outside equipment caps. Set global buffs and record runes first; uncalibrated individual residual is unknown (zero assumed). Existing legacy baseCrit is retained as an absolute non-gear total until calibrated. Recalibrate when individual bonuses change.
- Guide sources: https://www.scribd.com/document/937354907/Eht-Comprehensive-Guide-by-Sasvatara-1 and https://www.scribd.com/document/699970593/EvilHunterTycoon-full-guide . Official caps: https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter . Hellfire-specific ranges: https://evilhunter.zendesk.com/hc/en-us/articles/62990333441049-Hellfire-Tempering-Option-Table . Older build targets are starting points; modern evolution templates with no reliable numerical guide are provisional.
- Combat estimates use additive bonuses, a relative normal-attack model and a survival proxy. Exact stacking, skill/proc damage, true DEF mitigation, enhancement effects, unique abilities, and physical iPhone deployment remain unverified. Solver remains heuristic. Test the actual game after equipping. Public ZIP uses the unchanged generic seed only.

## Earlier releases (historical notes)

# EHT Workshop v4.3 — progression-aware team optimization

## Update an existing installation
1. Open your current EHT Workshop app and **Export backup**. Keep that JSON privately in Files/iCloud.
2. Extract this ZIP. Upload **all 14 files** to the root of your existing `eht-workshop` GitHub repository, replacing existing files (including requirement scripts, if upgrading from v3.1). Commit to `main`. Do not upload your private backup, the ZIP, or the enclosing directory.
3. Once Pages deploys, close/reopen the existing Home Screen app online. Verify **v4.3** and **Offline ready**. If the old version appears, close/reopen again online after deployment; the service worker updates its cache. Do not uninstall, clear website data, change the domain or create a new repository.
4. Existing database key and backup schema are unchanged. The migration preserves real gear, timestamps, owners, locks, hunter information, current templates, old goal values and existing settings. It adds default requirements and extra templates. The v4.1 migration also sets legacy zero secret bonuses to 10% and legacy zero guild bonus to 5%, once. Nonzero custom bonuses, rune inputs, weapon overrides, innate grades and characteristics are preserved. After migration, any edited zero persists. New hunter secret bonus is configurable in Settings. Berserkers show the pre-Fury and active-Fury interval; 1.00 before max Fury corresponds to 0.25 during Fury at Quicken 0. If data is missing, import your private backup in the app. Backups made in v4 also retain all new overrides.

## Priority numbering in v4.3

**Priority 1 is highest; priority 5 is lowest.** All screens and dropdown labels use this convention. Saved overrides retain exactly the same relative importance: for example, old 5 displays as 1. Internal strength values in backups are intentionally unchanged, so no data migration or re-entry is needed. The optimization algorithm and all stat requirements are unchanged.

## Progression focus

On Optimize, select **Boost → B30**, **Prepare for Chaos**, **Chaos farming**, or **Balanced**. New and older data defaults to Boost → B30 unless a stage has already been chosen. Change the stage when your Inquisitors can comfortably farm B30. The stages are derived from Sasvatara's guide (https://www.scribd.com/document/937354907/Eht-Comprehensive-Guide-by-Sasvatara-1, weeks 3–6 and 6–9) and are planner priorities, not official numerical game thresholds.

| Build | Boost | Chaos prep | Chaos |
|---|---:|---:|---:|
| Inquisitor farmer | 1 | 3 | 5 |
| Chaos Dark Lord | 3 | 1 | 1 |
| Chaos Conjuror | 4 | 2 | 2 |
| Boss/dungeon specialist | 4 | 4 | 4 |
| Arena and other hunters | 5 | 5 | 5 |

Higher priority (smaller rank number) wins contested useful gear regardless of lower-priority gains. The optimizer retains ranked requirements, estimated output, role-specific priorities, and coordinated swaps within each tier. Balanced uses the previous weighted objective. This is still a heuristic multi-slot search; it does not guarantee the global optimum or promise eight slots when your inventory lacks gear types. It reports available slot types and before/after counts by tier. The crafting list and item evaluator use the same objective; long-term filters remain available for lower tiers.

Change any hunter's priority in Optimize → Adjust individual hunter priorities or Hunters → Gear allocation priority. Overrides are specific to the currently selected stage; Automatic inherits the template/default for that stage. Settings → Build profiles lets you override template priorities for the current stage. Existing explicitly set legacy hunter priorities remain as overrides until Automatic is selected for that stage. Previously recorded gear, locks, targets, templates, and bonuses are not reset.

Achieved speed targets remain protected by default; if you want to transfer gear away from a lower tier, enable the explicit option to release lower-tier achieved ASPD only when a higher tier improves. Required effects and locks remain protected. All changes are proposals; review and apply them in the app. The optional transfer still cannot introduce prohibited effects or wrong weapon classes.

Tested all four stages on a 79-item private fixture, a scarce six-item fixture, cross-stage contested gear, individual overrides, locks, optional speed release, exact priority matching, the Advanced search, and the mobile-sized Chromium UI with simulated persistence. Public release has no private roster. Safari/iPhone service-worker and real device persistence are not verified here.

## Hunter targets and template inheritance
- Hunters → select hunter → **Targets & priorities**. The template supplies initial goals and modes. Edit any goal, requirement rank or weight on this hunter only. Switch templates as needed; existing individual overrides stay until you choose Reset to template. Reset does not erase equipment, innate grades or the optional combat calibration inputs.
- Settings → Build profiles edits defaults for all hunters inheriting the relevant fields.
- Required 1 through 4 are ordered, with 1 the highest. A higher-ranked requirement completion cannot be outweighed by lower-ranked soft damage points in a slot-matching pass. Gear allocation priority (1 highest, 5 lowest in UI) orders the team objectives in progression modes; Balanced mode uses relative weights instead. Within a priority tier, the solver can distribute equipment among equally ranked hunters.
- Default Chaos Dark Lord: Dodge in weapon (P1), DD 100% (P2), EVA 40% (P3), effective interval 0.25 (P4), DEF 160% high priority, HP maximize, lifesteal high (editable 10% proxy, not a verified required rune percentage). Defaults reflect the guide plus planner decisions about ordering.
- Default DPS: interval 0.25 (P1), gear/rune CRIT 50% (P2); Inquisitor farmer EVA 40% (P3). Remaining damage stats maximize. DPS uses Combat output shortage policy; Strict progress also rewards normalized partial requirement attainment within each rank. Tanks use Strict progress. Berserker interval uses the entered active Fury multiplier and actual calculated gear need. Adjust Fury, rune and other bonus inputs for the actual character.
- Existing profiles retain their goals (including the older Arcane Archer custom profile). Select the new **Arcane Archer • boss killer** (Boss 230%, CD 180%, ATK 40%, EVA 24%; provisional numeric goals), **Arcane Archer • world boss**, or **Deadeye • boss killer**. Phoenix/Mystic Arrow is recommended for field boss aggro management; Sniping can disrupt field bosses. The app warns about certain aggro-resetting hunter skills; it does not fully simulate skill aggro.
- Additional Demon/Undead/Animal/Primate Conjuror profiles and demon Scout are available. Select the correct target enemy. Primate is relevant to PvP profiles by default; use the explicit alternate Chaos Primate template only against appropriate monsters. Unconfigured Abyss/Paragon targets remain editable. The Deadeye template is provisional, not a verified Paragon optimum.

## Algorithm
The optimization vector is compared lexicographically, not collapsed into one floating weighted score. For each rank from 1 to 4, it maximizes weighted completed requirements, then weighted normalized attainment for strict-progress builds. It then maximizes high-priority target progress, estimated combat utility, soft stat/effect value and finally minimizes irrelevant racial rolls. DPS builds default to comparing combat utility when completed requirements tie (rather than blindly preferring a tiny partial speed gain). Strict progress can be selected for a DPS hunter. Required thresholds are sought rather than making an incomplete roster infeasible; unmet goals are shown. Existing achieved interval and required effect protections are retained. A user can disable the existing achieved-ASPD protection in Settings if a redistribution is desired. Prohibited procs, locks, class compatibility and one item per slot remain enforced. No requirement feasibility proof is claimed.

The worker uses Hungarian maximum-weight matching for each slot, with exactly packed integer objective vectors (BigInt radices bounded by the matrix and hunter count; components quantized to 0.0001). It alternates slot order, tries pairs of stored items in advanced/deep modes, and retains the best legal checkpoint. Deep scratch search can restart. This is an iterative heuristic across slots, not a proof of a globally optimal complete roster. Cancellation retains the best completed checkpoint. Each individual candidate, crafting filter and equip transaction uses the same objective vector. A valid ranked improvement can decrease the secondary soft model points; the leading objective change is shown beside recommendations.

### Damage model and tank model
The displayed relative normal-attack output index is approximately:

`attack scale × (1 + ATK bonus/100) × [1 + C × (M − 1)] × (1 + selected racial damage/100) × (minimum interval / effective interval)`

`C` = base crit chance (optional) + capped gear/rune crit pool, as fraction, clamped to 0–1. `M` = baseline critical multiplier (default 1.5) + CD bonus/100. Percent bonuses are assumed additive within their respective pools. Base attack scale defaults to 1; change it if you know comparable baseline attack values. Output is relative to unmodified attack at the speed floor, not the game's numerical DPS. The calculation deliberately excludes skill damage, proc uptime, enemy defense, base gear strength, enhancements, unique abilities and virtue/Paragon interactions that are not verified. Unknown weapon speed is shown as unknown and not treated as capped output. A gear-free projected weapon family is used when its base speed is known. Actual weapon speed can be entered separately. The game's 1.5x base crit and equipment caps are documented; the overall output formula is an approximation. It is not guaranteed to match combat damage or skill-specific DPS.

The optimizer's utility separately honors editable stat weights, priority and an adjustable racial concentration bonus (default 0.15 for specialized profiles, 0 for neutral). It rewards complementary ATK/crit/CD/speed/racial multipliers on the same hunter. Concentration is a configurable preference, not a game damage multiplier. Only one selected enemy context is credited; unrelated races have no positive value and their wasted rolls break ties. Gear with an irrelevant roll can still be chosen if its useful rolls merit it. Tanks have a relative HP/(chance of being hit × expected DD damage multiplier) proxy, and DEF is separately prioritized instead of inventing a defense damage formula. A 100% DD chance implies the 25% decrease effect triggers every time, not 100% direct damage reduction. Required effect preferences use the highest qualifying recorded roll, not guessed proc stacking.

## Other preserved features
Crafting and entry type synchronization, type-specific save/undo, saved timestamps and chronological inventory, individual item recommendations, direct equip/linked swaps/apply all/undo, locked equipment, editable reference rolls, private local data, backup/import and offline operation. No game API integration or actual in-game crafting timestamps; all data is entered by the user. Ordinary equipment slot eligibility remains marked Check where unverified.

## Sources
- Official hunter stats/caps: https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter
- Sasvatara's progression guide: https://www.scribd.com/document/937354907/Eht-Comprehensive-Guide-by-Sasvatara-1
- Excision's historical class builds: https://www.scribd.com/document/699970593/EvilHunterTycoon-full-guide
- Attack interval and Fury/Quicken reference: https://github.com/lubiksss/evil_hunter_tycoon/blob/master/src/App.vue
- 2026 community AA/Deadeye field boss recommendations: https://www.reddit.com/r/EvilHunterTycoon/comments/1ve6hyg/help_to_jump_from_sb_to_chaos/
- Boss and alternate-race build advice: https://www.reddit.com/r/EvilHunterTycoon/comments/1ec1nev/
- Official Chaos/Abyss option table: https://evilhunter.zendesk.com/hc/en-us/articles/24404869683225-How-to-use-the-Chaos-Option-Modification-function
- Official Hellfire tempering: https://evilhunter.zendesk.com/hc/en-us/articles/62990333441049-Hellfire-Tempering-Option-Table

## v4.1 verification and limits
Attack speed changes are targeted; v4 ranked optimization, gear, and UI remain. The default 10% secret and 5% guild are planning assumptions requested by the user, not verification that they are currently unlocked. Rune/extra ASPD defaults to zero, and existing entered bonuses remain. The community speed formula and baseline characteristic values (Heroic 7%, Swift 10%) are supported by Sasvatara’s progression guide. With purple innate, max secret, 5% guild and zero rune, a Strong Primal Berserker needs 5% more ASPD, while a Heroic or Swift Berserker needs none. Only ASPD effects of characteristics are modeled automatically; calibrate other bonuses separately. No physical iPhone or live deployment test. Back up before updating.

Tests completed: JavaScript syntax checks; all 79 items unchanged in corrected private backup migration; 20 active hunters retained; legacy nonzero values and subsequently edited zeroes preserved; Strong/Heroic/Swift and Fury/Quicken numerical cases; editable pre-Fury target round trip; full roster optimizer quick run (53 moves, no duplicate assignments); 430px mobile-sized inlined Chromium fixture for hunter controls and template reset (no uncaught errors). Normal hosted test navigation was blocked; the fixture used simulated boot/persistence, not live Safari.
