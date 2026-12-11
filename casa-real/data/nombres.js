/* CASA REAL, S. A. — nombres, casas del Almanaque, rasgos y dolencias (todo ficticio) */
(function(){
'use strict';
const C=window.CASA, D=C.D;

/* nombres de pila: por época de nacimiento */
D.NOM = {
  M1:['Leopoldo','Fernando','Carlos','Alfonso','Luis','Amadeo','Enrique','Guillermo','Federico','Maximiliano','Jaime','Pedro','Alejandro','Francisco','Rodolfo','Eduardo','Augusto','Gustavo','Ernesto','Humberto','Casimiro','Teodoro','Vicente','Rafael','Ramón','Manuel','Felipe','Juan','Alberto','Víctor','Sigismundo','Ladislao','Baltasar','Anselmo','Bernardo','Tomás','Jorge','Miguel','Nicolás','Mauricio','Arnaldo','Casiano','Dionisio','Esteban','Gonzalo','Ildefonso','Lorenzo','Octavio','Ricardo','Rogelio'],
  F1:['Isabel','Carolina','Amelia','Matilde','Sofía','Leonor','Cristina','Adelaida','Margarita','Mercedes','Beatriz','Eugenia','Victoria','Luisa','Teresa','Josefina','Elena','Mariana','Augusta','Ernestina','Cecilia','Clotilde','Eulalia','Berta','Inés','Constanza','Blanca','Alejandra','Catalina','Dorotea','Ludmila','Helena','Gisela','Adela','Dolores','Rosario','Natalia','Olga','Úrsula','Wilhelmina','Casimira','Ingrid','Paulina','Flora','Gertrudis','Hortensia','Aurelia','Celestina'],
  M2:['Felipe','Alberto','Daniel','Nicolás','Alejandro','Pablo','Álvaro','Carlos','Juan','Gabriel','Mateo','Marc','Hugo','Rodrigo','Sebastián','Andrés','Jaime','Diego','Martín','Leo','Tomás','Ignacio','Adrián','Guillermo','Iván','Pedro'],
  F2:['Sofía','Lucía','Irene','Alexia','Paula','Elena','Sara','Julia','Cristina','Laura','Carlota','Victoria','Leonor','Marta','Claudia','Natalia','Inés','Ana','Isabel','Beatriz','Amalia','Eugenia','Cecilia','Alba','Emma','Noa']
};
D.nombrePila = function(sx, anio, rnd){ // rnd: función 0..1
  const k = (sx==='M'?'M':'F') + (anio>=1935?'2':'1');
  const a = D.NOM[k]; return a[Math.floor(rnd()*a.length)];
};
D.APELLIDOS = ['Montoya','Hartmann','Ferrán','Quiroga','Salvatierra','Aldana','Echeverría','Bermúdez','Cifuentes','Albornoz','Beltrán','Calderón','Dorrego','Escalante','Fontana','Garrido','Heredia','Iturbe','Landívar','Navarrete','Olmedo','Quintana','Riquelme','Sandoval','Urquijo','Valcárcel','Vidal','Zubiría','Lacasa','Brandt','Keller','Moreau','Rinaldi','Castellar','Lorenzana','Orbaneja'];
D.LUGARES = ['Puerto Nuevo','San Telmo','Valdeluz','Monteclaro','La Granja','Villafranca','Ribera Alta','Santa Aurelia','Roncal','Torreblanca','Alcázar del Mar','Peñaflor','Castelmonte','Villaverde','Altamar','Fuenseca'];

/* nombres propios posibles de la Casa del jugador (se excluyen del Almanaque) */
D.PROPIOS = [
  {casa:'Valdemar',  reino:'Alvernia'},
  {casa:'Altamira',  reino:'Marisia'},
  {casa:'Corvera',   reino:'Selvamar'},
  {casa:'Aldaris',   reino:'Navarsa'},
  {casa:'Montalbán', reino:'Ostrania'},
  {casa:'Valcruz',   reino:'Carnelia'}
];

/* casas del Almanaque (ficticias): religión c=católica p=protestante o=ortodoxa; región */
D.CASAS = [
  {n:'Montferrán', reino:'Marenza',     rel:'c', reg:'sur'},
  {n:'Valmoré',    reino:'Valdorra',    rel:'c', reg:'oeste'},
  {n:'Orsanto',    reino:'Sorrenza',    rel:'c', reg:'sur'},
  {n:'Castelmar',  reino:'Lusalia',     rel:'c', reg:'oeste'},
  {n:'Belfiore',   reino:'Fiorenza',    rel:'c', reg:'sur'},
  {n:'Aldovrando', reino:'Altamarca',   rel:'c', reg:'centro'},
  {n:'Casaldo',    reino:'Montealegre', rel:'c', reg:'sur'},
  {n:'Rovelli',    reino:'Tarvisia',    rel:'c', reg:'centro'},
  {n:'Sanvitores', reino:'Cantera',     rel:'c', reg:'oeste'},
  {n:'Almenara',   reino:'Almenara',    rel:'c', reg:'sur'},
  {n:'Hohenmark',  reino:'Brandavia',   rel:'p', reg:'norte'},
  {n:'Rothenwald', reino:'Rotenia',     rel:'p', reg:'centro'},
  {n:'Eisenfels',  reino:'Eisenland',   rel:'p', reg:'centro'},
  {n:'Lindenau',   reino:'Linderia',    rel:'p', reg:'norte'},
  {n:'Falkenreich',reino:'Falcania',    rel:'p', reg:'centro'},
  {n:'Haldorsen',  reino:'Nordmark',    rel:'p', reg:'norte'},
  {n:'Sundvall',   reino:'Sundia',      rel:'p', reg:'norte'},
  {n:'Adlerberg',  reino:'Adlerland',   rel:'p', reg:'centro'},
  {n:'Steinbruck', reino:'Estenia',     rel:'p', reg:'norte'},
  {n:'Vestmar',    reino:'Vestria',     rel:'p', reg:'oeste'},
  {n:'Zorvin',     reino:'Zorvia',      rel:'o', reg:'este'},
  {n:'Drahomir',   reino:'Dravia',      rel:'o', reg:'este'},
  {n:'Velimar',    reino:'Velimia',     rel:'o', reg:'este'},
  {n:'Mirovic',    reino:'Mirovia',     rel:'o', reg:'este'},
  {n:'Karadin',    reino:'Karadia',     rel:'o', reg:'este'},
  {n:'Obrenko',    reino:'Obrenia',     rel:'o', reg:'este'},
  {n:'Veldrin',    reino:'Veldria',     rel:'o', reg:'este'},
  {n:'Kostanin',   reino:'Kostania',    rel:'o', reg:'este'}
];
D.REL = {c:'católica', p:'protestante', o:'ortodoxa'};
D.NUEVAS = [ // casas que nacen con la historia
  {a:1831, n:'Leopoldin', reino:'Belgara',  rel:'p', reg:'oeste', txt:'Nace un reino nuevo por la independencia de una provincia rebelde.'},
  {a:1863, n:'Glückmar',  reino:'Helenia',  rel:'o', reg:'sur',   txt:'Un trono vacante se ofrece a un príncipe extranjero.'},
  {a:1905, n:'Haakonsen', reino:'Norlandia',rel:'p', reg:'norte', txt:'Un pueblo se separa de su unión y pide un rey propio.'}
];
/* ventanas históricas en que caen casas: [desde, hasta, peso] */
D.VENTANAS = [ [1830,1834,3],[1846,1851,4],[1859,1871,5],[1873,1880,2],[1905,1912,2],[1917,1923,8],[1931,1936,2],[1943,1947,6],[1950,1975,4],[1990,2012,1] ];

/* dolencias hereditarias */
D.DOLENCIAS = [
  {k:'hemofilia', nom:'el mal de la sangre', tec:'hemofilia',
   d:'Una enfermedad que viaja por las mujeres y se ceba con los varones: una herida pequeña puede ser mortal.'},
  {k:'melancolia', nom:'la melancolía de los reyes', tec:'trastorno hereditario',
   d:'Una locura intermitente que reaparece cada dos o tres generaciones, con más fuerza cuando la sangre se repite.'},
  {k:'degeneracion', nom:'la sangre cansada', tec:'consanguinidad',
   d:'No hay una enfermedad concreta: sólo la fragilidad de quienes se casan siempre entre los mismos.'}
];

/* rasgos de carácter: st = ajustes a estadísticas, t = efecto en los socios si lo tiene el monarca */
D.RASGOS = {
  devoto:     {nom:'devoto',      st:{pi:+28}, t:{A:+3,P:-1},   d:'Cree de verdad lo que reza.'},
  libertino:  {nom:'libertino',   st:{vi:+32,pi:-18}, t:{A:-2,P:-1}, d:'Sus noches son más famosas que sus decretos.'},
  soldado:    {nom:'soldado',     st:{mar:+32}, t:{S:+4},       d:'Se siente más a gusto entre cuarteles que entre cortesanos.'},
  ilustrado:  {nom:'ilustrado',   st:{cp:+22}, t:{L:+2,A:-1},   d:'Lee, y eso preocupa a los obispos.'},
  encantador: {nom:'encantador',  st:{ca:+26}, t:{P:+3},        d:'Cae bien incluso a quienes quisieran que no.'},
  timido:     {nom:'tímido',      st:{ca:-22}, t:{P:-2},        d:'Habla poco y se le nota demasiado.'},
  avaro:      {nom:'avaro',       st:{}, t:{B:+2,P:-2},         d:'Cuenta las velas del palacio.'},
  derrochador:{nom:'derrochador', st:{}, t:{B:-2,P:+1},         d:'Para él, la bancarrota es un asunto de otros.'},
  testarudo:  {nom:'testarudo',   st:{cp:-6}, t:{L:-2,S:+1},    d:'Nunca ha cambiado de opinión; casi nunca ha tenido razón.'},
  enfermizo:  {nom:'enfermizo',   st:{sa:-26}, t:{},            d:'Médicos, sangrías y balnearios.'},
  cazador:    {nom:'cazador',     st:{mar:+8}, t:{S:+1},        d:'Pasa más tiempo en el monte que en el despacho. Algún día se hará daño.'},
  mecenas:    {nom:'mecenas',     st:{cp:+8}, t:{P:+1,B:-1},    d:'Protege a músicos, pintores y deudas ajenas.'},
  jugador:    {nom:'jugador',     st:{vi:+22}, t:{B:-2},        d:'Todo son apuestas, incluso la política.'},
  austero:    {nom:'austero',     st:{}, t:{P:+1,B:+1},         d:'Le incomodan los banquetes. Al pueblo, ya no.'},
  reformista: {nom:'reformista',  st:{cp:+8}, t:{L:+2,A:-1},    d:'Cree que el futuro es negociable.'},
  intrigante: {nom:'intrigante',  st:{cp:+10,vi:+10}, t:{L:-1}, d:'Siempre sabe más de lo que dice.'},
  campechano: {nom:'campechano',  st:{ca:+16}, t:{P:+2},        d:'Se toma una cerveza con quien sea.'},
  melancolico:{nom:'melancólico', st:{ca:-12}, t:{P:-1},        d:'Mira por la ventana más de lo conveniente.'},
  firme:      {nom:'firme',       st:{cp:+10}, t:{S:+1,L:+1},   d:'Dice que sí o que no, y casi siempre acierta.'},
  mandibula:  {nom:'mandíbula de la Casa', st:{ca:-8,sa:-4}, t:{P:-1}, mal:1, d:'Un rasgo de familia que se afila con cada boda entre parientes. Los retratistas lo disimulan; los caricaturistas, no.'}
};
D.RASGOS_BUENOS = ['devoto','soldado','ilustrado','encantador','mecenas','austero','reformista','campechano','firme'];
D.RASGOS_MALOS  = ['libertino','timido','avaro','derrochador','testarudo','enfermizo','jugador','intrigante','melancolico','cazador'];

D.EDUCACION = {
  militar: {nom:'Academia militar',      d:'Disciplina, uniformes y mapas.',            r:{soldado:.7, firme:.2}},
  letrado: {nom:'Universidad y letras',  d:'Tutores, bibliotecas y malas costumbres liberales.', r:{ilustrado:.6, reformista:.25}},
  piadoso: {nom:'Colegio religioso',     d:'Misa diaria y latín.',                       r:{devoto:.7}},
  mundano: {nom:'Viajes y mundo',        d:'Cortes extranjeras, idiomas y tentaciones.', r:{encantador:.45, libertino:.22, mecenas:.15}},
  moderna: {nom:'Servicio y universidad',d:'Cuartel, aulas y vida normal (en lo posible).', r:{campechano:.35, austero:.25, reformista:.2, firme:.2}, desde:1900}
};

D.LEMAS = ['Fiel hasta el fin','Por Dios y por la Casa','Resisto','Durar es vencer','Lo heredado se defiende','Firmes en la tormenta','Servir y durar','Con la ley y con el pueblo','Antes la Casa que la vida','Más que sangre','Siempre en pie','Nada sin la Corona','Quien resiste, reina','Paciencia y linaje','A cada siglo su rostro'];

/* apodos para monarcas, según el balance de su reinado (se eligen al terminar) */
D.APODOS = {
  largo:['el Longevo','el Paciente','el Eterno'], reformas:['el Reformador','el Prudente','el Constitucional'],
  guerra:['el Soldado','el Guerrero','el Intrépido'], deuda:['el Derrochador','el Pródigo','el Endeudado'],
  amado:['el Amado','el Querido','el Campechano'], odiado:['el Odiado','el Sombrío','el Rígido'],
  corto:['el Breve','el Fugaz','el Olvidado'], escandalo:['el Libertino','el Inconveniente','el Murmurado'],
  exilio:['el Último','el Caído','el Desterrado'], neutro:['el Discreto','el Callado','el Sereno','el Cauto']
};
})();
