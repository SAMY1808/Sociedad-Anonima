/* CASA REAL, S. A. — curvas de época: lo que el mundo le exige a una corona en cada año */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D;
const EP = (D.EP = {});

/* ── Los cinco socios ── */
EP.SOCIOS = ['A','S','B','L','P'];
EP.SOC = {
  A:{k:'A', nom:'Altar',  art:'el', color:'#9B7BD0', ic:'altar',  lema:'la Iglesia y la tradición'},
  S:{k:'S', nom:'Espada', art:'la', color:'#D2594B', ic:'espada', lema:'el ejército y el orden'},
  B:{k:'B', nom:'Bolsa',  art:'la', color:'#D9B257', ic:'bolsa',  lema:'la banca y la burguesía'},
  L:{k:'L', nom:'Ley',    art:'la', color:'#5B97D6', ic:'ley',    lema:'la constitución, el parlamento y los jueces'},
  P:{k:'P', nom:'Plaza',  art:'la', color:'#E58F5E', ic:'plaza',  lema:'el pueblo y la prensa'}
};

/* ── La forma que exige la época: nivel mínimo de confianza que necesita cada socio ── */
EP.REQ = [
  [1815,[72,56,32,18,36]],
  [1830,[68,58,38,26,40]],
  [1848,[62,58,46,36,46]],
  [1870,[54,55,52,46,52]],
  [1900,[44,52,54,54,58]],
  [1914,[40,58,54,54,60]],
  [1930,[34,46,54,58,64]],
  [1945,[28,40,54,64,68]],
  [1975,[20,30,54,68,74]],
  [2000,[14,22,54,70,80]],
  [2026,[10,16,54,70,84]]
];
EP.req = y=> U.interp(EP.REQ, y);
/* importancia relativa de cada socio en el año (suma 1) */
EP.imp = function(y){ const r=EP.req(y), s=r.reduce((a,b)=>a+b,0); return r.map(v=>v/s); };

/* ── Curvas continuas ── */
EP.LAI  = [[1815,.10],[1850,.18],[1900,.42],[1950,.62],[1975,.80],[2026,.93]];             // laicismo
EP.MED  = [[1815,.04],[1850,.18],[1900,.40],[1930,.55],[1960,.75],[1990,.88],[2012,1]];    // peso de los medios
EP.DEM  = [[1815,0],[1848,.12],[1900,.48],[1920,.72],[1950,.90],[2026,1]];                // política de masas
EP.ESP  = [[1815,1],[1880,.8],[1914,.2],[1945,-.3],[1970,-.8],[2026,-1]];                  // signo del fasto
EP.MORT = [[1815,1],[1900,.6],[1950,.25],[1980,.1],[2026,.05]];                            // mortalidad (infancia y adultos)
EP.DESP = [[1815,0],[1900,5],[1950,12],[2000,19],[2026,22]];                                // desplazamiento Gompertz (vejez)
EP.FERT = [[1815,.36],[1900,.30],[1950,.20],[1980,.13],[2026,.10]];                        // fertilidad anual de una casada fértil
EP.MAXH = [[1815,10],[1900,7],[1950,4],[2026,3]];                                          // hijos máximos
EP.TAM  = [[1815,1],[1900,1.8],[1950,2.8],[2026,4.5]];                                     // tamaño del presupuesto
EP.SOCIAL = [[1815,0],[1870,.012],[1920,.05],[1950,.10],[1990,.17],[2026,.20]];             // peso del gasto social en el presupuesto
EP.FISCO  = [[1815,1],[1920,1.02],[1950,1.08],[1990,1.16],[2026,1.2]];                      // la presión fiscal crece con el Estado
EP.EDAD_CASAR = [[1815,17],[1900,20],[1950,22],[2026,26]];
EP.AUTONOMIA  = [[1815,.05],[1900,.25],[1950,.55],[2000,.9]];                              // cuánto deciden solos los hijos
EP.MAYORIA    = [[1815,16],[1900,18],[2026,18]];                                           // mayoría de edad del soberano

EP.f = function(nom,y){ return U.interp(EP[nom.toUpperCase()],y); };
EP.lai = y=>U.interp(EP.LAI,y); EP.med=y=>U.interp(EP.MED,y); EP.dem=y=>U.interp(EP.DEM,y);
EP.esp = y=>U.interp(EP.ESP,y); EP.tam=y=>U.interp(EP.TAM,y);
EP.social = y=>U.interp(EP.SOCIAL,y); EP.fisco = y=>U.interp(EP.FISCO,y);

