/* Modo apresentação + painel "terminal" dos indicadores + projeção Focus (04/12/2026).
   Usa só os dados do site (dados/dados.js, Banco Central, FipeZap, CUB, Focus): nada digitado à mão.
   Ideias adaptadas (sem copiar) das fotos da Masterclass (5 e 6 vêm de cidade-tempo.js): 1 juro × imóvel com dado real; 2 três cenários;
   3 rendimento do banco hoje × quando o juro cair; 4 números públicos com fonte; 7 roteiro do corretor (oculto);
   8 por que este imóvel / esta condição / agora. Toda projeção aparece como simulação ilustrativa, com premissa à vista. */
(function(){
  if(typeof D === 'undefined' || !D.bcb) return;
  const F = D.focus || null;
  const nf = (v,d=2) => Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
  const dataBR = iso => /^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? iso.split('-').reverse().join('/') : '';
  const anosFocus = F ? Object.keys(F.selic).filter(a => /^\d{4}$/.test(a) && isFinite(F.selic[a])).sort() : [];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* ---------------- painel terminal (Índices) ---------------- */
  function terminal(){
    const tk = document.getElementById('ticker'); if(!tk) return;
    tk.classList.add('term-grid');
    if(!document.getElementById('termHead')){
      const h = document.createElement('div'); h.id = 'termHead'; h.className = 'term-head';
      h.innerHTML = `<span class="term-dot" aria-hidden="true"></span><span class="term-t">${L('Terminal de indicadores','Terminal de indicadores')}</span><span class="term-src">${L('Banco Central · FipeZap · Sinduscon · Focus','Banco Central · FipeZap · Sinduscon · Focus')}</span><span class="term-clock" id="termClock"></span>`;
      tk.before(h);
      const tic = () => { const c = document.getElementById('termClock'); if(c) c.textContent = new Date().toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}); };
      tic(); setInterval(tic, 30000);
    }
    if(F && !document.getElementById('termFocus')){
      const f = document.createElement('div'); f.id = 'termFocus'; f.className = 'term-focus';
      f.innerHTML = `<div class="term-fl">${L('Expectativa do mercado','Expectativa del mercado')} <small>Focus · ${L('pesquisa de','encuesta del')} ${dataBR(F.data)}</small></div>
        <table class="term-tb"><thead><tr><th></th>${anosFocus.map(a=>`<th>${L('fim de','fin de')} ${a}</th>`).join('')}</tr></thead>
        <tbody><tr><td>Selic</td>${anosFocus.map(a=>`<td>${nf(F.selic[a])}%</td>`).join('')}</tr>
        <tr><td>IPCA</td>${anosFocus.map(a=>`<td>${F.ipca[a]!=null?nf(F.ipca[a])+'%':'–'}</td>`).join('')}</tr></tbody></table>
        <p class="term-note">${L('Mediana das instituições ouvidas pelo Banco Central. É expectativa, não garantia.','Mediana de las instituciones consultadas por el Banco Central. Es expectativa, no garantía.')}</p>`;
      const tk2 = document.getElementById('ticker'); tk2.after(f);
    }
    const sel = document.getElementById('chSelic');
    if(F && sel && !document.getElementById('selicFocus')){
      const p = document.createElement('p'); p.id = 'selicFocus'; p.className = 'note term-note';
      p.textContent = L('Para onde o mercado espera a Selic (Focus, ','Hacia dónde espera el mercado la Selic (Focus, ') + dataBR(F.data) + '): ' + anosFocus.map(a => `${a} ${nf(F.selic[a])}%`).join(' · ');
      sel.closest('.panel').append(p);
    }
  }

  /* ---------------- contas da apresentação ---------------- */
  const selicHoje = D.bcb.selicMeta;
  const selicAno = ano => { if(!F) return selicHoje; const a = String(ano); if(F.selic[a] != null) return F.selic[a]; const ks = anosFocus; return ks.length ? F.selic[ks[ks.length-1]] : selicHoje; };
  const hj = new Date(), anoAtual = hj.getFullYear() + (hj.getMonth() >= 10 ? 1 : 0);   // em nov/dez a conta já começa no ano seguinte
  // CDI ≈ Selic − 0,10 p.p.; renda fixa líquida de IR de longo prazo (15%)
  const cdiLiqAA = s => Math.max(0, (s - 0.10) / 100 * 0.85);
  // valorização anual de Itapema (FipeZap): média dos períodos publicados desde dez/2020
  const itap = REG.itapema.m2, iFim = itap.length - 1;
  const valItapAA = Math.pow(itap[iFim] / itap[0], 1 / anosPer) - 1;
  const cubAA = (CUB.v12m || 0) / 100;

  function cenarios(valor, anos){
    const ritmo = valItapAA, base = [[L('Se a região desacelerar','Si la región desacelera'), ritmo * 0.5], [L('No ritmo atual','Al ritmo actual'), ritmo], [L('Se acelerar','Si acelera'), ritmo * 1.3]];
    let cdi = valor; for(let k = 0; k < anos; k++) cdi *= 1 + cdiLiqAA(selicAno(anoAtual + k));
    return { linhas: base.map(([n, r]) => ({n, r, v: valor * Math.pow(1 + r, anos)})), cdi };
  }

  /* ---------------- slides ---------------- */
  const S_ = [];
  const roteiro = t => `<aside class="apr-rot" hidden><b>${L('Para falar com o cliente','Para hablar con el cliente')}:</b> ${t}</aside>`;
  const fonte = t => `<div class="apr-fonte">${t}</div>`;

  S_.push(() => `<section class="apr-s apr-capa">
      <div class="apr-k">${L('Investir na Costa Esmeralda','Invertir en la Costa Esmeralda')}</div>
      <h1>${L('Três perguntas antes de decidir','Tres preguntas antes de decidir')}</h1>
      <ol class="apr-3">
        <li><span>01</span>${L('Por que este imóvel','Por qué este inmueble')}<small>${L('a região, o m² e quem compra aqui','la región, el m² y quién compra aquí')}</small></li>
        <li><span>02</span>${L('Por que esta condição','Por qué esta condición')}<small>${L('o que muda entre pagar na obra e esperar','qué cambia entre pagar en obra y esperar')}</small></li>
        <li><span>03</span>${L('Por que agora','Por qué ahora')}<small>${L('o juro de hoje e para onde ele deve ir','el interés de hoy y hacia dónde iría')}</small></li>
      </ol>
      <div class="apr-ass">${esc(CONTATO.nome)}${CONTATO.creci ? ' · CRECI ' + esc(CONTATO.creci) : ''}</div>
      ${roteiro(L('Comece perguntando qual das três dúvidas pesa mais para ele. A apresentação responde as três, mas a ordem é dele.','Empiece preguntando cuál de las tres dudas pesa más. La presentación responde las tres, pero el orden es del cliente.'))}
    </section>`);

  S_.push(() => {
    const it = REG.itapema; const m2 = it.m2[iFim], v12 = PTS[PTS.length-1].itapema ? PTS[PTS.length-1].itapema[2] : null;
    const pb = REFS.m2PortoBelo;
    const cards = [
      [L('m² em Itapema','m² en Itapema'), brl(m2), v12 != null ? `${v12 > 0 ? '+' : ''}${nf(v12,1)}% ${L('em 12 meses','en 12 meses')}` : '', `FipeZap · ${fmtMes(LASTKEY)}`],
      [L('Custo de construir (CUB/SC)','Costo de construir (CUB/SC)'), brl(cubFim) + '/m²', `+${nf(CUB.v12m,1)}% ${L('em 12 meses','en 12 meses')}`, `Sinduscon · ${fmtMes(cubFimKey)}`],
      ['Selic', nf(selicHoje) + '%', L('meta do Copom, ao ano','meta del Copom, anual'), L('Banco Central · hoje','Banco Central · hoy')],
      [L('Vendas em Porto Belo','Ventas en Porto Belo'), vendasPB(true), L(`imóveis novos, ${PER_PB.ptCurto}`,`inmuebles nuevos, ${PER_PB.esCurto}`), 'DWV' + (pb ? ` · m² ${brl(pb.v)}` : '')]
    ];
    return `<section class="apr-s">
      <div class="apr-k">${L('Por que este imóvel','Por qué este inmueble')}</div>
      <h2>${L('Quatro números públicos, fáceis de conferir','Cuatro números públicos, fáciles de verificar')}</h2>
      <div class="apr-cards">${cards.map(([l,v,n,f]) => `<div class="apr-card"><div class="apr-cl">${l}</div><div class="apr-cv">${v}</div><div class="apr-cn">${n}</div><div class="apr-cf">${f}</div></div>`).join('')}</div>
      ${roteiro(L('Peça para ele conferir qualquer um dos quatro no celular, agora. Número que o cliente confere sozinho vale mais que qualquer argumento.','Pídale que verifique cualquiera de los cuatro en el celular, ahora. Un número que el cliente verifica solo vale más que cualquier argumento.'))}
    </section>`;
  });

  S_.push(() => `<section class="apr-s">
      <div class="apr-k">${L('Por que agora','Por qué ahora')}</div>
      <h2>${L('Juro e imóvel, com dado real','Interés e inmueble, con datos reales')}</h2>
      <div class="apr-chart"><canvas id="aprChJuro"></canvas></div>
      ${fonte(L('Selic (meta, Banco Central) e valorização em 12 meses dos imóveis no Brasil (IVG-R, Banco Central), desde 2017. Histórico não garante o futuro.','Selic (meta, Banco Central) y valorización en 12 meses de los inmuebles en Brasil (IVG-R, Banco Central), desde 2017. El historial no garantiza el futuro.'))}
      ${roteiro(L('Mostre os períodos de juro em queda e o que o preço dos imóveis fez logo depois. Não prometa: deixe o gráfico falar.','Muestre los períodos de interés en baja y lo que hizo el precio de los inmuebles justo después. No prometa: deje hablar al gráfico.'))}
    </section>`);

  S_.push(() => `<section class="apr-s">
      <div class="apr-k">${L('Custo de construir × valorização × inflação','Costo de construir × valorización × inflación')}</div>
      <h2>${L('R$ 100 em dez/2020, corrigidos por cada índice','R$ 100 en dic/2020, corregidos por cada índice')}</h2>
      <div class="apr-chart"><canvas id="aprChCub"></canvas></div>
      ${fonte(`FipeZap (Itapema) · Sinduscon (CUB/SC) · IBGE (IPCA) · ${L('até','hasta')} ${fmtMes(LASTKEY)}`)}
      ${roteiro(L('Se o custo de construir sobe acima da inflação, o imóvel novo de amanhã sai mais caro que o de hoje. É o argumento da compra na planta.','Si el costo de construir sube por encima de la inflación, el inmueble nuevo de mañana sale más caro que el de hoy. Es el argumento de la compra en planos.'))}
    </section>`);

  S_.push(() => `<section class="apr-s">
      <div class="apr-k">${L('Por que agora','Por qué ahora')}</div>
      <h2>${L('Quanto o seu dinheiro rende no banco: hoje e quando o juro cair','Cuánto rinde su dinero en el banco: hoy y cuando baje el interés')}</h2>
      <label class="apr-in">${L('Valor aplicado','Valor invertido')} <span>R$</span><input type="text" inputmode="numeric" id="aprValor" value="1.000.000"></label>
      <div id="aprRenda"></div>
      ${fonte(L(`CDI ≈ Selic − 0,10 p.p., líquido de 15% de IR. Selic futura: mediana do Boletim Focus${F ? ' de ' + dataBR(F.data) : ''}.`,`CDI ≈ Selic − 0,10 p.p., neto de 15% de impuesto. Selic futura: mediana del Boletín Focus${F ? ' del ' + dataBR(F.data) : ''}.`))}
      ${roteiro(L('Digite o valor que o cliente tem parado hoje. A queda da renda mensal é o que ele sente no bolso.','Ingrese el valor que el cliente tiene parado hoy. La caída de la renta mensual es lo que siente en el bolsillo.'))}
    </section>`);

  S_.push(() => `<section class="apr-s">
      <div class="apr-k">${L('Por que esta condição','Por qué esta condición')}</div>
      <h2>${L('Três cenários, lado a lado com o CDI','Tres escenarios, lado a lado con el CDI')}</h2>
      <div class="apr-row"><label class="apr-in">${L('Valor do imóvel','Valor del inmueble')} <span>R$</span><input type="text" inputmode="numeric" id="aprImovel" value="1.500.000"></label>
        <label class="apr-in">${L('Prazo','Plazo')} <select id="aprAnos">${[3,5,7,10].map(n=>`<option value="${n}" ${n===5?'selected':''}>${n} ${L('anos','años')}</option>`).join('')}</select></label></div>
      <div id="aprCen"></div>
      <button type="button" class="apr-memo-b" id="aprMemoB">${L('Abrir memória de cálculo','Abrir memoria de cálculo')}</button>
      <div id="aprMemo" hidden></div>
      ${fonte(L(`Simulação ilustrativa. Ritmo atual = média anual de Itapema no FipeZap desde dez/2020 (${nf(valItapAA*100,1)}% ao ano); desacelerar = metade; acelerar = +30%. Só valorização do preço, sem aluguel e sem custos de compra e venda. CDI pela Selic do Focus, líquido de IR.`,`Simulación ilustrativa. Ritmo actual = promedio anual de Itapema en FipeZap desde dic/2020 (${nf(valItapAA*100,1)}% anual); desacelerar = la mitad; acelerar = +30%. Solo valorización del precio, sin alquiler ni costos de compra y venta. CDI por la Selic del Focus, neto de impuesto.`))}
      ${roteiro(L('Comece pelo cenário pessimista. Se mesmo nele o imóvel fica perto do CDI, o resto é vantagem — e ainda tem o aluguel, que aqui nem entrou.','Empiece por el escenario pesimista. Si aun en él el inmueble queda cerca del CDI, lo demás es ventaja — y todavía está el alquiler, que aquí ni entró.'))}
    </section>`);

  const CT = window.__cidadeTempo;
  if(CT){
    S_.push(() => `<section class="apr-s">
      <div class="apr-k">${L('Por que este imóvel','Por qué este inmueble')}</div>
      <h2>${L('Dois motores: a cidade e o juro','Dos motores: la ciudad y el interés')}</h2>
      ${CT.motoresHTML()}
      ${roteiro(L('Pergunte qual dos dois motores ele acha mais forte hoje. Se ele duvidar do juro, o motor da cidade continua girando; se duvidar da cidade, mostre os números do IBGE.','Pregunte cuál de los dos motores le parece más fuerte hoy. Si duda del interés, el motor de la ciudad sigue girando; si duda de la ciudad, muestre los números del IBGE.'))}
    </section>`);
    if(REFS.linhaTempo) S_.push(() => `<section class="apr-s apr-lt">
      <div class="apr-k">${L('Por que agora','Por qué ahora')}</div>
      <h2>${L('Linha do tempo da cidade','Línea de tiempo de la ciudad')}</h2>
      ${CT.linhaBloco('apr')}
      ${roteiro(L('Mostre primeiro o que já está pronto, depois o que está previsto. O que depende de licença ou autorização, diga que depende: o cliente confia mais em quem fala do risco.','Muestre primero lo que ya está listo, después lo previsto. Lo que depende de licencia o autorización, diga que depende: el cliente confía más en quien habla del riesgo.'))}
    </section>`);
  }

  S_.push(() => `<section class="apr-s apr-fim">
      <div class="apr-k">${L('Próximo passo','Próximo paso')}</div>
      <h2>${L('Vamos olhar a unidade certa para você','Veamos la unidad correcta para usted')}</h2>
      <p>${L('Os números desta apresentação vêm de fontes públicas e se atualizam sozinhos. As projeções são simulações ilustrativas, não promessa de rentabilidade.','Los números de esta presentación vienen de fuentes públicas y se actualizan solos. Las proyecciones son simulaciones ilustrativas, no promesa de rentabilidad.')}</p>
      <div class="apr-acts">
        <button type="button" class="apr-cta" data-analise="${L('modo apresentação','modo presentación')}">${L('Solicitar análise do meu caso','Solicitar análisis de mi caso')}</button>
        <button type="button" class="apr-cta apr-cta2" id="aprResumo">${L('Gerar resumo desta apresentação (PDF)','Generar resumen de esta presentación (PDF)')}</button>
        <a class="apr-cta apr-cta2" id="aprWa" target="_blank" rel="noopener" href="#">WhatsApp ${esc(CONTATO.whatsappTxt)}</a>
      </div>
      <div class="apr-ass">${esc(CONTATO.nome)}${CONTATO.creci ? ' · CRECI ' + esc(CONTATO.creci) : ''}</div>
    </section>`);

  /* ---------------- overlay ---------------- */
  let ov = null, atual = 0, chs = {};
  const num = s => +String(s).replace(/\D/g, '') || 0;
  const fmtIn = el => { const v = num(el.value); el.value = v ? v.toLocaleString('pt-BR') : ''; };

  function graficos(){
    if(typeof Chart === 'undefined') return;
    Object.values(chs).forEach(c => c.destroy()); chs = {};
    const ouro = '#C5A059', cinza = '#9A9AA2', rosa = '#C98A7A';
    const base = (fmt, extra={}) => Object.assign({responsive:true, maintainAspectRatio:false, animation: imprimindo ? false : {duration:700, delay:0},
      interaction:{mode:'index', intersect:false},
      plugins:{legend:{labels:{color: imprimindo ? '#141416' : '#E9E4D8', usePointStyle:true, boxWidth:8, font:{family:'Plus Jakarta Sans'}}}, tooltip:{callbacks:{label:c => c.parsed.y == null ? null : `${c.dataset.label}: ${fmt(c.parsed.y)}`}}},
      scales:{x:{ticks:{color:cinza, maxRotation:0, autoSkipPadding:18}, grid:{display:false}, border:{color:'rgba(197,160,89,.3)'}},
              y:{ticks:{color:cinza, callback:v => fmt(v)}, grid:{color:'rgba(197,160,89,.1)'}, border:{display:false}}}}, extra);
    const c1 = document.getElementById('aprChJuro');
    if(c1){
      const i0 = Math.max(12, mi('2017-01')), idx = []; for(let i = i0; i <= lastIdx(S.ivgr); i++) idx.push(i);
      const o = base(v => nf(v,1) + '%'); o.scales.y2 = {position:'right', ticks:{color:ouro, callback:v => nf(v,0) + '%'}, grid:{display:false}, border:{display:false}};
      o.scales.y.ticks.color = cinza;
      chs.j = new Chart(c1, {type:'line', data:{labels: idx.map(i => fmtMes(months[i])), datasets:[
        {label:L('Selic (% ao ano)','Selic (% anual)'), data: idx.map(i => S.selic[i]), borderColor:cinza, backgroundColor:cinza, borderWidth:2, pointRadius:0, stepped:true, yAxisID:'y'},
        {label:L('Imóveis Brasil, 12 meses (%)','Inmuebles Brasil, 12 meses (%)'), data: idx.map(i => S.ivgr[i] && S.ivgr[i-12] ? 100*(S.ivgr[i]/S.ivgr[i-12]-1) : null), borderColor:ouro, backgroundColor:ouro, borderWidth:2.5, pointRadius:0, tension:.3, yAxisID:'y2'}]}, options:o});
    }
    const c2 = document.getElementById('aprChCub');
    if(c2){
      const ipca = idxBCB('ipca');
      const cub = PERKEY.map(k => { const ks = Object.keys(cubMap).filter(x => x <= k).sort(); const v = k === BASE ? cubIni : cubMap[ks[ks.length-1]]; return v ? 100 * v / cubIni : null; });
      const ita = REG.itapema.m2.map(v => v == null ? null : 100 * v / REG.itapema.m2[0]);
      chs.c = new Chart(c2, {type:'line', data:{labels: PERKEY.map(fmtMes), datasets:[
        {label:L('Imóvel em Itapema (FipeZap)','Inmueble en Itapema (FipeZap)'), data: ita, borderColor:ouro, backgroundColor:ouro, borderWidth:3, pointRadius:3, tension:.25},
        {label:L('Custo de construir (CUB/SC)','Costo de construir (CUB/SC)'), data: cub, borderColor:rosa, backgroundColor:rosa, borderWidth:2, pointRadius:3, tension:.25, spanGaps:true},
        {label:L('Inflação (IPCA)','Inflación (IPCA)'), data: ipca, borderColor:cinza, backgroundColor:cinza, borderWidth:2, borderDash:[5,4], pointRadius:0, tension:.25}]}, options: base(v => 'R$ ' + Math.round(v))});
    }
  }

  function calcRenda(){
    const el = document.getElementById('aprRenda'); if(!el) return;
    const v = num(document.getElementById('aprValor').value);
    const linhas = [[L('Hoje','Hoy'), selicHoje], ...anosFocus.filter(a => +a >= anoAtual || anosFocus.length < 3).map(a => [L('Fim de ','Fin de ') + a, F.selic[a]])];
    const m0 = v * (Math.pow(1 + cdiLiqAA(selicHoje), 1/12) - 1);
    el.innerHTML = `<div class="apr-renda">${linhas.map(([n, s]) => { const m = v * (Math.pow(1 + cdiLiqAA(s), 1/12) - 1), dif = m - m0;
      return `<div class="apr-rd"><div class="apr-cl">${n} · Selic ${nf(s)}%</div><div class="apr-cv">${brl(m)}<small>/${L('mês','mes')}</small></div><div class="apr-cn">${dif < -1 ? L('menos ','menos ') + brl(-dif) + L(' por mês que hoje',' por mes que hoy') : L('renda líquida mensal','renta neta mensual')}</div></div>`; }).join('')}</div>`;
  }

  function calcCen(){
    const el = document.getElementById('aprCen'); if(!el) return;
    const v = num(document.getElementById('aprImovel').value), n = +document.getElementById('aprAnos').value;
    const c = cenarios(v, n), mx = Math.max(c.cdi, ...c.linhas.map(l => l.v));
    el.innerHTML = `<div class="apr-cen">${c.linhas.map((l, i) => `<div class="apr-cb ${i===1?'on':''}"><div class="apr-cl">${l.n}<small>${nf(l.r*100,1)}% ${L('ao ano','anual')}</small></div><div class="apr-bar"><i style="width:${(100*l.v/mx).toFixed(1)}%"></i></div><div class="apr-cv">${brlK(l.v)}</div></div>`).join('')}
      <div class="apr-cb apr-cdi"><div class="apr-cl">${L('Mesmo dinheiro no CDI','Mismo dinero en el CDI')}<small>${L('líquido de IR, Selic do Focus','neto de impuesto, Selic del Focus')}</small></div><div class="apr-bar"><i style="width:${(100*c.cdi/mx).toFixed(1)}%"></i></div><div class="apr-cv">${brlK(c.cdi)}</div></div></div>`;
    const memo = document.getElementById('aprMemo');
    let x = v, cdi = v, rows = '';
    for(let k = 1; k <= n; k++){ x *= 1 + valItapAA; cdi *= 1 + cdiLiqAA(selicAno(anoAtual + k - 1));
      rows += `<tr><td>${anoAtual + k - 1}</td><td>${nf(selicAno(anoAtual + k - 1))}%</td><td>${brl(x)}</td><td>${brl(cdi)}</td><td>${brl(x - cdi)}</td></tr>`; }
    memo.innerHTML = `<table class="apr-tb"><thead><tr><th>${L('Ano','Año')}</th><th>Selic</th><th>${L('Imóvel (ritmo atual)','Inmueble (ritmo actual)')}</th><th>${L('CDI líquido','CDI neto')}</th><th>${L('Diferença','Diferencia')}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="apr-fonte">${L(`Imóvel: +${nf(valItapAA*100,1)}% ao ano (FipeZap Itapema). CUB/SC atual ${brl(cubFim)}/m² (+${nf(cubAA*100,1)}% em 12 meses) corrigiria as parcelas da obra na compra na planta.`,`Inmueble: +${nf(valItapAA*100,1)}% anual (FipeZap Itapema). CUB/SC actual ${brl(cubFim)}/m² (+${nf(cubAA*100,1)}% en 12 meses) corregiría las cuotas de obra en la compra en planos.`)}</p>`;
  }

  function ir(i){
    atual = Math.max(0, Math.min(S_.length - 1, i));
    ov.querySelectorAll('.apr-s').forEach((s, k) => { s.classList.toggle('on', k === atual); s.setAttribute('aria-hidden', k !== atual); });
    ov.querySelector('.apr-pg').textContent = `${atual + 1} / ${S_.length}`;
    ov.querySelector('.apr-prog i').style.width = (100 * (atual + 1) / S_.length) + '%';
  }

  function montar(){
    ov = document.createElement('div'); ov.id = 'aprModo'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label', L('Modo apresentação','Modo presentación'));
    ov.innerHTML = `<div class="apr-bar-top"><span class="apr-marca">${L('Investir na Costa Esmeralda','Invertir en la Costa Esmeralda')}</span>
      <span class="apr-pg"></span>
      <button type="button" class="apr-tb-b" id="aprRotB" aria-pressed="false" title="${L('Roteiro do corretor (só você vê quando liga)','Guion del corredor')}">${L('Roteiro','Guion')}</button>
      <button type="button" class="apr-tb-b" onclick="window.abrirGlossario&&abrirGlossario()">${L('Glossário','Glosario')}</button>
      <button type="button" class="apr-tb-b apr-x" aria-label="${L('Sair da apresentação','Salir de la presentación')}">×</button></div>
      <div class="apr-palco">${S_.map(f => f()).join('')}</div>
      <div class="apr-nav"><button type="button" class="apr-ant" aria-label="${L('Anterior','Anterior')}">‹</button><div class="apr-prog"><i></i></div><button type="button" class="apr-prox" aria-label="${L('Próximo','Siguiente')}">›</button></div>`;
    document.body.append(ov);
    if(window.__cidadeTempo){ const lt = ov.querySelector('.apr-lt'); if(lt) window.__cidadeTempo.ligarAbas(lt); }
    ov.querySelector('.apr-x').onclick = sair;
    ov.querySelector('.apr-ant').onclick = () => ir(atual - 1);
    ov.querySelector('.apr-prox').onclick = () => ir(atual + 1);
    ov.querySelector('#aprRotB').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); ov.querySelectorAll('.apr-rot').forEach(r => r.hidden = !on); };
    ['aprValor','aprImovel'].forEach(id => { const el = document.getElementById(id); el.addEventListener('input', () => { fmtIn(el); id === 'aprValor' ? calcRenda() : calcCen(); }); });
    document.getElementById('aprAnos').onchange = calcCen;
    document.getElementById('aprMemoB').onclick = e => { const m = document.getElementById('aprMemo'); m.hidden = !m.hidden; e.currentTarget.textContent = m.hidden ? L('Abrir memória de cálculo','Abrir memoria de cálculo') : L('Fechar memória de cálculo','Cerrar memoria de cálculo'); };
    document.getElementById('aprWa').href = waURL(L('Olá! Vi a apresentação do Investir na Costa Esmeralda e quero conversar sobre uma unidade.','¡Hola! Vi la presentación de Invertir en la Costa Esmeralda y quiero hablar sobre una unidad.'));
    document.getElementById('aprResumo').onclick = resumo;
    let x0 = null; ov.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive:true});
    ov.addEventListener('touchend', e => { if(x0 == null || e.target.closest('input,select,canvas,.apr-tb')) return; const dx = e.changedTouches[0].clientX - x0; if(Math.abs(dx) > 60) ir(atual + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  function entrar(){
    if(!ov) montar();
    ov.hidden = false; document.documentElement.classList.add('apr-aberto');
    calcRenda(); calcCen(); ir(atual); setTimeout(graficos, 60);
    if(ov.requestFullscreen && matchMedia('(pointer:fine)').matches) ov.requestFullscreen().catch(()=>{});
  }
  function sair(){ if(!ov) return; ov.hidden = true; document.documentElement.classList.remove('apr-aberto'); if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); }
  function resumo(){
    document.documentElement.classList.add('apr-print');
    imprimindo = true; graficos();
    const fim = () => { document.documentElement.classList.remove('apr-print'); imprimindo = false; graficos(); removeEventListener('afterprint', fim); };
    addEventListener('afterprint', fim);
    setTimeout(() => window.print(), 150);
  }
  window.abrirApresentacao = entrar;

  document.addEventListener('keydown', e => {
    if(!ov || ov.hidden || e.target.matches('input,select,textarea')) return;
    if(e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' '){ e.preventDefault(); ir(atual + 1); }
    else if(e.key === 'ArrowLeft' || e.key === 'PageUp'){ e.preventDefault(); ir(atual - 1); }
    else if(e.key === 'Escape') sair();
  });

  function iniciar(){
    terminal();
    const tk = document.getElementById('ticker');
    if(tk) new MutationObserver(() => { if(!document.getElementById('termHead')) terminal(); }).observe(tk.parentElement, {childList:true});
    const b = document.createElement('button'); b.type = 'button'; b.className = 'apr-btn no-print';
    b.innerHTML = `<span aria-hidden="true">▶</span> ${L('Modo apresentação','Modo presentación')}`; b.onclick = entrar;
    document.body.append(b);
    if(new URLSearchParams(location.search).get('apresentar') === '1') entrar();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(iniciar, 300)); else setTimeout(iniciar, 300);
})();
