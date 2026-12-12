/* Temporada por área e distância do mar (12/12/2026, pedido do Santiago).
   Simulação ilustrativa, sem promessa de retorno. Tudo o que é premissa aparece na tela.
   Referência de preço: Airbnb, Porto Belo/Perequê, 3 quartos, 10 a 17/01/2027, R$ 893 a R$ 1.353 por noite com taxas;
   Réveillon (28/12 a 02/01) R$ 1.711 a R$ 3.145. Levantamento de 09/12/2026.
   Médias do ano: AirROI (dados/referencias.js, temporadaCidades). Administração e despesas: SITE_CONFIG.referenciaMercado. */
(function(){
  const ES=new URLSearchParams(location.search).get('lang')==='es', L=(pt,es)=>ES?es:pt;
  const R$=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
  const P=(v,d=1)=>(v*100).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';
  const REF={min:893,max:1353,revMin:1711,revMax:3145,data:'09/12/2026',area3q:110};
  // posição de cada faixa dentro do intervalo de janeiro (mais perto do mar, mais perto do topo) e m² sugerido
  const FAIXAS=[
    // 12/12/2026: até 100 m usa o m² de uma tabela real (empreendimento a 100 m do mar no Perequê, dez/2026), só agregado:
    // tabela de empreendimento por unidade só entra no site cifrada (regra combinada com o Santiago)
    {id:'a100',pt:'Até 100 m',es:'Hasta 100 m',pos:1,real:{min:14159,max:22047,med:17100,data:'dez/2026',dataEs:'dic/2026'}},
    {id:'a300',pt:'100 a 300 m',es:'100 a 300 m',pos:2/3,fm2:1.2},
    {id:'a500',pt:'300 a 500 m',es:'300 a 500 m',pos:1/3,fm2:1.05},
    {id:'m500',pt:'Mais de 500 m',es:'Más de 500 m',pos:0,fm2:0.95},
  ];
  function dados(){
    const T=(window.REFS_DADOS||{}).temporadaCidades, pb=T&&T.cidades&&T.cidades['Porto Belo'];
    const RM=(typeof SITE_CONFIG!=='undefined'?SITE_CONFIG:(window.SITE_CONFIG||{})).referenciaMercado||{};
    const m2=((window.REFS_DADOS||{}).m2PortoBelo||{}).v||14712;
    if(!pb) return null;
    if(!pb.quartos||!pb.quartos['3']) return null;
    const q3=pb.quartos['3'].diaria;                            // média do ano, 3 quartos
    const altaMed=q3*pb.alta.diaria/pb.diaria, baixaMed=q3*pb.baixa.diaria/pb.diaria;
    const meio=(REF.min+REF.max)/2;
    return {q3,altaMed,baixaMed,rAlta:altaMed/meio,rBaixa:baixaMed/meio,oA:pb.alta.ocup/100,oB:pb.baixa.ocup/100,
      meses:RM.mesesAlta||4,adm:(RM.admTemporada||20)/100,desp:(RM.despesasAnoPctValor||0.53)/100,ir:(RM.irAluguel||0)/100,m2,
      fonte:T.fonte?T.fonte[ES?'es':'pt']:'AirROI'};
  }
  const valoriz=()=>{ try{ return FILTROS[autoFiltro].taxa(); }catch(e){ return null; } };
  const fonteValoriz=()=>{ try{ return FILTROS[autoFiltro].fonte(); }catch(e){ return ''; } };
  let area=REF.area3q; const m2Faixa={};
  function render(){
    const box=document.getElementById('tempFaixas'), d=dados(); if(!box||!d) return;
    const v=valoriz(), DM=365/12;
    const linhas=FAIXAS.map(f=>{
      const fa=area/REF.area3q, pico=(REF.min+(REF.max-REF.min)*f.pos)*fa;
      const alta=pico*d.rAlta, baixa=pico*d.rBaixa;
      const bruto=alta*DM*d.meses*d.oA+baixa*DM*(12-d.meses)*d.oB, liq=bruto*(1-d.adm);
      const m2=m2Faixa[f.id]||(f.real?f.real.med:Math.round(d.m2*f.fm2/100)*100), valor=m2*area;
      const rendaCom=x=>(bruto*(1-d.adm-d.ir)-x*area*d.desp)/(x*area);   // IR sobre o bruto, como no Simulador e na proposta
      const renda=rendaCom(m2), total=v==null?null:renda+v;
      const nota=f.real?`${L('tabela real','tabla real')} ${L(f.real.data,f.real.dataEs)}: ${R$(f.real.min)} ${L('a','a')} ${R$(f.real.max)}/m², ${L('média','promedio')} ≈ ${R$(f.real.med)}`
        :L('ilustrativo: sem tabela real nesta distância','ilustrativo: sin tabla real a esta distancia');
      const faixaRet=f.real&&v!=null?`<small>${L('conforme andar e final','según piso y final')}: ${P(rendaCom(f.real.max)+v)} ${L('a','a')} ${P(rendaCom(f.real.min)+v)}</small>`:'';
      return `<tr><th scope="row">${L(f.pt,f.es)}</th><td>${R$(pico)}<small>${L('pico de janeiro','pico de enero')}</small></td><td>${R$(baixa)}<small>${L('média abr–nov','promedio abr–nov')}</small></td>
        <td><b class="tf-liq">${R$(bruto*(1-d.adm-d.ir)-valor*d.desp)}</b><small>${L('fica para o dono, por ano','queda para el dueño, por año')}</small>
          <small class="tf-conta">${L('bruto','bruto')} ${R$(bruto)} − ${L('administração','administración')} ${R$(bruto*d.adm)} = ${R$(liq)} − IR ${R$(bruto*d.ir)} − ${L('despesas','gastos')} ${R$(valor*d.desp)}</small></td>
        <td><label class="tf-m2">${L('m²','m²')} <input type="number" inputmode="numeric" min="1000" step="100" data-m2="${f.id}" value="${m2}" aria-label="${L('Valor do m² na faixa','Valor del m² en la franja')} ${L(f.pt,f.es)}"></label><small>${L('imóvel','inmueble')} ${R$(valor)}</small><small class="${f.real?'tf-real':'tf-ilu'}">${nota}</small></td>
        <td><b>${total==null?'—':P(total)}</b><small>${L('renda líquida','renta neta')} ${P(renda)} (${R$(bruto*(1-d.adm-d.ir)-valor*d.desp)} ÷ ${R$(valor)})${v==null?'':` + ${L('valorização','valorización')} ${P(v)}`}</small>${faixaRet}</td></tr>`;
    }).join('');
    box.innerHTML=`<div class="panel-h"><h2>${L('Temporada por área e distância do mar','Temporada por superficie y distancia al mar')}</h2>
      <span class="tf-selo">${L('simulação ilustrativa','simulación ilustrativa')}</span></div>
      <p class="note">${L('Quanto mais perto do mar, maior a diária. Escolha a área do imóvel; cada faixa mostra a diária da alta e da baixa temporada, o aluguel anual estimado e o retorno total. Não é promessa de retorno.','Cuanto más cerca del mar, más alta la diaria. Elija la superficie del inmueble; cada franja muestra la diaria de temporada alta y baja, el alquiler anual estimado y el retorno total. No es promesa de retorno.')}</p>
      <label class="tf-area">${L('Área do imóvel','Superficie del inmueble')} <input type="number" id="tfArea" inputmode="numeric" min="30" max="600" step="5" value="${area}"> m²</label>
      <div class="tblwrap"><table class="tf-tbl"><thead><tr><th>${L('Distância do mar','Distancia al mar')}</th><th>${L('Diária alta','Diaria alta')}</th><th>${L('Diária baixa','Diaria baja')}</th><th>${L('Aluguel anual líquido estimado','Alquiler anual neto estimado')}</th><th>${L('Valor do imóvel','Valor del inmueble')}</th><th>${L('Retorno total ao ano','Retorno total anual')}</th></tr></thead><tbody>${linhas}</tbody></table></div>
      <details class="info"><summary>ⓘ ${L('Fonte e premissas','Fuente y premisas')}</summary><p class="note">${L(
        `Diária de pico: anúncios do Airbnb em Porto Belo/Perequê, 3 quartos, 10 a 17/01/2027, de ${R$(REF.min)} a ${R$(REF.max)} por noite com taxas (levantamento de ${REF.data}). A faixa mais perto do mar fica no topo do intervalo e a mais longe, na base; as do meio, entre as duas. Réveillon (28/12 a 02/01): ${R$(REF.revMin)} a ${R$(REF.revMax)} por noite, fora da conta por ser uma semana só. `+
        `Área: a referência é de 3 quartos, tomada como ${REF.area3q} m²; a diária e o valor do imóvel mudam na proporção da área, por isso o retorno em % não muda com a área (estimativa simples). `+
        `Médias do ano (${d.fonte}): 3 quartos a ${R$(d.q3)} por noite; na alta (dez–mar) ${R$(d.altaMed)} com ${P(d.oA,0)} de ocupação e na baixa ${R$(d.baixaMed)} com ${P(d.oB,0)}. Por isso a conta anual usa ${P(d.rAlta,0)} da diária de pico na alta e ${P(d.rBaixa,0)} na baixa, com essas ocupações. `+
        `Aluguel anual já sem a administração de ${P(d.adm,0)}. Retorno total = aluguel líquido menos o IR (${P(d.ir,0)} do aluguel bruto, como no Simulador) e as despesas (${P(d.desp,2)} do valor por ano: IPTU, manutenção, seguro), dividido pelo valor do imóvel, mais a valorização do cenário de mercado (${fonteValoriz()}). `+
        `Valor do m²: na faixa de até 100 m, tabela real de dezembro de 2026 de um empreendimento a 100 m do mar no Perequê (Porto Belo), unidades de 3 suítes com cerca de 131 m²: de ${R$(14159)} a ${R$(22047)} por m² conforme o andar e o final, média dos disponíveis ≈ ${R$(17100)}. Nas outras faixas o m² é ilustrativo (média de Porto Belo, ${R$(d.m2)}/m², DWV, com ajuste pela distância) até chegarem tabelas reais nessas distâncias. Troque pelo valor do imóvel que você está avaliando.`,
        `Diaria de pico: anuncios de Airbnb en Porto Belo/Perequê, 3 dormitorios, 10 al 17/01/2027, de ${R$(REF.min)} a ${R$(REF.max)} por noche con tasas (relevamiento del ${REF.data}). La franja más cercana al mar queda en el tope del intervalo y la más lejana, en la base; las del medio, entre las dos. Réveillon (28/12 al 02/01): ${R$(REF.revMin)} a ${R$(REF.revMax)} por noche, fuera de la cuenta por ser una sola semana. `+
        `Superficie: la referencia es de 3 dormitorios, tomada como ${REF.area3q} m²; la diaria y el valor del inmueble cambian en proporción a la superficie, por eso el retorno en % no cambia con la superficie (estimación simple). `+
        `Promedios del año (${d.fonte}): 3 dormitorios a ${R$(d.q3)} por noche; en alta (dic–mar) ${R$(d.altaMed)} con ${P(d.oA,0)} de ocupación y en baja ${R$(d.baixaMed)} con ${P(d.oB,0)}. Por eso la cuenta anual usa ${P(d.rAlta,0)} de la diaria de pico en alta y ${P(d.rBaixa,0)} en baja, con esas ocupaciones. `+
        `Alquiler anual ya sin la administración de ${P(d.adm,0)}. Retorno total = alquiler neto menos el IR (${P(d.ir,0)} del alquiler bruto, como en el Simulador) y los gastos (${P(d.desp,2)} del valor por año: IPTU, mantenimiento, seguro), dividido por el valor del inmueble, más la valorización del escenario de mercado (${fonteValoriz()}). `+
        `Valor del m²: en la franja de hasta 100 m, lista real de diciembre de 2026 de un emprendimiento a 100 m del mar en Perequê (Porto Belo), unidades de 3 suites con cerca de 131 m²: de ${R$(14159)} a ${R$(22047)} por m² según el piso y el final, promedio de los disponibles ≈ ${R$(17100)}. En las otras franjas el m² es ilustrativo (promedio de Porto Belo, ${R$(d.m2)}/m², DWV, con ajuste por la distancia) hasta que lleguen listas reales a esas distancias. Cámbielo por el valor del inmueble que está evaluando.`)}</p></details>`;
  }
  function montar(){
    const sim=document.getElementById('p-sim'); if(!sim||document.getElementById('tempFaixas')) return;
    const box=document.createElement('div'); box.className='panel tf'; box.id='tempFaixas'; sim.append(box);
    box.addEventListener('change',e=>{
      if(e.target.id==='tfArea'){ const a=+e.target.value; if(a>=30&&a<=600) area=a; render(); }
      const k=e.target.dataset&&e.target.dataset.m2; if(k){ const v=+e.target.value; if(v>=1000) m2Faixa[k]=v; render(); }
    });
    render();
    try{ const o=renders.sim; renders.sim=function(){ const r=o.apply(this,arguments); render(); return r; }; }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(montar,30)); else setTimeout(montar,30);
  window.renderTempFaixas=render;
})();
