await crear(); await jugar(3); limpiar();
const u = MC12.userComps(); const k = u[0], l = u[1];
const evc = MC12.calEvents().filter(e=>e.key==='cup0').map(e=>({...e, d:String(e.d).slice(0,15)}));
return { plan: k.plan, pi:k.pi, si:k.si, fmt:k.fmt, at:k.stages[0].at, legs:k.stages[0].legs, direct:k.stages[0].direct, riverIn: k.teams.includes('River Plate'), evc,
 lib: {plan:l.plan, pi:l.pi, si:l.si, fmt:l.fmt, st:l.stages.map(s=>({name:s.name,type:s.type,keys:Object.keys(s),at:s.at,mds:s.mds,groups:s.groups&&s.groups.length}))},
 M: Object.keys(MC12).join(','), koName: typeof MC10W!=='undefined' && MC10W.koName ? [2,4,8,16,32,64].map(n=>MC10W.koName(n)) : null };