/* ── Olas revolucionarias (gaussianas) y ciclo económico mundial ── */
EP.OLAS = [ // año, amplitud, anchura
  [1820,.42,2],[1830,.70,1.6],[1848,1,1.8],[1871,.55,2],[1905,.50,2],[1917,.90,2.2],[1919,.70,1.8],
  [1931,.40,2],[1946,.50,2],[1968,.35,1.5],[1975,.40,2],[1989,.55,2],[2011,.30,2]
];
EP.rev = function(y){ let s=.08; for(const [a,m,w] of EP.OLAS){ const d=(y-a)/w; s+=m*Math.exp(-d*d/2); } return Math.min(1.1,s); };

EP.CICLO = [ // año, magnitud (− crisis, + auge), duración en años
  [1825,-.5,2],[1836,-.4,2],[1847,-.7,2],[1857,-.5,2],[1873,-.8,5],[1890,-.5,2],[1907,-.4,2],[1920,-.55,2],
  [1929,-1,5],[1973,-.6,3],[1981,-.4,2],[1991,-.3,2],[2001,-.3,2],[2008,-.85,3],[2020,-.7,2],
  [1840,.4,5],[1851,.4,4],[1862,.35,6],[1896,.4,8],[1924,.4,5],[1950,.5,20],[1983,.35,7],[1994,.4,7],[2012,.35,7]
];
EP.ciclo = function(y){ let s=0; for(const [a,m,d] of EP.CICLO){ if(y>=a && y<a+d){ s+=m*(1-(y-a)/d); } } return U.clamp(s,-1.2,1); };

/* ── Los grandes bloques de la historia («actos») ── */
D.ACTOS = [
  {a:1815, n:'La Restauración',                   fin:1847, ep:'Las potencias devolvieron las coronas. Nadie devolvió la fe en ellas.'},
  {a:1848, n:'La primavera de los pueblos',       fin:1870, ep:'Los reyes descubren que el pueblo también sabe contar.'},
  {a:1871, n:'El siglo del vapor y del imperio',  fin:1913, ep:'La corona se vuelve bandera. Las banderas se vuelven cañones.'},
  {a:1914, n:'La Gran Guerra y sus ruinas',       fin:1938, ep:'Cuatro imperios no llegaron al armisticio. Casi ninguna casa llegó a 1939 sin cicatriz.'},
  {a:1939, n:'El fuego y las urnas',              fin:1960, ep:'Después del fuego, los pueblos votaron. Muchas coronas perdieron el escrutinio.'},
  {a:1961, n:'La televisión entra en palacio',    fin:1989, ep:'Lo que antes se decía en latín ahora se dice en directo.'},
  {a:1990, n:'Todos tienen cámara',               fin:9999, ep:'La monarquía deja de ser un poder y pasa a ser una opinión.'}
];
EP.acto = function(y){ for(let i=D.ACTOS.length-1;i>=0;i--) if(y>=D.ACTOS[i].a) return D.ACTOS[i]; return D.ACTOS[0]; };

/* ── Prensa de la época ── */
EP.PERIODICOS = [
  [1815,{pre:'Gaceta', art:'La', medio:'gaceta'}],
  [1850,{pre:'Heraldo', art:'El', medio:'diario'}],
  [1890,{pre:'Ilustración', art:'La', medio:'revista'}],
  [1925,{pre:'Prensa', art:'La', medio:'prensa'}],
  [1955,{pre:'Telediario', art:'El', medio:'tele'}],
  [1990,{pre:'Portada', art:'La', medio:'portada'}],
  [2012,{pre:'Tendencias', art:'Las', medio:'redes'}]
];

