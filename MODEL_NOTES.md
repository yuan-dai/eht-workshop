# Survival model review — v5.11

**Date:** 2026-12-08

This revision changes how the workshop compares defensive equipment. It retains the existing phase assignments, damage/survival shares, attack-speed formula and role separation. The result is a planning score, not a prediction of damage taken, healing per second or time until death.

## What needed correction

**Average avoidance is not protection against a landed hit.** Evasion still avoids the same expected proportion of eligible attacks when enemies attack faster. More attacks create more opportunities for a hit to land. A hunter can therefore have good average mitigation and still die to one hit. Giving full average-damage credit to EVA encouraged too much avoidance at the expense of DEF, HP and useful damage.

**PvP needs a different preference, without an invented damage mix.** Official skill descriptions include attacks that ignore DEF, and others that ignore both DEF and evasion. Some shields also scale with maximum HP. These support valuing HP more in PvP, but do not establish that 50% of every opponent's damage bypasses DEF. The proposed fixed 50% bypass assumption is not used.

**Probabilistic reduction must approach certainty smoothly.** Applying a large discount at 99% DD, then full credit at 100%, would create an artificial equipment breakpoint. The new formula has no such jump. DD is the chance of reducing damage by 25%; 100% DD does not mean immunity.

**Shared lifesteal must count before another equipment line.** Your reported 10% Vampire Bat bonus now contributes once to every hunter. Extra equipment lifesteal must fill an actual shortfall to earn sustain value.

## Chance mitigation

For proc probability `p`, damage reduction when it activates `r`, and risk preference `q = 0.30`, the comparison factor is:

```text
M(p, r) = [ (1 − p) + p × (1 − r)^(1/q) ]^(−q)
```

This is the inverse of a power mean of residual damage. It puts more emphasis on the damaging outcome than a simple mean. `q` is a modeling preference, not a measured EHT constant.

- EVA uses `r = 1`: `M = (1 − EVA)^(−0.30)`.
- DD uses `r = 0.25`.
- At `p = 0`, the factor is 1.
- At `p = 1`, DD gives exactly `1 / 0.75 = 1.3333`.
- Additional EVA or DD never reduces the score. The DD factor approaches its guaranteed endpoint continuously.

The implementation clamps modeled EVA below 100% to avoid infinite scores. This numerical guard is not a claim about the game's total-EVA cap. Equipment caps are applied separately before permanent bonuses.

| Example | Mean-damage factor | New comparison factor |
| --- | ---: | ---: |
| Total EVA 20% | 1.250 | 1.069 |
| Total EVA 60% | 2.500 | 1.316 |
| DD chance 25% | 1.067 | 1.052 |
| DD chance 50% | 1.143 | 1.117 |
| DD chance 75% | 1.231 | 1.205 |
| DD chance 99% | 1.329 | 1.327 |
| DD chance 100% | 1.333 | 1.333 |

Increasing total EVA from 20% to 60% previously doubled the avoidance factor. It now improves that component by about **23.1%**. This is still useful; it competes more reasonably with reliable durability and damage. The table describes score components, not predicted survival improvements.

## Reliable durability and PvP

The comparison begins with relative stat factors:

```text
HP factor  = 1 + total HP bonus / 100
DEF factor = 1 + total DEF bonus / 100

Survival utility = HP factor^wHP × DEF factor^wDEF
                 × M(EVA, 1)^wEVA × M(DD, 0.25)^wDD
                 / characteristic damage-taken factor
```

DEF remains a proxy. The official Hunter guide states that higher DEF reduces damage but supplies no damage equation. A 20% DEF increase is therefore not assumed to prevent 20% of damage. No invisible enemy damage measurements, hit-lethality estimates or three-hit survival thresholds are required.

| Stock defense style | HP weight | DEF weight |
| --- | ---: | ---: |
| PvE | 1.00 | 1.50 |
| PvP | 1.50 | 0.75 |

These are editable preferences, with weights interpreted relative to each stat's global base weight. The defaults above assume unchanged base weights. PvP retains positive DEF value. Arena profiles select PvP automatically; a Primate enemy alone does not imply PvP. **Defense style** is available inside **Priorities & weights**.

Always-active characteristic reduction remains fully credited. Conditional skills, shields and pet traits are not automatically assumed active merely because a class could acquire them.

Existing damage shares remain unchanged: B30 Inquisitors are 50% damage / 50% survival; field Dark Lords remain survival-focused; protected Conjurors and boss damage specialists retain their damage focus. The shared combat score still combines damage and survival geometrically, with the existing optional sustain and tank cadence factors. Pure damage profiles gain no defensive reward.

