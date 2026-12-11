/* CASA REAL, S. A. — escenarios, fundadores y dificultades */
(function(){
'use strict';
const C=window.CASA, D=C.D;

D.ESC = {
  continental:{
    nom:'Reino continental', sub:'Entre gigantes',
    d:'Un reino mediano, sin costa que valga, encajado entre tres imperios. Sobrevives si tu ejército pesa y tus vecinos se pelean entre ellos. Si el continente se unifica, o te unes o te borran.',
    ing:12, ec:50, pg:25, ej:55, col:0, te:3, de:14, cs:1,
    pil:{A:70,S:60,B:38,L:20,P:50}, pat:{tierras:10,empresas:1,bonos:0,exterior:1,arte:5},
    patron:null, rel:'c', suc:'salica',
    mod:{guerra:1.25, ejercito:1, mar:0, negocio:0},
    claves:['Prusia y Austria miran tu frontera','El ejército pesa en la corte','Las guerras de unificación te alcanzan'],
    neg:'Tierras, hierro y un ejército caro'
  },
  atlantico:{
    nom:'Reino atlántico', sub:'El mar y las colonias',
    d:'Puertos, una flota respetable y colonias en dos océanos. Eres rico a plazos: dependes del comercio, de la marina y de que tus colonias no despierten. Las independencias americanas ya llaman a la puerta.',
    ing:15, ec:58, pg:30, ej:40, col:30, te:4, de:22, cs:1.2,
    pil:{A:66,S:46,B:56,L:24,P:52}, pat:{tierras:6,empresas:4,bonos:0,exterior:2,arte:6},
    patron:'ingl', rel:'c', suc:'salica',
    mod:{guerra:1.0, ejercito:.9, mar:1, negocio:0},
    claves:['Colonias que dan y que pesan','La banca extranjera te conoce bien','Las independencias y la abolición te tocan'],
    neg:'Comercio ultramarino y colonias'
  },
  alpino:{
    nom:'Principado alpino', sub:'Un país del tamaño de un bolsillo',
    d:'Cuatro valles, un castillo y un presupuesto que cabe en una cartera. No puedes ganar una guerra; puedes ser útil a todos. Aquí la corona es, sobre todo, una empresa: balnearios, casino, banca y discreción.',
    ing:4, ec:50, pg:25, ej:25, col:0, te:1, de:1, cs:.4,
    pil:{A:70,S:34,B:46,L:28,P:66}, pat:{tierras:3,empresas:.5,bonos:0,exterior:.8,arte:2},
    patron:'aust', rel:'c', suc:'salica',
    mod:{guerra:1.5, ejercito:.5, mar:0, negocio:1},
    claves:['Sobrevivir es caer bien a todos','Balneario, casino y banca como negocio','Una anexión puede llegar con un tratado'],
    neg:'Balnearios, juego y banca discreta'
  }
};

D.FUNDADORES = {
  restaurado:{nom:'El Restaurado', d:'Sesenta años, exilio a cuestas y miedo a todo lo que huela a 1789. Dura poco, desconfía mucho.',
              edad:58, ras:['testarudo','devoto'], st:{ca:44,cp:50,pi:64,vi:20,mar:40}, pil:{A:+4,S:0,B:0,L:-2,P:-2}},
  soldado:   {nom:'El Soldado',    d:'Peleó contra Bonaparte y se sabe de memoria los nombres de sus sargentos.',
              edad:47, ras:['soldado','firme'], st:{ca:50,cp:55,pi:45,vi:30,mar:78}, pil:{A:-1,S:+7,B:-3,L:-2,P:+1}},
  ilustrado: {nom:'El Ilustrado',  d:'Leyó a los enciclopedistas a escondidas. Cree que el trono se salva con ideas… y con tiempo.',
              edad:41, ras:['ilustrado','reformista'], st:{ca:46,cp:72,pi:30,vi:25,mar:30}, pil:{A:-5,S:-4,B:+2,L:+7,P:+2}},
  campechano:{nom:'El Campechano', d:'Cae bien en las tabernas y mal en los presupuestos. El pueblo lo adora; los banqueros, no tanto.',
              edad:49, ras:['campechano','derrochador'], st:{ca:76,cp:42,pi:40,vi:48,mar:40}, pil:{A:-1,S:0,B:-5,L:-1,P:+8}}
};

D.DIFICULTAD = {
  cortesana:{nom:'Cortesana', d:'Los socios perdonan. Para aprender el juego.',       crisis:.6, ing:1.12, umbral:-7, azar:.9},
  historica:{nom:'Histórica', d:'El siglo es lo que es. La mayoría de las casas cayó.', crisis:1.00,ing:1.00, umbral:0,  azar:1},
  sangrienta:{nom:'Sangrienta',d:'Cada error cuesta una cabeza. Casi nadie llega.',    crisis:1.5, ing:.9,  umbral:+9, azar:1.1}
};
})();
