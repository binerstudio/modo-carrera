await crear(); await jugar(3); limpiar();
const u = MC12.userComps(), a = MC12.allComps();
const k = u.find(x=>x.kind==='cup')||u[0];
const st = k.stages.map(s=>({name:s.name,type:s.type,n:(s.ties||[]).length,direct:s.direct&&s.direct.length, keys:Object.keys(s), t0: s.ties&&s.ties[0], md: s.md, dates: s.dates}));
const ev = MC12.calEvents().filter(e=>e.key!=='liga').slice(0,6).map(e=>({...e, d:String(e.d)}));
return { user: u.map(x=>({id:x.id,name:x.name,kind:x.kind,conf:x.conf,keys:Object.keys(x), champ:x.champ, teams:x.teams.length})), all: a.length, k: {id:k.id, keys:Object.keys(k), st}, ev, cur: MC12.current() };
