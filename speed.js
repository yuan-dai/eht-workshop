'use strict';

// An ASPD observation measures the current non-gear multiplier, not a fixed
// attack interval. Keep the automatic weapon's physical interval separate from
// the residual bonus so an equipped weapon can supply its own interval later.
function hasSpeedCalibration(h){
  const saved=h?.speedCalibration;
  return saved?.version===1&&saved.cls===h.cls&&
    Number.isFinite(saved.offsetPct)&&Number.isFinite(saved.weaponBase)&&saved.weaponBase>0&&
    Number.isFinite(saved.observedInterval)&&saved.observedInterval>0;
}

function speedBonusesFor(h,s=data.settings){
  const bonuses={
    innate:n(s.grade?.[h.grades?.ASPD]),
    characteristic:n(s.characteristic?.[h.characteristic]),
    secret:n(h.secret),
    guild:n(s.guild),
    global:n(s.globalASPD)+n(s.permanentBonuses?.index?.ASPD),
    other:n(h.other),
    extra:n(h.extra?.ASPD)
  };
  if(hasSpeedCalibration(h))bonuses.calibration=h.speedCalibration.offsetPct;
  return bonuses;
}

function speedCalibrationResult(h,weaponBase,observed,items,s=data.settings){
  const fail=(error,field='interval')=>({error,field});
  if(weaponBase===null||weaponBase===undefined||String(weaponBase).trim()===''||
      !Number.isFinite(Number(weaponBase))||Number(weaponBase)<=0)
    return fail('Enter the automatic weapon’s ATK SPD in seconds.','weaponBase');
  if(observed===null||observed===undefined||String(observed).trim()===''||
      !Number.isFinite(Number(observed))||Number(observed)<=0)
    return fail('Enter the hunter’s displayed ATK SPD in seconds.');
  if(!h?.cls)return fail('Choose the hunter’s class before calibrating.','weaponBase');
  if(!Array.isArray(items)||items.length)
    return fail('Unequip all recorded gear first; leave the automatic weapon in-game.');
  if(h.extra?.ASPD!=null&&!Number.isFinite(Number(h.extra.ASPD)))
    return fail('Check the recorded ASPD rune bonus before calibrating.');
  if(Math.abs(n(h.extra?.ASPD))>EPS)
    return fail('Remove ASPD runes and clear their recorded bonus first.');

  const base=Number(weaponBase),interval=Number(observed);
  const floor=Math.max(.25,n(s.floor));
  if(interval<=floor+EPS)
    return fail('Use an uncapped reading above '+f(floor)+' s.');

  // Calibration is measured outside Fury. The existing model keeps Quicken in
  // its denominator; calibrating does not invent a new class-specific formula.
  const divisor=speedDivisors(h,s).without;
  if(!Number.isFinite(divisor)||divisor<=0)
    return fail('Check the Quicken settings before calibrating.');
  const ratio=interval/base,rawPercent=100*(1-ratio*divisor);
  // The game displays two decimals. A rounding-up error of at most 0.005 s is
  // allowed at zero bonus; a materially slower reading cannot establish this
  // naked, nonnegative-bonus model and should not silently become a correction.
  if(interval>base/divisor+.005+EPS)
    return fail('The hunter interval is too slow for this weapon and Quicken. Check both values.');
  const percent=Math.max(0,rawPercent),bonuses=speedBonusesFor(h,s);
  const reference={
    innate:bonuses.innate,characteristic:bonuses.characteristic,
    secret:bonuses.secret,guild:bonuses.guild,global:bonuses.global,
    other:bonuses.other,quickenDivisor:divisor,gearASPD:0,runeASPD:0
  };
  const known=reference.innate+reference.characteristic+reference.secret+
    reference.guild+reference.global+reference.other;
  const offsetPct=percent-known;
  if(!Number.isFinite(ratio)||!Number.isFinite(offsetPct)||!Number.isFinite(percent))
    return fail('These values cannot produce a valid attack-speed calibration.');

  return {
    automaticWeaponBase:base,
    ratio,
    calibration:{
      version:1,cls:h.cls,weaponBase:base,observedInterval:interval,
      offsetPct,at:new Date().toISOString(),reference
    }
  };
}
