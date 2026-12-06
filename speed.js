'use strict';

// Attack interval is calculated from the selected weapon and known bonuses.
// Old v5.5 observation/offset fields are deliberately ignored. Measurements
// matched the formula within display precision and are no longer required.
function speedBonusesFor(h,s=data.settings){
  return {
    innate:n(s.grade?.[h.grades?.ASPD]),
    characteristic:characteristicBonus(h,'ASPD',s),
    secret:n(h.secret),
    guild:n(s.guild),
    global:n(s.globalASPD)+n(s.permanentBonuses?.index?.ASPD),
    other:n(h.other),
    extra:n(h.extra?.ASPD)
  };
}
