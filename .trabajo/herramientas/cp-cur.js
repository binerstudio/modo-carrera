await crear(); await jugar(11); limpiar();
return { cur: MC12.current(), ev: MC12.calEvents().filter(e=>!e.played).slice(0,2).map(e=>({...e,d:String(e.d).slice(0,15)})) };
