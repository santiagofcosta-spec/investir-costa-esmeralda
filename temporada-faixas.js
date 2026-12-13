/* Temporada por distância do mar (12/12/2026; 13/12/2026 passa a usar o imóvel do bloco "O imóvel" e a conta de imovel-modelo.js).
   Simulação ilustrativa, sem promessa de retorno. Tudo o que é premissa aparece na tela.
   Referência de preço: Airbnb, Porto Belo/Perequê, 3 quartos, 10 a 17/01/2027, R$ 893 a R$ 1.353 por noite com taxas;
   Réveillon (28/12 a 02/01) R$ 1.711 a R$ 3.145. Levantamento de 09/12/2026.
   Médias do ano: AirROI (dados/referencias.js, temporadaCidades). Administração, IR e despesas: SITE_CONFIG.referenciaMercado. */
(function(){
  const ES=new URLSearchParams(location.search).get('lang')==='es', L=(pt,es)=>ES?es:pt;
  const R$=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
  const P=(v,d=1)=>(v*100).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';
  const N=(v,d=1)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
  const I=window.IMOVEL;
  const valoriz=()=>{ try{ return FILTROS[autoFiltro].taxa(); }catch(e){ return null; } };
  const fonteValoriz=()=>{ try{ return FILTROS[autoFiltro].fonte(); }catch(e){ return ''; } };
  const m2Faixa={};
  // o imóvel do bloco "O imóvel" (Ajustar os números); sem o bloco, o padrão (apto 3 suítes, 110 m²)
  function imovel(){
    const g=id=>document.getElementById(id);
    if(!g('imTipo')) return I.normalizar(I.PADRAO);
    const area=parseFloat(String(g('imArea').value).replace(',','.')), dist=parseFloat(String(g('imDist').value).replace(',','.'));
    const c=I.normalizar({tipo:g('imTipo').value,dorm:g('imDorm').value,suites:g('imSuites').value,area,dist});
    if(!(c.area>=20)) c.area=I.PADRAO.area;
    if(!(c.dist>=0)) c.dist=I.PADRAO.dist;
    return c;
  }
  function descImovel(c){
    if(c.tipo==='estudio') return L(`estúdio de ${N(c.area,0)} m²`,`estudio de ${N(c.area,0)} m²`);
    const t={flat:L('flat','flat'),semsuite:L('apartamento','departamento'),suites:L('apartamento','departamento')}[c.tipo];
    return `${t}, ${c.dorm} ${L(c.dorm>1?'dormitórios':'dormitório',c.dorm>1?'dormitorios':'dormitorio')}, ${c.suites?`${c.suites} ${L(c.suites>1?'suítes':'suíte',c.suites>1?'suites':'suite')}`:L('sem suíte','sin suite')}, ${N(c.area,0)} m²`;
  }
  // 13/12/2026 (conferência do Muse): o resumo do bloco usa a valorização do Seu cenário; aqui é a de mercado. Dizer as duas.
  function notaSeu(c,d,v){
    let vs=null; try{ vs=num('valoriz')/100; }catch(e){}
    if(vs==null||v==null||Math.abs(vs-v)<0.0005) return '';
    const r=I.calc(c,{dados:d});
    return `<p class="note">${L(`A coluna de retorno usa a valorização do cenário de mercado (${P(v)} ao ano). No Seu cenário a valorização está em ${P(vs)} ao ano: com ela, o seu imóvel (${L(r.faixa.pt,r.faixa.es)}) dá ${P(r.renda+vs)} ao ano, o número do resumo em "O imóvel". A renda líquida é a mesma (${P(r.renda)}); muda só a valorização.`,
      `La columna de retorno usa la valorización del escenario de mercado (${P(v)} al año). En Su escenario la valorización está en ${P(vs)} al año: con ella, su inmueble (${r.faixa.es}) da ${P(r.renda+vs)} al año, el número del resumen en "El inmueble". La renta neta es la misma (${P(r.renda)}); cambia solo la valorización.`)}</p>`;
  }
  function render(){
    const box=document.getElementById('tempFaixas'), d=I&&I.dados(); if(!box||!d) return;
    const v=valoriz(), c=imovel(), aqui=I.faixaDe(c.dist).id;
    const linhas=I.FAIXAS.map(f=>{
      const r=I.calc({...c,dist:f.d},{dados:d,m2:m2Faixa[f.id]});
      const total=v==null?null:r.renda+v;
      const rendaCom=m2=>{ const x=I.calc({...c,dist:f.d},{dados:d,m2}); return x.renda; };
      const nota=f.real?`${L('tabela real','tabla real')} ${L(I.REF.real.data,I.REF.real.dataEs)}: ${R$(I.REF.real.min)} ${L('a','a')} ${R$(I.REF.real.max)}/m², ${L('média','promedio')} ≈ ${R$(I.REF.real.med)}`
        :L('ilustrativo: sem tabela real nesta distância','ilustrativo: sin tabla real a esta distancia');
      const faixaRet=f.real&&v!=null&&!m2Faixa[f.id]?`<small>${L('conforme andar e final','según piso y final')}: ${P(rendaCom(I.REF.real.max)+v)} ${L('a','a')} ${P(rendaCom(I.REF.real.min)+v)}</small>`:'';
      return `<tr${f.id===aqui?' class="sel"':''}><th scope="row">${L(f.pt,f.es)}${f.id===aqui?`<small>${L('seu imóvel','su inmueble')}</small>`:''}</th><td>${R$(r.pico)}<small>${L('pico de janeiro','pico de enero')}</small><small>${L('média da alta (dez–mar)','promedio de alta (dic–mar)')} ${R$(r.dA)}</small><small>${L('média do resto do ano','promedio del resto del año')} ${R$(r.dB)}</small></td>
        <td><b class="tf-liq">${R$(r.liq)}</b><small>${L('fica para o dono, por ano','queda para el dueño, por año')}</small>
          <small class="tf-conta">${L('bruto','bruto')} ${R$(r.bruto)} − ${L('administração','administración')} ${R$(r.adm)} = ${R$(r.bruto-r.adm)} − IR ${R$(r.ir)} − ${L('despesas','gastos')} ${R$(r.desp)} = ${R$(r.liq)}</small></td>
        <td><label class="tf-m2">${L('m²','m²')} <input type="number" inputmode="numeric" min="1000" step="100" data-m2="${f.id}" value="${r.m2}" aria-label="${L('Valor do m² na faixa','Valor del m² en la franja')} ${L(f.pt,f.es)}"></label><small>${L('imóvel','inmueble')} ${R$(r.valor)}</small><small class="${f.real?'tf-real':'tf-ilu'}">${nota}</small></td>
        <td><b>${total==null?'—':P(total)}</b><small>${L('renda líquida','renta neta')} ${P(r.renda)} (${R$(r.liq)} ÷ ${R$(r.valor)})${v==null?'':` + ${L('valorização','valorización')} ${P(v)}`}</small>${faixaRet}</td></tr>`;
    }).join('');
    const r0=I.calc({...c,dist:100},{dados:d});
    box.innerHTML=`<div class="panel-h"><h2>${L('Temporada por distância do mar','Temporada por distancia al mar')}</h2>
      <span class="tf-selo">${L('simulação ilustrativa','simulación ilustrativa')}</span></div>
      <p class="note">${L('Quanto mais perto do mar, maior a diária e o valor do m². Cada faixa mostra a diária, o aluguel anual que fica para o dono e o retorno total. Não é promessa de retorno.','Cuanto más cerca del mar, más alta la diaria y el valor del m². Cada franja muestra la diaria, el alquiler anual que queda para el dueño y el retorno total. No es promesa de retorno.')}</p>
      <p class="note tf-area">${L('Imóvel','Inmueble')}: <b>${descImovel(c)}</b>. ${L('Para mudar, use "O imóvel" em Ajustar os números, no Seu cenário.','Para cambiarlo, use "El inmueble" en Ajustar los números, en Su escenario.')}</p>
      <div class="tblwrap"><table class="tf-tbl"><thead><tr><th>${L('Distância do mar','Distancia al mar')}</th><th>${L('Diária: pico e médias','Diaria: pico y promedios')}</th><th>${L('Aluguel anual líquido estimado','Alquiler anual neto estimado')}</th><th>${L('Valor do imóvel','Valor del inmueble')}</th><th>${L('Retorno total ao ano','Retorno total anual')}<small>${L('valorização do cenário de mercado','valorización del escenario de mercado')}${v==null?'':` (${P(v)})`}</small></th></tr></thead><tbody>${linhas}</tbody></table></div>${notaSeu(c,d,v)}
      <details class="info"><summary>ⓘ ${L('Fonte e premissas','Fuente y premisas')}</summary><p class="note">${L(
        `Dias na conta: ${d.meses} meses de alta (dez–mar) × ${N(I.DM,2)} dias (365 ÷ 12) = ${N(r0.diasA)} dias, com ${P(d.oA,0)} de ocupação = ${N(r0.noitesA)} noites alugadas; ${12-d.meses} meses no resto do ano = ${N(r0.diasB)} dias, com ${P(d.oB,0)} = ${N(r0.noitesB)} noites. Aluguel bruto = noites × diária de cada período. `+
        `Diária de pico: anúncios do Airbnb em Porto Belo/Perequê, 3 quartos, 10 a 17/01/2027, de ${R$(I.REF.min)} a ${R$(I.REF.max)} por noite com taxas (levantamento de ${I.REF.data}). Até 100 m fica no topo do intervalo e, a partir de 1,2 km, na base; no meio, cai aos poucos com a distância. Réveillon (28/12 a 02/01): ${R$(I.REF.revMin)} a ${R$(I.REF.revMax)} por noite, fora da conta por ser uma semana só. `+
        `Médias do ano (${d.fonte?d.fonte.pt:'AirROI'}): 3 quartos a ${R$(d.q3)} por noite; na alta (dez–mar) ${R$(d.altaMed)} e na baixa ${R$(d.baixaMed)}. Por isso a conta usa ${P(d.rAlta,0)} da diária de pico na alta e ${P(d.rBaixa,0)} na baixa. `+
        `Tamanho: pela mesma fonte, 2 quartos fazem ${P(d.q['2'].diaria/d.q3,0)} da diária de 3 quartos e 1 quarto, ${P(d.q['1'].diaria/d.q3,0)}. Ilustrativo, sem fonte: estúdio = ${P(I.F_ESTUDIO,0)} de 1 quarto; cada dormitório sem suíte tira ${P(I.DESC_SEM_SUITE,0)} da diária e do valor; área acima ou abaixo da típica (${I.TIPICA[1]} m² para 1 dormitório, ${I.TIPICA[2]} m² para 2, ${I.TIPICA[3]} m² para 3) muda a diária pela raiz quadrada da proporção e o valor na proporção inteira. `+
        `Conta: administração ${P(d.adm,0)} e IR ${P(d.ir,0)} sobre o bruto, despesas ${P(d.desp,2)} do valor do imóvel por ano (IPTU, manutenção, seguro); cada parcela arredondada ao real antes de somar. Retorno total = renda líquida ÷ valor do imóvel + valorização do cenário de mercado (${fonteValoriz()}). `+
        `Valor do m²: até 100 m, tabela real de dezembro de 2026 de um empreendimento a 100 m do mar no Perequê (Porto Belo), unidades de 3 suítes com cerca de 131 m²: de ${R$(I.REF.real.min)} a ${R$(I.REF.real.max)} por m² conforme o andar e o final, média dos disponíveis ≈ ${R$(I.REF.real.med)}. Nas outras faixas o m² é ilustrativo, sempre menor que o da faixa anterior (média de Porto Belo, ${R$(d.m2PB)}/m², DWV, de 110% a 88% conforme a distância), até chegarem tabelas reais nessas distâncias. Troque pelo valor do imóvel que você está avaliando.`,
        `Días en la cuenta: ${d.meses} meses de alta (dic–mar) × ${N(I.DM,2)} días (365 ÷ 12) = ${N(r0.diasA)} días, con ${P(d.oA,0)} de ocupación = ${N(r0.noitesA)} noches alquiladas; ${12-d.meses} meses el resto del año = ${N(r0.diasB)} días, con ${P(d.oB,0)} = ${N(r0.noitesB)} noches. Alquiler bruto = noches × diaria de cada período. `+
        `Diaria de pico: anuncios de Airbnb en Porto Belo/Perequê, 3 dormitorios, 10 al 17/01/2027, de ${R$(I.REF.min)} a ${R$(I.REF.max)} por noche con tasas (relevamiento del ${I.REF.data}). Hasta 100 m queda en el tope del intervalo y, desde 1,2 km, en la base; en el medio, baja de a poco con la distancia. Réveillon (28/12 al 02/01): ${R$(I.REF.revMin)} a ${R$(I.REF.revMax)} por noche, fuera de la cuenta por ser una sola semana. `+
        `Promedios del año (${d.fonte?d.fonte.es:'AirROI'}): 3 dormitorios a ${R$(d.q3)} por noche; en alta (dic–mar) ${R$(d.altaMed)} y en baja ${R$(d.baixaMed)}. Por eso la cuenta usa ${P(d.rAlta,0)} de la diaria de pico en alta y ${P(d.rBaixa,0)} en baja. `+
        `Tamaño: según la misma fuente, 2 dormitorios hacen ${P(d.q['2'].diaria/d.q3,0)} de la diaria de 3 y 1 dormitorio, ${P(d.q['1'].diaria/d.q3,0)}. Ilustrativo, sin fuente: estudio = ${P(I.F_ESTUDIO,0)} de 1 dormitorio; cada dormitorio sin suite resta ${P(I.DESC_SEM_SUITE,0)} de la diaria y del valor; superficie mayor o menor que la típica (${I.TIPICA[1]} m² para 1 dormitorio, ${I.TIPICA[2]} m² para 2, ${I.TIPICA[3]} m² para 3) cambia la diaria por la raíz cuadrada de la proporción y el valor en la proporción entera. `+
        `Cuenta: administración ${P(d.adm,0)} e IR ${P(d.ir,0)} sobre el bruto, gastos ${P(d.desp,2)} del valor del inmueble por año (IPTU, mantenimiento, seguro); cada parte redondeada al real antes de sumar. Retorno total = renta neta ÷ valor del inmueble + valorización del escenario de mercado (${fonteValoriz()}). `+
        `Valor del m²: hasta 100 m, lista real de diciembre de 2026 de un emprendimiento a 100 m del mar en Perequê (Porto Belo), unidades de 3 suites con cerca de 131 m²: de ${R$(I.REF.real.min)} a ${R$(I.REF.real.max)} por m² según el piso y el final, promedio de los disponibles ≈ ${R$(I.REF.real.med)}. En las otras franjas el m² es ilustrativo, siempre menor que el de la franja anterior (promedio de Porto Belo, ${R$(d.m2PB)}/m², DWV, de 110% a 88% según la distancia), hasta que lleguen listas reales a esas distancias. Cámbielo por el valor del inmueble que está evaluando.`)}</p></details>`;
  }
  function montar(){
    const sim=document.getElementById('p-sim'); if(!sim||document.getElementById('tempFaixas')||!I) return;
    const box=document.createElement('div'); box.className='panel tf'; box.id='tempFaixas'; sim.append(box);
    box.addEventListener('change',e=>{
      const k=e.target.dataset&&e.target.dataset.m2; if(k){ const v=+e.target.value; if(v>=1000) m2Faixa[k]=v; else delete m2Faixa[k]; render(); }
    });
    render();
    try{ const o=renders.sim; renders.sim=function(){ const r=o.apply(this,arguments); render(); return r; }; }catch(e){}
    const f=document.getElementById('form'); if(f) f.addEventListener('input',()=>setTimeout(render,0));
    const pr=document.getElementById('presets'); if(pr) pr.addEventListener('click',()=>setTimeout(render,0));   // Conservador/Moderado/Otimista
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(montar,30)); else setTimeout(montar,30);
  window.renderTempFaixas=render;
})();
