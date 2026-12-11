/* CASA REAL, S. A. — las audiencias de la Empresa de la Restauración (sólo en el exilio) */
(function(){
'use strict';
const C=window.CASA, U=C.U, D=C.D, S=C.S;
const acc=D.acc;
const EM=()=>S.Empresa;
const EXI={fase:'exilio', cat:'emp'};
const T=E=>D.EP.tam(E.anio);
const pct=p=>Math.round(p*100)+' %';

/* capitalizar una división: tres tamaños de inversión */
function opsInv(k){
  return E=>{
    const m=EM().asegurar(E), t0=T(E);
    return EM().TAMS.map(z=>({
      k:z.k, costo:{cx:z.t},
      t:z.nom+': de '+Math.round(m[k])+' a ≈'+EM().proyeccion(E,k,z.t)+'.',
      dis:E.casa.caja<z.t*t0-1e-9?'La caja de la Casa no alcanza.':null,
      fx:E=>{
        const r=EM().invertir(E,k,z.t), nom=EM().nom(k,E.anio);
        return { x:EM().textoInv(E,k)+' '+U.cap(nom)+': '+r.de+' → '+r.a+'.', delta:[{k:'emp',t:nom,txt:r.de+' → '+r.a,bien:true}] };
      }
    }));
  };
}

acc({ id:'emp_legion', ...EXI, ic:'espada', aud:1,
  nom:E=>'Capitalizar: '+EM().nom('ej',E.anio).toLowerCase(),
  d:E=>EM().desc('ej',E.anio)+' Fuerza actual: '+Math.round(EM().asegurar(E).ej)+' de 100; decae un 7 % cada año si nadie la paga. Hace falta para el golpe (más fuerza, más éxito) y es imprescindible para una expedición armada.',
  opciones:opsInv('ej') });

acc({ id:'emp_conjura', ...EXI, ic:'llave', aud:1,
  nom:E=>'Capitalizar: '+EM().nom('co',E.anio).toLowerCase(),
  d:E=>EM().desc('co',E.anio)+' Fuerza actual: '+Math.round(EM().asegurar(E).co)+' de 100; se desgasta un 12 % al año y, cuanto más grande, más fácil es que la policía la descubra. Es el motor del golpe.',
  opciones:opsInv('co') });

acc({ id:'emp_partido', ...EXI, ic:'pluma', aud:1,
  nom:E=>'Capitalizar: '+EM().nom('pa',E.anio).toLowerCase(),
  d:E=>EM().desc('pa',E.anio)+' Fuerza actual: '+Math.round(EM().asegurar(E).pa)+' de 100; decae un 5 % al año. Mientras vive, sube el apoyo y la memoria de la Casa, y es la base de un referéndum.',
  opciones:opsInv('pa') });

/* los títulos de la Empresa: dinero hoy, deuda de honor mañana */
acc({ id:'emp_emision', ...EXI, ic:'moneda', aud:1,
  nom:'Emitir títulos de la Empresa',
  d:E=>{
    const m=EM().asegurar(E);
    return 'Colocar entre los leales acciones de la Empresa de la Restauración: cobras hoy y devuelves el día de la vuelta, con intereses. Si la Casa regresa, los accionistas cobran; si no, sólo les queda el papel. Obligaciones actuales: '+U.M(m.acc*T(E))+(m.acc>0?' (tope '+U.M(EM().TOPE_ACC*T(E))+').':'.');
  },
  cond:E=>EM().razonEmision(E,EM().EMISION[0]),
  opciones:E=>EM().EMISION.map(o=>({
    k:o.k, t:o.nom+': entran '+U.M(o.cash*T(E))+'; se deberán '+U.M(o.due*T(E))+' al volver.',
    dis:EM().razonEmision(E,o),
    fx:E=>{
      const r=EM().emitir(E,o);
      return 'Los títulos se imprimen con el escudo de la Casa, una viñeta alegórica y una cláusula que nadie lee. Banqueros, aristócratas y viudas devotas se los reparten: entran '+U.M(r.cash)+' en la caja. A cambio, la Casa se compromete a pagar '+U.M(r.due)+' el día de la vuelta.';
    }
  })) });

/* las tres operaciones */
acc({ id:'ex_golpe', ...EXI, ic:'canon', aud:1, cd:3,
  costo:()=>({cx:EM().COSTE_GOLPE}),
  nom:E=>'Dar la orden: '+EM().nomGolpe(E.anio),
  d:E=>{
    const r=EM().razonGolpe(E);
    if(r) return 'Los oficiales esperan la orden del pretendiente. '+r;
    const p=EM().pGolpe(E), m=EM().asegurar(E);
    return 'Con la conjura en '+Math.round(m.co)+', la Legión en '+Math.round(m.ej)+' y la república en '+(E.ex.rep>58?'pie':E.ex.rep>40?'apuros':'horas bajas')+', el éxito es '+EM().catP(p).toLowerCase()+' ('+pct(p)+'). Si triunfa, la Casa vuelve sin condiciones, pero con los militares al lado. Si fracasa, la red se desmorona, la Legión sufre y la república sale reforzada.';
  },
  cond:E=>EM().razonGolpe(E),
  fx:E=>EM().golpe(E) });

acc({ id:'ex_referendum', ...EXI, ic:'urna', aud:1, cd:4,
  nom:'Forzar un referéndum restaurador',
  d:E=>{
    const r=EM().razonRef(E);
    if(r) return 'Una campaña de firmas y mítines para obligar a la república a preguntarle al país. '+r;
    return 'Una campaña de firmas y mítines para obligar a la república a preguntarle al país. Primero hay que lograr que se convoque (≈'+pct(EM().pConvoca(E))+') y luego ganar: con el apoyo y el partido de hoy, el voto previsto ronda el '+Math.round(EM().votoBase(E,.02)*100)+' %. Si gana el «sí», la Casa vuelve con una constitución; si pierde, el partido se desangra y el asunto queda cerrado diez años.';
  },
  cond:E=>EM().razonRef(E),
  opciones:E=>Object.keys(EM().CAMPS).map(k=>{
    const b=EM().CAMPS[k];
    return { k, costo:{cx:b.t}, t:b.nom+': probabilidad de recuperar la corona ≈'+pct(EM().pReferendum(E,b.b))+'.',
      dis:E.casa.caja<b.t*T(E)-1e-9?'La caja de la Casa no alcanza.':null,
      fx:E=>EM().referendum(E,k) };
  }) });

acc({ id:'ex_expedicion', ...EXI, ic:'barco', aud:1, cd:10, a:[1815,1950],
  costo:()=>({cx:EM().COSTE_EXP}),
  nom:E=>'Desembarcar con '+EM().nom('ej',E.anio).toLowerCase(),
  d:E=>{
    const r=EM().razonExp(E);
    if(r) return 'Una campaña armada por la corona. '+r;
    const rt=EM().ritmo(E);
    return 'Una campaña de varios años: cada año se decide entre reforzar el frente, resistir, negociar un armisticio o retirarse, y la tropa cuesta '+U.M(EM().GASTO_CAMP*T(E))+' anuales. Con las fuerzas de hoy el pronóstico es '+EM().catRitmo(rt)+'. Gana quien llega a la capital; pierde quien se queda sin soldados, sin dinero o sin paciencia.';
  },
  cond:E=>EM().razonExp(E),
  fx:E=>EM().expedicion(E) });
})();
