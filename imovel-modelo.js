/* "O imóvel" na simulação (13/12/2026, pedido do Santiago): tipo, dormitórios, suítes, área e distância do mar
   mudam o valor do imóvel, as diárias e o aluguel do "Seu cenário" (aba Simulações › Ajustar os números).
   SIMULAÇÃO ILUSTRATIVA, sem promessa de retorno. Toda premissa aparece na tela.

   O que tem fonte:
   - diária de pico (janeiro, 3 quartos, Porto Belo/Perequê): anúncios do Airbnb, R$ 893 a R$ 1.353 por noite (09/12/2026);
   - quanto a diária cai de 3 para 2 e para 1 quarto, e a relação alta/baixa e as ocupações: AirROI (dados/referencias.js);
   - m² até 100 m do mar: tabela real dez/2026 (empreendimento a 100 m no Perequê), só a média agregada (≈ R$ 17.100).
   O que é ilustrativo (sem fonte, marcado na tela, trocar quando houver dado):
   - m² e diária nas outras distâncias; desconto por dormitório sem suíte; estúdio; efeito da área além do nº de quartos.
   Usado por app.js (campos do Seu cenário) e por temporada-faixas.js (tabela por distância). Carregar ANTES do app.js. */
(function(){
  const REF={min:893,max:1353,revMin:1711,revMax:3145,data:'09/12/2026',real:{min:14159,max:22047,med:17100,data:'dez/2026',dataEs:'dic/2026'}};
  const DM=365/12;                                   // dias por mês (365 ÷ 12 = 30,42): o mesmo na tabela e no simulador
  const TIPICA={0:30,1:50,2:75,3:110};               // área típica por nº de dormitórios (3 dormitórios = 110 m², a referência)
  const DESC_SEM_SUITE=0.06;                         // ilustrativo: cada dormitório sem suíte tira 6% da diária e do valor
  const F_ESTUDIO=0.85;                              // ilustrativo: estúdio = 85% da diária de 1 quarto
  // faixas de referência (a conta usa a distância exata, com interpolação entre os pontos)
  const FAIXAS=[
    {id:'a100',pt:'Até 100 m',es:'Hasta 100 m',d:100,ate:100,real:true},
    {id:'a300',pt:'100 a 300 m',es:'100 a 300 m',d:200,ate:300},
    {id:'a500',pt:'300 a 500 m',es:'300 a 500 m',d:400,ate:500},
    {id:'a800',pt:'500 a 800 m',es:'500 a 800 m',d:650,ate:800},
    {id:'a1k',pt:'800 m a 1 km',es:'800 m a 1 km',d:900,ate:1000},
    {id:'m1k',pt:'Mais de 1 km',es:'Más de 1 km',d:1200,ate:Infinity},
  ];
  // posição da diária de pico no intervalo do Airbnb (1 = topo, 0 = base) e m² (× média de Porto Belo): caem com a distância
  const POS=[[100,1],[200,2/3],[400,1/3],[650,0.15],[900,0.05],[1200,0]];
  const M2F=[[200,1.10],[400,1.04],[650,1.00],[900,0.96],[1200,0.92],[2000,0.88]];
  function interp(pts,x){
    if(x<=pts[0][0]) return pts[0][1];
    for(let i=1;i<pts.length;i++){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i]; if(x<=x1) return y0+(y1-y0)*(x-x0)/(x1-x0); }
    return pts[pts.length-1][1];
  }
  function dados(){
    const T=(window.REFS_DADOS||{}).temporadaCidades, pb=T&&T.cidades&&T.cidades['Porto Belo'];
    const RM=(typeof SITE_CONFIG!=='undefined'?SITE_CONFIG:(window.SITE_CONFIG||{})).referenciaMercado||{};
    if(!pb||!pb.quartos||!pb.quartos['3']) return null;
    const q=pb.quartos, q3=q['3'].diaria, meio=(REF.min+REF.max)/2;
    const altaMed=q3*pb.alta.diaria/pb.diaria, baixaMed=q3*pb.baixa.diaria/pb.diaria;
    return {q,q3,altaMed,baixaMed,rAlta:altaMed/meio,rBaixa:baixaMed/meio,oA:pb.alta.ocup/100,oB:pb.baixa.ocup/100,
      meses:RM.mesesAlta||4,adm:(RM.admTemporada||20)/100,ir:(RM.irAluguel||0)/100,desp:(RM.despesasAnoPctValor||0.53)/100,
      aluguelPct:(RM.aluguelMensalPctValor||0.45)/100,m2PB:((window.REFS_DADOS||{}).m2PortoBelo||{}).v||14712,fonte:T.fonte};
  }
  // dormitórios e suítes coerentes com o tipo
  function normalizar(c){
    const tipo=['estudio','flat','semsuite','suites'].includes(c.tipo)?c.tipo:'suites';
    let d=Math.round(+c.dorm||0), s=Math.round(+c.suites||0);
    if(tipo==='estudio'){ d=0; s=0; }
    else { d=Math.min(3,Math.max(1,d)); s=Math.min(d,Math.max(0,s)); if(tipo==='semsuite') s=0; if(tipo==='suites') s=Math.max(1,s); }
    return {tipo,dorm:d,suites:s,area:+c.area,dist:+c.dist};
  }
  function validar(c){
    const e=[];
    if(!(c.area>=20)) e.push('area');
    if(!(c.dist>=0)) e.push('dist');
    return e;
  }
  const m2Dist=(dist,d)=>dist<=100?REF.real.med:Math.round(interp([[100,REF.real.med],...M2F.map(([x,f])=>[x,d.m2PB*f])],dist)/100)*100;
  const faixaDe=dist=>FAIXAS.find(f=>dist<=f.ate)||FAIXAS[FAIXAS.length-1];
  /* a conta: cada parcela arredondada ao real ANTES de somar, para a conta impressa fechar ao real */
  function calc(c0,o={}){
    const d=o.dados||dados(); if(!d) return null;
    const c=normalizar(c0), adm=o.adm!=null?o.adm:d.adm, ir=o.ir!=null?o.ir:d.ir;
    const fQ=c.dorm===0?d.q['1'].diaria/d.q3*F_ESTUDIO:d.q[String(c.dorm)].diaria/d.q3;
    const fS=c.dorm===0?1:1-DESC_SEM_SUITE*(c.dorm-c.suites);
    const fA=Math.sqrt(c.area/TIPICA[c.dorm]);
    const pos=interp(POS,c.dist), pico=(REF.min+(REF.max-REF.min)*pos)*fQ*fS*fA;
    const dA=Math.round(pico*d.rAlta*100)/100, dB=Math.round(pico*d.rBaixa*100)/100;
    const m2=o.m2||m2Dist(c.dist,d), valor=Math.round(m2*c.area*fS/1000)*1000;
    const diasA=DM*d.meses, diasB=DM*(12-d.meses);
    const bruto=Math.round(dA*d.oA*diasA+dB*d.oB*diasB);
    const vAdm=Math.round(bruto*adm), vIr=Math.round(bruto*ir), vDesp=Math.round(valor*d.desp), liq=bruto-vAdm-vIr-vDesp;
    return {c,d,fQ,fS,fA,pos,pico,dA,dB,m2,valor,meses:d.meses,diasA,diasB,noitesA:diasA*d.oA,noitesB:diasB*d.oB,
      bruto,adm:vAdm,ir:vIr,desp:vDesp,liq,renda:liq/valor,despMes:Math.round(valor*d.desp/12*100)/100,
      aluguelMes:Math.round(valor*d.aluguelPct/10)*10,real:c.dist<=100,faixa:faixaDe(c.dist)};
  }
  window.IMOVEL={REF,DM,TIPICA,DESC_SEM_SUITE,F_ESTUDIO,FAIXAS,POS,M2F,dados,normalizar,validar,calc,m2Dist,faixaDe,interp,
    PADRAO:{tipo:'suites',dorm:3,suites:3,area:110,dist:100}};
})();