/* ── Las cinco voces del consejo según la época (rol, artículo, sexo) ── */
EP.VOCES = {
  A:[[1815,{rol:'confesor',art:'el',sx:'M'}],[1860,{rol:'obispo',art:'el',sx:'M'}],[1960,{rol:'cardenal',art:'el',sx:'M'}],[1995,{rol:'capellán de la Casa',art:'el',sx:'M'}]],
  S:[[1815,{rol:'general',art:'el',sx:'M'}],[1945,{rol:'ministro de Defensa',art:'el',sx:'M'}],[2000,{rol:'jefa del Estado Mayor',art:'la',sx:'F'}]],
  B:[[1815,{rol:'banquero',art:'el',sx:'M'}],[1920,{rol:'gobernador del Banco',art:'el',sx:'M'}],[1990,{rol:'asesora financiera',art:'la',sx:'F'}]],
  L:[[1815,{rol:'jurista de cámara',art:'el',sx:'M'}],[1870,{rol:'ministro de Justicia',art:'el',sx:'M'}],[1950,{rol:'presidente del Consejo de Estado',art:'el',sx:'M'}],[2000,{rol:'jefa del gabinete jurídico',art:'la',sx:'F'}]],
  P:[[1815,{rol:'cronista',art:'el',sx:'M'}],[1880,{rol:'periodista',art:'el',sx:'M'}],[1960,{rol:'jefe de prensa',art:'el',sx:'M'}],[1995,{rol:'directora de comunicación',art:'la',sx:'F'}]]
};
EP.voz = function(k,y){ return U.paso(EP.VOCES[k], y); };

/* ── Régimen (el trinquete): participación de la Corona en el «capital» del Estado ── */
EP.REG = [
  {n:'Monarquía absoluta',               corto:'Absoluta',     poder:100, mit:0,   aud:3, nota:'Todo el poder, todo el riesgo.'},
  {n:'Carta otorgada',                   corto:'Carta',        poder:72,  mit:.22, aud:3, nota:'Das una carta; conservas la última palabra.'},
  {n:'Monarquía constitucional',         corto:'Constitucional',poder:42, mit:.50, aud:3, nota:'Compartes el poder con un parlamento de propietarios.'},
  {n:'Monarquía parlamentaria',          corto:'Parlamentaria', poder:18, mit:.78, aud:2, nota:'Reinas pero no gobiernas; arbitras.'},
  {n:'Monarquía ceremonial',             corto:'Ceremonial',   poder:6,   mit:.90, aud:2, nota:'Sólo queda la acción de oro: avisar, mediar y no firmar.'}
];

/* régimen «natural» de cada época: ir por delante cuesta Altar y Espada; ir por detrás, Plaza y Ley */
EP.REGIDEAL = [[1815,0],[1830,.4],[1848,1.1],[1870,1.7],[1900,2.3],[1920,2.8],[1945,3.2],[1975,3.8],[2000,4]];
EP.regIdeal = y=> U.interp(EP.REGIDEAL,y);

/* ── Orientaciones de gobierno (se encargan al formar ministerio) ── */
EP.GOB = {
  reaccion:{nom:'Reacción',   tipo:'ultra',  e:{A:+5,S:+4,B:-1,L:-4,P:-5}, pr:+3, desde:1815, hasta:1960, d:'Restaurar el orden de antes: altar, trono y látigo.'},
  orden:   {nom:'Orden',      tipo:'cons',   e:{A:+2,S:+2,B:+2,L:0,P:-1},  pr:+0, desde:1815, hasta:9999, d:'Conservadores: presupuesto equilibrado y mano firme.'},
  reforma: {nom:'Reforma',    tipo:'lib',    e:{A:-2,S:-1,B:+3,L:+3,P:+2}, pr:-2, desde:1815, hasta:9999, d:'Liberales: libertades, comercio y un parlamento que funcione.'},
  progreso:{nom:'Progreso',   tipo:'prog',   e:{A:-4,S:-2,B:-2,L:+2,P:+5}, pr:-4, desde:1880, hasta:9999, d:'Socialdemocracia y obreros: derechos, impuestos y reformas.'},
  nacion:  {nom:'Nación',     tipo:'nac',    e:{A:+1,S:+5,B:0,L:-3,P:+3},  pr:+2, desde:1860, hasta:9999, d:'Nacionalistas: bandera, ejército y enemigos exteriores.'}
};
/* nombre de la orientación según el año (cada época las llama distinto) */
EP.nomGob = function(k,y){
  const T={ reaccion:[[1815,'Ultras'],[1900,'Autoritarios'],[1960,'Ultraderecha']],
            orden:[[1815,'Conservadores'],[1960,'Democristianos'],[1990,'Centroderecha']],
            reforma:[[1815,'Liberales'],[1920,'Radicales'],[1990,'Centro liberal']],
            progreso:[[1880,'Socialistas'],[1945,'Laboristas'],[1990,'Socialdemócratas']],
            nacion:[[1860,'Nacionalistas'],[1960,'Patriotas'],[1990,'Soberanistas']] };
  return U.paso(T[k],y);
};

