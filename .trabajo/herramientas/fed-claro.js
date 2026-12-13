document.documentElement.classList.add('mc-claro');
go('home'); await MCFedCargar(); const X = await MCFed.crear({ pais: 'Argentina', dif: 'normal', des: 'medio', obj: ['ranking'] }); MCFed.guardar(X); MCFedUI.abrir(); MCFedUI._V.ed = {}; MCFedUI._V.lv = 1; MCFedUI.ir('fr'); MCFedUI.edSet('fr:1','suben',2); await esperar(400);
