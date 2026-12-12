/* ===================== "Mesmo dinheiro, três caminhos" (30/11, passo 2) =====================
   Com o valor do cliente: o que aconteceu DE VERDADE de dez/2020 até hoje com 3 pessoas que tinham o mesmo dinheiro
   (poupança, CDI, imóvel em Itapema). Usa as mesmas contas do herói do site (idxBCB, pouPer, it), sem projeção.
   Comparação justa: CDI depois do IR x imóvel "se vendesse hoje" (corretagem e IR sobre o ganho descontados).
   No fim: 3 perguntas + nome → WhatsApp do consultor com o resumo. Nada é guardado no site.
   Carregado depois do sfc-tema.js (precisa da .sfc-cenas já montada). */
(function(){
  if(typeof idxBCB!=='function'||typeof it==='undefined'||typeof waURL!=='function') return;
  const ES=/[?&]lang=es/.test(location.search), T=(pt,es)=>ES?es:pt;
  const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RM=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.referenciaMercado)||{};
  const brl=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
  const pctf=v=>(v>=0?'+':'')+Math.round(v*100)+'%';
  const corr=(RM.corretagem??6)/100;
  /* Cada cidade tem a sua série de preço e o seu período; CDI, poupança e IPCA são calculados NO MESMO período,
     com as funções do próprio site (acum/mi/at, e a regra da poupança do pouPer: Selic > 8,5% → 0,5% a.m. + TR; senão 70% da Selic). */
  const entre=(k,a,b)=>acum(k,mi(a),at(k,b));
  const poupEntre=(a,b)=>{ let f=1; for(let i=mi(a)+1;i<=at('cdi',b);i++){ const sl=S.selic[i]; f*= sl>8.5?1.005*1.0008:1+mensal(0.7*sl/100); } return f; };
  const nMeses=(a,b)=>(+b.slice(0,4))*12+(+b.slice(5,7))-((+a.slice(0,4))*12+(+a.slice(5,7)));
  const tMes=t=>{ const y=Math.floor(t), m=Math.max(1,Math.floor((t-y)*12)); return `${y}-${String(m).padStart(2,'0')}`; };   // 2020.5 → 2020-06 (meio do ano)
  // rótulos vindos do arquivo de dados: só texto simples (vão para innerHTML no veredito)
  const limpo=x=>String(x??'').replace(/[<>&"'`]/g,'').slice(0,40);
  const pbS=(((window.REFS_DADOS||{}).serieDWVPortoBelo||{}).pontos||[]).filter(p=>isFinite(p.t)&&isFinite(p.v)&&p.v>0).map(p=>({...p,rot:limpo(p.rot)}));
  const CID={itapema:{nome:'Itapema',a:BASE,b:LASTKEY,ratio:it[LAST]/it[0],ini:fmtMes(BASE),fim:fmtMes(LASTKEY),
      fonte:T('imóvel = preço médio do m² em Itapema (FipeZap)','inmueble = precio medio del m² en Itapema (FipeZap)')}};
  if(pbS.length>1&&typeof mensal==='function'){ const p0=pbS[0], p1=pbS[pbS.length-1], r0=Math.round(p0.v).toLocaleString('pt-BR'), r1=Math.round(p1.v).toLocaleString('pt-BR');
    CID.portobelo={nome:'Porto Belo',a:tMes(p0.t),b:tMes(p1.t),ratio:p1.v/p0.v,ini:T(`${p0.rot} (média do ano)`,`${p0.rot} (promedio del año)`),fim:p1.rot,
      fonte:T(`imóvel = m² médio dos imóveis novos vendidos em Porto Belo (DWV: R$ ${r0} em ${p0.rot} → R$ ${r1} no ${p1.rot}; série reunida de publicações diferentes). CDI, poupança e IPCA no mesmo período (${fmtMes(tMes(p0.t))} a ${fmtMes(tMes(p1.t))})`,
              `inmueble = m² medio de los inmuebles nuevos vendidos en Porto Belo (DWV: R$ ${r0} en ${p0.rot} → R$ ${r1} en el ${p1.rot}; serie reunida de publicaciones distintas). CDI, caja de ahorro e IPCA en el mismo período (${fmtMes(tMes(p0.t))} a ${fmtMes(tMes(p1.t))})`)}; }
  let cid='itapema';
  // CDI: IR de 15% sobre o rendimento (aplicação acima de 2 anos)
  function base(){ const c=CID[cid]||CID.itapema, cdiB=entre('cdi',c.a,c.b), ipca=entre('ipca',c.a,c.b), poup=poupEntre(c.a,c.b);
    return {...c,cdiB,ipca,poup,cdiL:1+(cdiB-1)*0.85,anos:nMeses(c.a,c.b)/12}; }
  { const b=base(); if(![b.ratio,b.cdiB,b.ipca,b.poup].every(x=>isFinite(x)&&x>0)) return; }

  function contas(V){
    const {ratio,poup,ipca,cdiL,nome,anos}=base();
    const imo=V*ratio, venda=imo*(1-corr), ir=Math.max(0,venda-V)*0.15, imoLiq=venda-ir;
    // aluguel líquido estimado HOJE, com as premissas do próprio site (aluguel, vacância, administração, IR, despesas)
    // aluguel líquido por mês, como fração do valor do imóvel (premissas do simulador do site)
    const fAlu=(RM.aluguelMensalPctValor??0.45)/100*(1-(RM.vacancia??8)/100)*(1-(RM.admAnual??10)/100)*(1-(RM.irAluguel??10)/100)-(RM.despesasAnoPctValor??0.53)/100/12;
    const alu=imo*fAlu;   // hoje, por mês
    // no período: mês a mês, sobre o valor do imóvel naquele mês (sobe aos poucos da compra até hoje); soma simples, SEM reinvestir
    const n=Math.round(anos*12); let aluPer=0; for(let k=1;k<=n;k++) aluPer+=V*Math.pow(ratio,k/n)*fAlu; aluPer=Math.max(0,aluPer);
    return [
      {id:'poup',quem:T('Ana guardou na poupança','Ana lo guardó en la caja de ahorro'),v:V*poup,real:poup/ipca-1,nota:poup>=ipca?T(`isenta de IR; no período ficou só ${pctf(poup/ipca-1)} acima da inflação`,`exenta de impuestos; en el período quedó solo ${pctf(poup/ipca-1)} por encima de la inflación`):T('isenta de IR, mas no período perdeu para a inflação','exenta de impuestos, pero en el período perdió con la inflación')},
      {id:'cdi',quem:T('Bruno deixou no CDI','Bruno lo dejó en CDI'),v:V*cdiL,real:cdiL/ipca-1,nota:T('100% do CDI, já descontado o IR de 15%','100% del CDI, ya descontado el impuesto del 15%')},
      {id:'imo',quem:T(`Carla comprou um imóvel em ${nome}`,`Carla compró un inmueble en ${nome}`),v:imoLiq,real:imoLiq/V/ipca-1,bruto:imo,alu,aluPer,total:imoLiq+aluPer,
        nota:T(`se vendesse hoje, já descontados corretagem (${Math.round(corr*100)}%) e IR sobre o ganho (15%). Sem vender, o imóvel vale ${brl(imo)}.`,`si lo vendiera hoy, ya descontados comisión (${Math.round(corr*100)}%) e impuesto sobre la ganancia (15%). Sin vender, el inmueble vale ${brl(imo)}.`)}];
  }

  const alvo=document.querySelector('.sfc-cenas'); if(!alvo) return;
  const sec=document.createElement('section');
  sec.className='sfc-cena sfc-tres'; sec.id='tres-caminhos'; sec.style.setProperty('--foto',"url('img/v-sol.jpg')");
  const chips=[500e3,1e6,2e6,5e6].map(v=>`<button type="button" data-v="${v}">${v>=1e6?(v/1e6)+T(' mi',' M'):(v/1e3)+' mil'}</button>`).join('');
  const perg=(id,txt,ops)=>`<div class="tres-q" data-q="${id}"><span>${txt}</span><div>${ops.map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('')}</div></div>`;
  sec.innerHTML=`<div class="tres-top">
      <div><div class="sfc-k" data-p="1">${T('Mesmo dinheiro, três caminhos','Mismo dinero, tres caminos')}</div>
      <h2 data-p="1">${T('Três pessoas tinham o mesmo valor em 2020. <i>Veja onde cada uma está hoje.</i>','Tres personas tenían el mismo monto en 2020. <i>Vea dónde está cada una hoy.</i>')}</h2>
      <p class="tres-ilustr">${T(`Simulação ilustrativa, não é promessa de retorno · imóvel: m² de Itapema pelo FipeZap (dez/2020 a ${typeof fmtMes==='function'?fmtMes(LASTKEY):'hoje'}) ou de Porto Belo pela DWV · CDI e poupança: Banco Central · inflação: IPCA/IBGE`,`Simulación ilustrativa, no es promesa de retorno · inmueble: m² de Itapema por FipeZap (dic/2020 a ${typeof fmtMes==='function'?fmtMes(LASTKEY):'hoy'}) o de Porto Belo por DWV · CDI y ahorro: Banco Central · inflación: IPCA/IBGE`)}</p></div>
      <div class="tres-valor" data-p="2">${CID.portobelo?`<div class="tres-cid" role="group" aria-label="${T('Cidade do imóvel','Ciudad del inmueble')}"><span>${T('Imóvel em:','Inmueble en:')}</span><button type="button" data-c="itapema" aria-pressed="true">Itapema</button><button type="button" data-c="portobelo" aria-pressed="false">Porto Belo</button></div>`:''}<label for="tresV">${T('Quanto você tem para investir?','¿Cuánto tiene para invertir?')}</label>
        <div class="tres-in"><span>R$</span><input id="tresV" inputmode="numeric" autocomplete="off" value="800.000" aria-label="${T('Valor para investir','Monto para invertir')}"></div>
        <div class="tres-chips">${chips}</div></div>
    </div>
    <div class="tres-cols" data-p="3"></div>
    <p class="tres-veredito" data-p="3"></p>
    <div class="tres-planta" data-p="4"><b>${T('E na planta?','¿Y en pozo?')}</b> ${T('Comprando na planta você não paga tudo de uma vez: dá uma entrada e parcela durante a obra, mas a valorização acontece sobre o valor inteiro do imóvel. É a alavancagem que existe de verdade no Brasil, sem banco.','Comprando en pozo no paga todo de una vez: da un anticipo y paga en cuotas durante la obra, pero la valorización ocurre sobre el valor total del inmueble. Es el apalancamiento que existe de verdad en Brasil, sin banco.')}
      <span class="tres-links"><button type="button" data-ir="planta">${T('Simular na planta →','Simular en pozo →')}</button><button type="button" data-ir="sim">${T('Projetar os próximos 10 anos →','Proyectar los próximos 10 años →')}</button></span></div>
    <div class="tres-perg" data-p="4">
      <h3>${T('Quer essa conta para o seu caso? Responda 3 perguntas.','¿Quiere esta cuenta para su caso? Responda 3 preguntas.')}</h3>
      ${perg('obj','1. '+T('O que você busca?','¿Qué busca?'),[T('Renda (aluguel/temporada)','Renta (alquiler/temporada)'),T('Valorização','Valorización'),T('Morar ou veranear','Vivir o veranear'),T('Proteger o patrimônio','Proteger el patrimonio')])}
      ${perg('pag','2. '+T('Como imagina pagar?','¿Cómo piensa pagar?'),[T('À vista','Al contado'),T('Parcelado na obra','En cuotas durante la obra'),T('Com um imóvel na troca','Con un inmueble en parte de pago'),T('Com a safra (sacas)','Con la cosecha (bolsas)')])}
      ${perg('quando','3. '+T('Para quando?','¿Para cuándo?'),[T('Agora','Ahora'),T('Em até 6 meses','En hasta 6 meses'),T('Em 1 ano ou mais','En 1 año o más')])}
      <div class="tres-fim"><input id="tresNome" maxlength="60" autocomplete="given-name" placeholder="${T('Seu nome','Su nombre')}" aria-label="${T('Seu nome','Su nombre')}">
        <a class="tres-wa" id="tresWA" href="#" target="_blank" rel="noopener">${T('Estruturar minha tese de investimento','Estructurar mi tesis de inversión')}</a></div>
      <small class="tres-priv">${T('Nada fica gravado neste site: o botão só abre uma conversa no WhatsApp com o resumo das suas respostas.','Nada queda guardado en este sitio: el botón solo abre una conversación de WhatsApp con el resumen de sus respuestas.')}</small>
    </div>
    <p class="sfc-fonte" data-p="4"><span class="tres-fonte"></span> ${T('CDI, poupança e inflação (IPCA) = Banco Central. Aluguel (estimativa, premissas do simulador do site: 0,45% do valor por mês, menos vacância, administração, IR e despesas): no período, somado mês a mês sobre o valor do imóvel em cada mês, sem reinvestir. Rentabilidade passada não garante rentabilidade futura. Foto de fundo: Porto Belo, Milene1996, CC BY-SA 4.0.','CDI, caja de ahorro e inflación (IPCA) = Banco Central. Alquiler (estimación, premisas del simulador del sitio: 0,45% del valor por mes, menos vacancia, administración, impuesto y gastos): en el período, sumado mes a mes sobre el valor del inmueble en cada mes, sin reinvertir. Rentabilidad pasada no garantiza rentabilidad futura. Foto de fondo: Porto Belo, Milene1996, CC BY-SA 4.0.')}</p>`;
  alvo.prepend(sec);
  // a cena nova entra no mesmo observador de entrada das outras (fade das peças)
  const ioE=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('on'); ioE.disconnect(); } }),{threshold:.15});
  ioE.observe(sec);

  const inp=sec.querySelector('#tresV'), cols=sec.querySelector('.tres-cols'), ver=sec.querySelector('.tres-veredito');
  const lerV=()=>{ const n=+String(inp.value).replace(/\D/g,''); return Math.min(Math.max(n||0,10000),1e9); };
  let atual=null;
  function desenhar(animar){
    const V=lerV(), r=contas(V), max=Math.max(...r.map(x=>x.total||x.v)), b=base(); atual={V,r,b};
    const anosTxt=b.anos.toLocaleString('pt-BR',{maximumFractionDigits:1});
    sec.querySelector('.tres-fonte').textContent=T(`O que aconteceu de verdade (${b.ini} a ${b.fim}, ${anosTxt} anos), sem projeção: ${b.fonte}.`,`Lo que ocurrió de verdad (${b.ini} a ${b.fim}, ${anosTxt} años), sin proyección: ${b.fonte}.`);
    const mov=animar&&!calmo;
    cols.innerHTML=r.map(x=>`<div class="tres-p tres-${x.id}">
        <div class="tres-quem">${x.quem}</div>
        <div class="tres-barra">${x.total?`<i class="alp${mov?'':' cresce ja'}" style="--h:${(x.total/max*100).toFixed(1)}%"></i>`:''}<i style="--h:${(x.v/max*100).toFixed(1)}%"${mov?'':' class="cresce ja"'}></i></div>
        <div class="tres-v" data-alvo="${x.v}">${brl(x.v)}</div>
        <div class="tres-g">${pctf(x.v/V-1)} ${T('no período','en el período')} · <b>${pctf(x.real)}</b> ${T('de poder de compra','de poder de compra')}</div>
        <div class="tres-n">${x.nota}</div>
        ${x.aluPer>0?`<div class="tres-alp"><span>+ ${brl(x.aluPer)} ${T('de aluguel recebido no período','de alquiler recibido en el período')} <em>(${T('estimativa, sem reinvestir','estimación, sin reinvertir')})</em></span><b>${T('Total','Total')}: ${brl(x.total)}</b></div>`:''}
        ${x.alu>0?`<div class="tres-alu">${T('E sem vender, pode render','Y sin vender, puede rendir')} <b>~${brl(x.alu)}/${T('mês','mes')}</b> ${T('de aluguel líquido (estimativa de hoje)','de alquiler neto (estimación de hoy)')}</div>`:''}
      </div>`).join('');
    const [,c,i]=r;
    // veredito honesto nos 3 casos: imóvel à frente só com a venda / só com o aluguel do período / CDI à frente mesmo assim
    const poupTxt=b.poup>=b.ipca?T('A poupança mal passou da inflação.','La caja de ahorro apenas superó la inflación.'):T('A poupança perdeu para a inflação.','La caja de ahorro perdió con la inflación.');
    ver.innerHTML=i.v>c.v
      ? T(`Com ${brl(V)} em ${b.ini}, quem comprou o imóvel terminou com <b>${brl(i.v-c.v)} a mais</b> do que quem deixou no CDI, mesmo vendendo e pagando corretagem e imposto. Somando o aluguel do período (estimativa), a vantagem vai a <b>${brl(i.total-c.v)}</b>. ${poupTxt}`,`Con ${brl(V)} en ${b.ini}, quien compró el inmueble terminó con <b>${brl(i.v-c.v)} más</b> que quien lo dejó en CDI, aun vendiendo y pagando comisión e impuesto. Sumando el alquiler del período (estimación), la ventaja llega a <b>${brl(i.total-c.v)}</b>. ${poupTxt}`)
      : i.total>c.v
      ? T(`Só com a venda, o CDI terminou ${brl(c.v-i.v)} na frente. Mas o imóvel também rende aluguel: somando o aluguel do período (estimativa, sem reinvestir), quem comprou termina com <b>${brl(i.total-c.v)} a mais</b> do que quem deixou no CDI. ${poupTxt}`,`Solo con la venta, el CDI terminó ${brl(c.v-i.v)} por delante. Pero el inmueble también rinde alquiler: sumando el alquiler del período (estimación, sin reinvertir), quien compró termina con <b>${brl(i.total-c.v)} más</b> que quien lo dejó en CDI. ${poupTxt}`)
      : T(`Neste período, o CDI terminou na frente mesmo somando o aluguel do imóvel (estimativa). Sem vender, o imóvel vale ${brl(i.bruto)} e segue gerando aluguel: por isso a conta certa depende do seu objetivo.`,`En este período, el CDI terminó por delante aun sumando el alquiler del inmueble (estimación). Sin vender, el inmueble vale ${brl(i.bruto)} y sigue generando alquiler: por eso la cuenta correcta depende de su objetivo.`);
    if(mov) requestAnimationFrame(()=>requestAnimationFrame(()=>{
      cols.querySelectorAll('.tres-barra i').forEach(b=>b.classList.add('cresce'));
      // 12/12/2026: só as barras crescem; o valor de Ana, Bruno e Carla aparece já no final (a contagem mostrava valores intermediários)
      if(true) return;
      cols.querySelectorAll('.tres-v').forEach(el=>{ const fim=+el.dataset.alvo, t0=performance.now(), d=1500;
        const passo=n=>{ const k=Math.min(1,(n-t0)/d); el.textContent=brl(V+(fim-V)*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(passo); };
        requestAnimationFrame(passo); });
    }));
  }
  const fmtCampo=()=>{ const n=String(inp.value).replace(/\D/g,'').slice(0,10); inp.value=n?(+n).toLocaleString('pt-BR'):''; };
  let tm; inp.addEventListener('input',()=>{ fmtCampo(); clearTimeout(tm); tm=setTimeout(()=>desenhar(true),450); });
  sec.querySelectorAll('.tres-cid button').forEach(bt=>bt.addEventListener('click',()=>{ cid=bt.dataset.c;
    sec.querySelectorAll('.tres-cid button').forEach(x=>x.setAttribute('aria-pressed',String(x===bt))); desenhar(true); }));
  sec.querySelectorAll('.tres-chips button').forEach(b=>b.addEventListener('click',()=>{ inp.value=(+b.dataset.v).toLocaleString('pt-BR'); desenhar(true); }));
  sec.querySelectorAll('.tres-links button').forEach(b=>b.addEventListener('click',()=>{
    const v=document.getElementById('valor');
    if(v&&b.dataset.ir==='sim'){ v.value=lerV(); v.dispatchEvent(new Event('input',{bubbles:true})); v.dispatchEvent(new Event('change',{bubbles:true})); }
    if(typeof show==='function') show(b.dataset.ir);
    const p=document.getElementById('p-'+b.dataset.ir); if(p) p.scrollIntoView({behavior:'smooth',block:'start'}); }));
  // 3 perguntas: uma escolha por pergunta
  const resp={};
  sec.querySelectorAll('.tres-q').forEach(q=>q.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    q.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); resp[q.dataset.q]=b.textContent; })));
  sec.querySelector('#tresWA').addEventListener('click',e=>{
    const nome=sec.querySelector('#tresNome').value.replace(/[^\p{L}\p{N} .'-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,60);
    const {V,r,b}=atual||{V:lerV(),r:contas(lerV()),b:base()};
    const msg=[T(`Olá, ${CONTATO.primeiroNome}!${nome?` Sou ${nome}.`:''} Vi no site a comparação "Mesmo dinheiro, três caminhos".`,`¡Hola, ${CONTATO.primeiroNome}!${nome?` Soy ${nome}.`:''} Vi en el sitio la comparación "Mismo dinero, tres caminos".`),
      T(`Tenho cerca de ${brl(V)} para investir.`,`Tengo cerca de ${brl(V)} para invertir.`),
      resp.obj?T('Busco: ','Busco: ')+resp.obj:'', resp.pag?T('Pagamento: ','Pago: ')+resp.pag:'', resp.quando?T('Quando: ','Cuándo: ')+resp.quando:'',
      T(`No site, imóvel em ${b.nome} (${b.ini} a ${b.fim}): poupança ${brl(r[0].v)}, CDI ${brl(r[1].v)}, imóvel ${brl(r[2].v)} (vendido, líquido) + ${brl(r[2].aluPer)} de aluguel no período (estimativa) = ${brl(r[2].total)}.`,`En el sitio, inmueble en ${b.nome} (${b.ini} a ${b.fim}): caja de ahorro ${brl(r[0].v)}, CDI ${brl(r[1].v)}, inmueble ${brl(r[2].v)} (vendido, neto) + ${brl(r[2].aluPer)} de alquiler en el período (estimación) = ${brl(r[2].total)}.`),
      T('Quero a análise para o meu caso.','Quiero el análisis para mi caso.')].filter(Boolean).join('\n');
    e.currentTarget.href=waURL(msg);
  });
  desenhar(false);
  // anima as barras e os valores quando a comparação entra na tela
  const ioT=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ ioT.disconnect(); desenhar(true); } }),{threshold:.35});
  ioT.observe(cols);
})();