Stock Chaos tank EVA 40 and DD 100 become **soft goals**, so DEF and HP can compete with them. Required Dodge and attack-speed targets remain. A user-selected **Strict targets** policy and custom requirements retain their meaning.

## Vampire Bat and total lifesteal

**Shared bonuses → Vampire Bat** starts at your reported **10%**, and is editable. This is your roster setting, not a universal claim about every player's pet.

The lifesteal goal now means **total lifesteal**, including pet, equipment and runes. The stock scoring target is 10%. It is not a game cap: the full stat remains visible even above the target.

For total target `T`, permanent shared bonus `B`, and equipment/rune amount `G`:

```text
Additional scored lifesteal = min(T, B + G) − min(T, B)
Sustain factor = [1 + 0.05 × min(1, total lifesteal / T)]^wLifesteal
```

With a 10% pet bonus and target 10, another lifesteal line earns no further sustain or supporting-stat credit. With a custom target 20, a further 10% can fill the shortfall. Lifesteal has a small role-specific preference; it cannot compensate for a lethal hit. The workshop does not multiply its relative damage index by 10% and present that as healing per second. Damage eligibility, overhealing, recovery suppression and skill interactions are not simulated.

## Consistency and saved data

Craft and Optimize use the same updated comparison model. Craft still checks every compatible hunter in the **selected phase**, including lower-priority and planned hunters; it does not run a deep optimizer across all six phases for each item. All 22 hunters retain their phase mappings. P1 remains higher priority, and Save/Discard remain independent of a recommendation.

Migration updates shared preset fields only when they still match their previous stock defaults. Edited values, personal overrides and explicit Strict policies are preserved, including inactive phase builds. The shared pet bonus is initialized only when absent, so reopening a backup does not add it repeatedly. Equipment ownership is unchanged until a recommended set is equipped.

## Official sources and limits

- [Hunter](https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter): meanings of DEF and EVA, equipment stat limits, and minimum attack interval. No DEF equation is provided.
- [Chaos Option Modification](https://evilhunter.zendesk.com/hc/en-us/articles/24404869683225-How-to-use-the-Chaos-Option-Modification-function): chance to reduce incoming damage by 25%.
- [Hellfire Tempering Option Table](https://evilhunter.zendesk.com/hc/en-us/articles/62990333441049-Hellfire-Tempering-Option-Table): stackable damage-reduction chance and lifesteal options.
- [Dark Knight Paragon skills](https://evilhunter.zendesk.com/hc/en-us/articles/54044060240793-Dark-Knight-Paragon-Class-Skill-Tree): DEF-bypassing attacks and conditional HP-scaled shields.
- [Paladin Paragon skills](https://evilhunter.zendesk.com/hc/en-us/articles/40579021862425-Paladin-Paragon-Class-Skill-Tree): attacks that bypass DEF/evasion and HP-scaled protection.
- [Berserker Paragon skills](https://evilhunter.zendesk.com/hc/en-us/articles/40578495995545-Berseker-Paragon-Class-Skill-Tree): DEF/evasion bypass and conditional recovery/shield suppression.

These sources support the distinctions above. They do not establish the chosen 0.30 risk preference, profile weights, actual encounter damage mix or exact Vampire Bat healing interactions. Those limits remain explicit.

## Verification on the supplied inventory

The revision passed **119 functional checks**, covering migration, all 132 phase mappings, shared and personal edits, calculation edge cases, Craft, worker allocation, UI events and the existing speed examples. Both versions were also run at the default **depth 10**, from the same supplied 22-hunter, 164-item snapshot in B30 mode.

The resulting proposed Inquisitor sets were:

| Hunter / version | Interval | Gear CRIT | Gear EVA | Gear DEF | Gear HP | Normal-attack index |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Soriks · 5.10 | 0.25 s | 19% | 40% | 22% | 0% | 4.131 |
| Soriks · 5.11 | 0.25 s | 23% | 0% | 45% | 51% | 4.357 |
| Morris · 5.10 | 0.25 s | 0% | 40% | 60% | 42% | 2.853 |
| Morris · 5.11 | 0.25 s | 11% | 0% | 62% | 34% | 4.052 |

These are equipment/rune percentages; the hunters retain their permanent EVA, CRIT and other bonuses. Zero equipment EVA is allowed: there is no minimum EVA requirement in the stock B30 profile. The search spends those available stat lines on other benefits. It can still select EVA when the complete item combination scores better.

The output index is an estimate for normal attacks, not measured in-game DPS. These proposals demonstrate the policy change; they do not prove that the new sets survive a particular encounter better. Both plans passed ownership validation and left saved equipment unchanged. Testing used the supplied snapshot, not live browser data, and did not include a physical iPhone layout test.
