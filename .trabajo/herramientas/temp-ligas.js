const r={apcl:[],grp:[],div:[]};
for (const k of Object.keys(CLUBS)) { try { const f = MC10L && window.MCFormatos ? MCFormatos.aFmtLiga(MCFormatos.deLiga(k),k) : null; if(!f)continue; if(f.apcl) r.apcl.push(k); if(f.grp) r.grp.push(k); if(/ · /.test(k)) r.div.push(k) } catch(e){} }
r.div=r.div.slice(0,8); return r;
