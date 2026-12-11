/* CASA REAL, S. A. — audiencias con el Parlamento: disolver las cámaras y abrir la legislatura */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const acc=D.acc;

acc({ id:'disolver', cat:'gob', ic:'urna', rg:[1,2], aud:1, cd:4,
  nom:'Disolver {camara} y convocar elecciones',
  d:E=>'Cortar de raíz una legislatura que no funciona (o aprovechar un buen momento del gobierno). Las urnas se abren dentro de un año'+(E.anio<=1930?', y con ellas el viejo problema de quién «prepara» el resultado.':'.'),
  cond:E=>{
    if(!E.parl) return false;
    if(E.parl.prox-E.anio<2) return 'Las elecciones ya están convocadas.';
    if(E.anio-E.parl.ultima<2) return 'Las cámaras acaban de elegirse.';
    return true;
  },
  e:{L:-1,pr:+2}, x:'Los decretos de disolución se firman en una tarde. Los diputados recogen sus cosas y los periódicos, sus rotativas.',
  fx:E=>{ S.Parl.disolver(E); }, cr:'La Corona disuelve las cámaras y convoca elecciones.' });

acc({ id:'abrir_cortes', cat:'gob', ic:'micro', rg:[1,4], aud:1, cd:1,
  nom:'Abrir la legislatura con el discurso de la Corona',
  d:'La Corona lee en {camara} el discurso que ha escrito el gobierno. Pero tú puedes pedir el tono… y cada partido escucha buscando su frase.',
  cond:E=>{
    if(!E.parl) return false;
    if(E.parl.apertura!=null && E.parl.apertura===E.parl.ultima) return 'Ya has abierto esta legislatura.';
    if(E.anio-E.parl.ultima>3) return 'La legislatura está muy avanzada.';
    return true;
  },
  opciones:E=>D.PARL.DISCURSOS.map(d=>({
    k:d.k, t:d.t, e:d.e, x:d.x,
    fx:E=>{
      const P=E.parl; P.apertura=P.ultima;
      const pm=P.pm; if(!pm) return '';
      const afin=d.afin.indexOf(pm.k)>=0;
      const cg=S.Parl.cargo(E,pm);
      pm.conf=U.clamp(pm.conf+(afin?+3:-2),0,100);
      return afin ? ' '+U.cap(cg.t)+' asiente: el discurso es, en lo esencial, el suyo.' : ' '+U.cap(cg.t)+' tuerce el gesto: no era el guion pactado.';
    }
  })), m:0 });
})();