/* ---------- bloco "O imóvel" no Seu cenário (usa $, num, setNum, L, brl, pct, premissasSeu, rendaAno1 do app.js) ---------- */
(function(){
  const I=window.IMOVEL;
  const TXT={
    estudio:['Estúdio','Estudio'],flat:['Flat','Flat'],semsuite:['Apartamento com dormitórios, sem suíte','Departamento con dormitorios, sin suite'],
    suites:['Apartamento com suítes','Departamento con suites']};
  // padrão de cada tipo (13/12/2026): ao trocar o tipo, volta o que estava antes nesse tipo; se nunca foi usado, o padrão dele
  const PRE={estudio:{dorm:0,suites:0,area:30},flat:{dorm:1,suites:1,area:45},semsuite:{dorm:3,suites:0,area:110},suites:{dorm:3,suites:3,area:110}};
  const guardado={}; let tipoAtual=null;
  const n1=(v,d=1)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
  const el=id=>document.getElementById(id);
  function ler(){ return {tipo:el('imTipo').value,dorm:+el('imDorm').value,suites:+el('imSuites').value,area:parseFloat(String(el('imArea').value).replace(',','.')),dist:parseFloat(String(el('imDist').value).replace(',','.'))}; }
  function travar(){   // dormitórios/suítes possíveis para o tipo
    const t=el('imTipo').value, dS=el('imDorm'), sS=el('imSuites');
    [...dS.options].forEach(o=>o.disabled=(t==='estudio')!==(o.value==='0'));
    if(t==='estudio') dS.value='0'; else if(dS.value==='0') dS.value='1';
    const d=+dS.value;
    [...sS.options].forEach(o=>{ const s=+o.value; o.disabled=s>d||(t==='semsuite'&&s>0)||(t==='suites'&&s<1)||(t==='estudio'&&s>0); });
    if(sS.selectedOptions[0]&&sS.selectedOptions[0].disabled){ const ok=[...sS.options].filter(o=>!o.disabled); sS.value=t==='suites'?ok[ok.length-1].value:ok[0].value; }
    dS.disabled=t==='estudio'; sS.disabled=t==='estudio'||t==='semsuite';
  }
  function avisar(erros){
    const a=el('imAviso'); if(!a) return;
    const m=[]; if(erros.includes('area')) m.push(L('Área inválida: use 20 m² ou mais (não há limite máximo).','Superficie inválida: use 20 m² o más (no hay límite máximo).'));
    if(erros.includes('dist')) m.push(L('Distância inválida: use 0 m (frente mar) ou mais.','Distancia inválida: use 0 m (frente al mar) o más.'));
    a.textContent=m.join(' '); a.hidden=!m.length;
    el('imArea').setAttribute('aria-invalid',erros.includes('area')); el('imDist').setAttribute('aria-invalid',erros.includes('dist'));
  }
  // passa as características para os campos do Seu cenário (valor, entrada na mesma proporção, diárias, ocupações, despesas, aluguel)
  function aplicar(){
    travar();
    const c=ler(), erros=I.validar(c); avisar(erros);
    el('imFaixa').textContent=c.dist>=0?L(I.faixaDe(c.dist).pt,I.faixaDe(c.dist).es):'';
    if(erros.length) return false;
    const r=I.calc(c,{adm:num('adm')/100,ir:num('irAluguel')/100}); if(!r) return false;
    const v0=num('valor'), e0=num('entrada'), prop=v0>0?Math.min(1,e0/v0):0.3;
    setNum('valor',r.valor); setNum('entrada',Math.round(r.valor*prop/1000)*1000);
    setNum('diariaAlta',r.dA,2); setNum('diariaBaixa',r.dB,2);
    setNum('ocupAlta',Math.round(r.d.oA*100)); setNum('ocupBaixa',Math.round(r.d.oB*100)); setNum('mesesAlta',r.meses);
    setNum('desp',r.despMes,2); setNum('aluguel',r.aluguelMes);
    return true;
  }
  // resumo "este imóvel na simulação": sai dos campos do Seu cenário (se o visitante digitar uma diária à mão, o resumo segue)
  function resumo(){
    const box=el('imResumo'); if(!box||typeof premissasSeu!=='function') return;
    travar();
    tipoAtual=el('imTipo').value;   // tipo vindo de link (sem evento): fica registrado como o tipo atual
    const p=premissasSeu(), c=I.normalizar(ler()), d=I.dados(); if(!d) return;
    const temp=p.modo==='temporada', anual=p.modo==='anual';
    const bruto=Math.round(temp?rendaAno1(p):anual?p.aluguel*12*(1-p.vac):0);
    const adm=Math.round(bruto*p.adm), ir=Math.round(bruto*p.irAl), desp=Math.round(p.desp*12), liq=bruto-adm-ir-desp;
    const renda=p.valor>0?liq/p.valor:0, R$=brl;
    const desc=c.tipo==='estudio'?L('estúdio','estudio'):`${c.tipo==='flat'?'flat':L('apartamento','departamento')}, ${c.dorm} ${L(c.dorm>1?'dormitórios':'dormitório',c.dorm>1?'dormitorios':'dormitorio')}${c.suites?`, ${c.suites} ${L(c.suites>1?'suítes':'suíte',c.suites>1?'suites':'suite')}`:L(', sem suíte',', sin suite')}`;
    const m2=p.valor>0&&c.area>0?p.valor/c.area:0;
    let vm=null, fm=''; try{ vm=FILTROS[autoFiltro].taxa(); fm=FILTROS[autoFiltro].fonte(); }catch(e){}
    const diasA=I.DM*p.mA, diasB=I.DM*(12-p.mA);
    let h=`<b>${L('Este imóvel na simulação','Este inmueble en la simulación')}</b> <span class="tf-selo">${L('SIMULAÇÃO ILUSTRATIVA','SIMULACIÓN ILUSTRATIVA')}</span><br>`+
      `${desc}, ${n1(c.area,0)} m², ${n1(c.dist,0)} m ${L('do mar','del mar')}: ${L('valor','valor')} <b>${R$(p.valor)}</b>${m2?` (${R$(m2)}/m²)`:''}.<br>`;
    const rc=I.calc(ler(),{adm:p.adm,ir:p.irAl}), doBloco=rc&&Math.abs(rc.dA-p.dA)<0.01&&Math.abs(rc.dB-p.dB)<0.01;
    if(temp) h+=`${L('Diária <b>média</b> na alta (dez–mar)','Diaria <b>promedio</b> en alta (dic–mar)')} <b>${brl2(p.dA)}</b>, ${L('diária média no resto do ano','diaria promedio el resto del año')} <b>${brl2(p.dB)}</b>.`+
      (doBloco?` ${L(`O <b>pico de janeiro</b> deste imóvel é ${R$(rc.pico)} por noite; a média da alta fica em ${n1(p.dA/rc.pico*100,0)}% do pico, porque dezembro, fevereiro e março são mais baratos que janeiro.`,`El <b>pico de enero</b> de este inmueble es ${R$(rc.pico)} por noche; el promedio de alta queda en ${n1(p.dA/rc.pico*100,0)}% del pico, porque diciembre, febrero y marzo son más baratos que enero.`)}`:'')+'<br>'+
      L(`Alta: ${p.mA} meses × ${n1(I.DM,2)} dias = ${n1(diasA)} dias, ocupação ${n1(p.oA*100,0)}% = ${n1(diasA*p.oA)} noites. Resto do ano: ${12-p.mA} meses = ${n1(diasB)} dias, ocupação ${n1(p.oB*100,0)}% = ${n1(diasB*p.oB)} noites.`,
        `Alta: ${p.mA} meses × ${n1(I.DM,2)} días = ${n1(diasA)} días, ocupación ${n1(p.oA*100,0)}% = ${n1(diasA*p.oA)} noches. Resto del año: ${12-p.mA} meses = ${n1(diasB)} días, ocupación ${n1(p.oB*100,0)}% = ${n1(diasB*p.oB)} noches.`)+'<br>';
    if(anual) h+=L(`Aluguel ${R$(p.aluguel)}/mês, vacância ${n1(p.vac*100,0)}%.`,`Alquiler ${R$(p.aluguel)}/mes, vacancia ${n1(p.vac*100,0)}%.`)+'<br>';
    if(temp||anual) h+=`${L('1º ano','1er año')}: ${L('bruto','bruto')} ${R$(bruto)} − ${L('administração','administración')} ${R$(adm)} − IR ${R$(ir)} − ${L('despesas','gastos')} ${R$(desp)} = <b>${R$(liq)}</b> ${L('para o dono','para el dueño')}.<br>`+
      `${L('Renda líquida','Renta neta')} <b>${pct(renda,1)}</b> + ${L('valorização do Seu cenário','valorización de Su escenario')} ${pct(p.valoriz,1)} (${L('campo Valorização ao ano','campo Valorización anual')}) = ${L('retorno total','retorno total')} <b>${pct(renda+p.valoriz,1)}</b> ${L('ao ano','al año')}.`+
      (vm!=null&&Math.abs(vm-p.valoriz)>0.0005?`<br>${L(`Com a valorização do cenário de mercado, ${pct(vm,1)} ao ano (${fm}), o mesmo imóvel dá <b>${pct(renda+vm,1)}</b>: é a valorização usada na tabela "Temporada por distância do mar". A diferença está só na valorização; a renda é a mesma.`,`Con la valorización del escenario de mercado, ${pct(vm,1)} al año (${fm}), el mismo inmueble da <b>${pct(renda+vm,1)}</b>: es la valorización usada en la tabla "Temporada por distancia al mar". La diferencia está solo en la valorización; la renta es la misma.`)}`:'')+
      ` ${L('Não é promessa de retorno.','No es promesa de retorno.')}`;
    else h+=L(`Perfil "Apenas valorização": sem aluguel; retorno = valorização de ${pct(p.valoriz,1)} ao ano. Não é promessa de retorno.`,`Perfil "Solo valorización": sin alquiler; retorno = valorización de ${pct(p.valoriz,1)} al año. No es promesa de retorno.`);
    box.innerHTML=h;
  }
  function montar(){
    const form=el('form'); if(!form||el('fsImovel')) return;
    const opt=(v,t,sel)=>`<option value="${v}"${sel?' selected':''}>${t}</option>`, P=I.PADRAO;
    const fs=document.createElement('fieldset'); fs.id='fsImovel'; fs.className='imovel';
    fs.innerHTML=`<legend>${L('O imóvel','El inmueble')}</legend>
      <p class="note">${L('Diga como é o apartamento: valor do imóvel, diárias e aluguel são recalculados na hora, na locação anual e na temporada. Depois você ainda pode ajustar qualquer campo à mão.','Indique cómo es el departamento: valor del inmueble, diarias y alquiler se recalculan al instante, en alquiler anual y en temporada. Después puede ajustar cualquier campo a mano.')}</p>
      <div class="f"><label for="imTipo">${L('Tipo de imóvel','Tipo de inmueble')}</label><div class="in"><select id="imTipo">${Object.keys(TXT).map(k=>opt(k,L(TXT[k][0],TXT[k][1]),k===P.tipo)).join('')}</select></div></div>
      <div class="f"><label for="imDorm">${L('Dormitórios','Dormitorios')}</label><div class="in"><select id="imDorm">${opt(0,L('— (estúdio)','— (estudio)'))}${opt(1,'1')}${opt(2,'2')}${opt(3,L('3 ou mais','3 o más'),true)}</select></div></div>
      <div class="f"><label for="imSuites">${L('Suítes<small>Dormitório com banheiro; não é obrigatória</small>','Suites<small>Dormitorio con baño; no es obligatoria</small>')}</label><div class="in"><select id="imSuites">${opt(0,L('Nenhuma','Ninguna'))}${opt(1,'1')}${opt(2,'2')}${opt(3,L('3 ou mais','3 o más'),true)}</select></div></div>
      <div class="f"><label for="imArea">${L('Área do imóvel<small>Sem limite máximo; mínimo 20 m²</small>','Superficie<small>Sin límite máximo; mínimo 20 m²</small>')}</label><div class="in"><input id="imArea" type="number" min="20" step="1" inputmode="numeric" value="${P.area}"><span>m²</span></div></div>
      <div class="f"><label for="imDist">${L('Distância do mar<small>Em metros, sem limite; 0 = frente mar</small>','Distancia al mar<small>En metros, sin límite; 0 = frente al mar</small>')} <small id="imFaixa"></small></label><div class="in"><input id="imDist" type="number" min="0" step="10" inputmode="numeric" value="${P.dist}"><span>m</span></div></div>
      <p class="note im-aviso" id="imAviso" role="alert" hidden></p>
      <p class="note">${L('Frente mar e vista mar: próximo passo, ainda sem dado para separar o valor.','Frente al mar y vista al mar: próximo paso, aún sin datos para separar el valor.')}</p>
      <p class="note im-resumo" id="imResumo" aria-live="polite"></p>`;
    form.querySelector('fieldset').before(fs);
    // roda antes do "input" do formulário (que redesenha a simulação): os campos já chegam recalculados
    const mudou=()=>{ aplicar(); };
    fs.addEventListener('input',mudou); fs.addEventListener('change',mudou);
    tipoAtual=el('imTipo').value;
    el('imTipo').addEventListener('input',()=>{
      if(tipoAtual) guardado[tipoAtual]={dorm:el('imDorm').value,suites:el('imSuites').value,area:el('imArea').value};
      tipoAtual=el('imTipo').value;
      const v=guardado[tipoAtual]||PRE[tipoAtual]||{};
      if(v.dorm!=null) el('imDorm').value=v.dorm; if(v.suites!=null) el('imSuites').value=v.suites; if(v.area!=null) el('imArea').value=v.area; });   // no próprio select: roda antes do aplicar() do fieldset
  }
  // chamado pelo app.js antes de guardar os valores padrão dos campos (o padrão do Seu cenário passa a ser o imóvel padrão)
  I.iniciar=()=>{ montar(); aplicar(); };
  I.aplicar=aplicar; I.resumo=resumo; I.travar=travar;
  // para o cenário de mercado (app.js autoP): a conta do imóvel descrito no bloco; null se o bloco não existe ou está inválido
  I.doBloco=()=>{ if(!el('imTipo')) return null; const c=ler(); return I.validar(c).length?null:I.calc(c); };
})();
