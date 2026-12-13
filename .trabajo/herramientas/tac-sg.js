await crear(); go('tactics'); await esperar(400);
return [...document.querySelectorAll('#enTa .en-sg>button')].map(b=>{const r=b.getBoundingClientRect();return b.textContent+':'+Math.round(r.width)+'x'+Math.round(r.height)+' sw'+b.scrollWidth}).join(' | ')+' // sg '+JSON.stringify(document.querySelector('#enTa .en-sg').getBoundingClientRect())
