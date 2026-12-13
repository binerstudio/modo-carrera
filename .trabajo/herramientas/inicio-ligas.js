const L = LEAGUE_ORDER.filter(p=>!(window.MC_DIVR&&MC_DIVR.esDiv&&MC_DIVR.esDiv(p)));
return { n:L.length, primeras: L.slice(0,24).map(p=>p+'|'+(LEAGUES[p]||{}).nombre+'|'+MC10.regOf(p)+'|'+((window.MC_LOGOS_TOP||{})[p]||'-')), sel: typeof selectHomeLeague };
