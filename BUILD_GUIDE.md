# Build phases and shared profiles

Phase research checked 6 December 2026; survival mechanics reviewed 8 December and PvE weighting revised 9 December 2026 for v5.12. These presets combine official mechanics, community experience and editable planner preferences. See MODEL_NOTES.md for the current mathematical review.

## Phase and role

Progression controls investment priority. A hunter’s job controls useful stats. Bossing, arena, dungeon and support are parallel activities; entering Chaos does not turn the roster into field farmers.

| Group | B30 | Prepare | Chaos 1–10 | Chaos 11–20 | Chaos 21–30 | Abyss |
|---|---|---|---|---|---|---|
| Inquisitor farm carries | P1 | P3 | P4 | P4 | P4 | P4 |
| Main Chaos Dark Lord | P2 | P1 | P1 | P1 | P1 | P1 |
| Conjuror field damage | P3 | P2 | P2 | P2 | P2 | P1 |
| Boss specialists | P3 | P3 | P3 | P2 | P2 | P2 |
| Guardian support | P4 | P4 | P4 | P3 | P3 | P3 |
| General/dungeon reserves | P4 | P4 | P4 | P4 | P4 | P4 |
| Dedicated arena builds | P5 | P5 | P5 | P5 | P5 | P5 |

P1 is highest. These are allocation preferences, not game rules. Customize a hunter’s priority for the current phase when concentrating on another activity. All configured hunters still participate in spare-gear screening.

## Shared profiles

| Profile | Main priorities | Damage / survival preference |
|---|---|---|
| Inquisitor B30 | .25 interval; offense plus useful DEF/HP/EVA/DD | 50 / 50 |
| Chaos Dark Lord | Cast Evasion/Dodge; .25 interval; DEF/HP with soft EVA40 and DD100 goals | 0 / 100 |
| Protected Conjuror | Required damage effect; .25 interval; CRIT, matching racial damage, ATK/CD | 100 / 0 |
| Boss Archer/Sword Saint | .25 interval; Boss damage, ATK/CRIT/CD | 100 / 0 |
| Barbarian dungeon | Attack speed, survival and some damage | 25 / 75 |
| Guardian | Support cadence, DEF/HP/EVA/DD | 0 / 100 |
| Arena damage | Primate offense; HP-led survival | 70 / 30 |
| Illusionist control | Damage/control and survival | 50 / 50 |
| Minstrel support | Support uptime and matching encounter damage | 35 / 65 |
| Neutral Scout | General offensive stats | 100 / 0 |
| Evil Knight flexible | Provisional neutral damage-led hybrid | 65 / 35 |
| Dragon Knight frontline | Provisional neutral survival-led hybrid | 35 / 65 |

The percentages are planner preferences, not measured class constants. Early Guardian and dedicated arena tanks use an editable .45 functional interval; the late Guardian aims for .25. These are targets, not separate caps.

Relative damage and survival are combined geometrically. All PvE survival presets now use default DEF utility weight 1.5 and HP 0.25; PvP uses DEF 0.75 and HP 1.5. This lowers the value of a larger health pool when continuous damage can exceed recovery. These are planning preferences, not measured mitigation or a calculated sustain threshold. Chance-based survival uses a 0.30 risk preference, retaining full value for guaranteed DD reduction without a jump at 100% chance. Lifesteal contributes a small preference up to the selected total target, after shared pet and rune bonuses. Tank cadence rewards partial progress toward the selected interval without treating ATK/CD as tanking value.

Required effects and completed functional attack-speed targets take precedence. Stock EVA/DD goals compete through combat utility, so completing a cap cannot automatically beat a substantial DEF/HP gain. Other soft targets follow the same principle: a tiny CRIT improvement need not beat a full useful DEF line. Explicit custom constraints and Strict target policies remain available.

## Caps and enemy choice

The [official Hunter guide](https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter) gives a .25 interval floor, 50% equipment CRIT cap and 40% equipment EVA cap. Permanent bonuses can make displayed totals higher. Required gear ASPD is calculated from the recorded weapon and bonuses, not a fixed universal percentage.

The [official Chaos option table](https://evilhunter.zendesk.com/hc/en-us/articles/24404869683225-How-to-use-the-Chaos-Option-Modification-function) defines DD as a chance of reducing damage by 25%. DD100 therefore means a 25% reduction on eligible hits, not immunity.

Conjurors default to Demon. Farm enemy changes automatic presets; individual phase builds can select another target. A [community race reference](https://www.reddit.com/r/EvilHunterTycoon/comments/1nprznb/) identifies Undead alternatives in Chaos1–10, Animal/Primate alternatives in Chaos11–30, and Demon/Primate enemies in early Abyss. Later Abyss should be checked against the actual encounter. Primate is irrelevant to neutral B30 farming but is not universally PvP-only.

## Research and limits

[Sasvatara’s guide](https://www.scribd.com/document/937354907/Eht-Comprehensive-Guide-by-Sasvatara-1) supports the B30 carry → tank plus Meteor Conjurors transition. It covers an older early-endgame scope. [Current transition reports](https://www.reddit.com/r/EvilHunterTycoon/comments/1ve6hyg/help_to_jump_from_sb_to_chaos/) vary on readiness values while supporting strong tank defense and separate field/boss jobs.

Keep recorded skills. Sniping and control can affect Chaos formation. Blank Dark Knight skills imply no Equitation, Shadow Strike or future Paragon bonuses.

Abyss is an editable direction. [Farming reports](https://www.reddit.com/r/EvilHunterTycoon/comments/1wzkum8/farm_in_abyss_1_or_chaos_30/) show that kill rate and desired drops can make Chaos preferable after Abyss is reachable.

DEF is a survival-index approximation, not measured effective HP. The app includes the configured shared Vampire Bat lifesteal bonus, but does not simulate pet healing interactions, every unique, full skill rotations, enemy attacks or actual main-stat quality differences. [Sorcerer Paragons](https://evilhunter.zendesk.com/hc/en-us/articles/40579196882841-Sorcerer-Paragon-Class-Skill-Tree) and [Hellfire Tempering](https://evilhunter.zendesk.com/hc/en-us/articles/62990333441049-Hellfire-Tempering-Option-Table) can change skill damage, defenses and cooldowns. Phase selection assumes none of these unrecorded effects.

The separately supplied roster research contains individual assignments and the complete source ledger.