/* ── Políticas permanentes (dial) ── */
EP.POL = {
  ejercito:{nom:'Ejército',            vals:['Reducido','Profesional','Gran ejército'], ic:'espada',
            d:'Más soldados dan Espada y cuestan dinero (y a veces impopularidad).'},
  impuestos:{nom:'Impuestos',          vals:['Bajos','Medios','Altos'], ic:'bolsa',
            d:'Altos dan ingresos pero irritan a la Bolsa y a la Plaza.'},
  iglesia:{nom:'Política religiosa',   vals:['Laica','Neutral','Concordato'], ic:'altar',
            d:'El concordato da Altar pero se paga en Ley y Plaza a medida que avanza el siglo.'},
  prensa:{nom:'Prensa',                vals:['Censura','Tolerancia','Libertad'], ic:'plaza',
            d:'La censura esconde los escándalos hoy y los multiplica mañana.'},
  esplendor:{nom:'Esplendor de la Casa',vals:['Austero','Digno','Fastuoso'], ic:'corona',
            d:'El fasto impresiona en 1830 y ofende en 1990. Lo que el pueblo premia cambia con el siglo.'},
  fomento:{nom:'Fomento',              vals:null, ic:'bolsa',
            d:'Dónde pones el dinero del progreso.'},
  exterior:{nom:'Política exterior',   vals:['Neutralidad','Alianza','Expansión'], ic:'espada',
            d:'La neutralidad es barata; la alianza protege; la expansión da gloria y facturas.'}
};
EP.FOMENTOS = [
  {k:'campo',     nom:'Campo y caminos',        desde:1815, hasta:1960, ec:.8, pg:.5, S:0, B:+1},
  {k:'comercio',  nom:'Comercio y flota',       desde:1815, hasta:1960, ec:1.0,pg:.5, S:+1,B:+2},
  {k:'educacion', nom:'Escuelas y universidades',desde:1815,hasta:9999, ec:.4, pg:1.0,S:0, B:0, P:+2},
  {k:'industria', nom:'Industria y ferrocarril', desde:1830, hasta:1990, ec:1.4,pg:1.2, S:+1,B:+2},
  {k:'servicios', nom:'Turismo y servicios',    desde:1900, hasta:9999, ec:1.2,pg:.8, B:+1, P:+1},
  {k:'finanzas',  nom:'Banca y finanzas',       desde:1850, hasta:9999, ec:1.1,pg:.7, B:+3},
  {k:'tecnologia',nom:'Ciencia y tecnología',   desde:1960, hasta:9999, ec:1.5,pg:1.6, B:+1, P:+1}
];
EP.fomentosDisp = y=> EP.FOMENTOS.filter(f=> y>=f.desde && y<=f.hasta);

/* ── Potencias ── */
EP.POTENCIAS = [
  {k:'ingl', n:'Inglaterra',     d:'Flota, banca y parlamento. Prefiere un orden previsible.', desde:1815, hasta:9999, tipo:'mar'},
  {k:'fran', n:'Francia',        d:'Revolución a ratos, imperio a ratos, nunca indiferente.',  desde:1815, hasta:9999, tipo:'cont'},
  {k:'rusi', n:'Rusia',          d:'Gendarme del continente hasta que deja de serlo.',          desde:1815, hasta:1917, tipo:'cont'},
  {k:'aust', n:'Austria',        d:'Imperio de imperios; sostiene el orden hasta 1918.',        desde:1815, hasta:1918, tipo:'cont'},
  {k:'prus', n:'Prusia y Alemania',d:'Eficiencia, ejército y un canciller de hierro.',          desde:1815, hasta:9999, tipo:'cont'},
  {k:'usa',  n:'Estados Unidos', d:'Lejano hasta que deja de serlo; dólar y doctrina.',         desde:1890, hasta:9999, tipo:'mar'},
  {k:'urss', n:'Unión Soviética',d:'La otra mitad del mundo (1922-1991).',                      desde:1922, hasta:1991, tipo:'cont'},
  {k:'ue',   n:'Unión Europea',  d:'Una casa de muchas llaves: mercado, normas y subsidios.',   desde:1957, hasta:9999, tipo:'mar'}
];
EP.potenciasDisp = y=> EP.POTENCIAS.filter(p=> y>=p.desde && y<=p.hasta);
})();
