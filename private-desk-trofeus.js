/* Private Desk · Ativos Troféu (04/12/2026) — ambiente separado para o comprador ultra high ticket
   (R$ 25 mil a R$ 70 mil/m² · R$ 8 milhões a R$ 50 milhões+). Acesso: private-desk-trofeus.html
   (ou index.html?perfil=private&ticket=ultra, que redireciona para cá).
   Regras: vocabulário de private banking (nada de "parcelinha", "imperdível", "aluguel"); todo número com fonte ou
   marcado como premissa editável; simulações ilustrativas. Os dados vêm de dados/dados.js e dados/referencias.js.
   O "rastro" das simulações vai junto no pedido de dossiê confidencial (mensagem de WhatsApp que o próprio cliente envia). */
(function(){
  const D = window.DADOS || {}, REFS = window.REFS_DADOS || {};
  const root = document.getElementById('pd'); if(!root || !D.bcb) return;
  const WA = '5547992176060', NOME = 'Santiago Fernandes Costa';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nf = (v, d = 0) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
  const R = v => 'R$ ' + nf(Math.round(v));
  const RM = v => Math.abs(v) >= 1e6 ? 'R$ ' + nf(v / 1e6, v >= 1e7 ? 1 : 2) + ' mi' : R(v);
  const U = v => 'US$ ' + nf(Math.round(v));
  const UM = v => Math.abs(v) >= 1e6 ? 'US$ ' + nf(v / 1e6, 2) + ' mi' : U(v);
  const MES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const fmtMes = k => { const [y, m] = k.split('-'); return MES[+m - 1] + '/' + y; };

  /* ---------- dados ---------- */
  const B = D.bcb, S = B.series;
  const lastIdx = a => { for(let i = a.length - 1; i >= 0; i--) if(a[i] != null) return i; return -1; };
  const [y0, m0] = B.start.split('-').map(Number);
  const mesIdx = i => { const t = y0 * 12 + m0 - 1 + i; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
  let usd = S.usd[lastIdx(S.usd)], usdTxt = `dólar médio de ${fmtMes(mesIdx(lastIdx(S.usd)))} (Banco Central)`;
  const cub = D.cub.serie.at(-1)[1], cubMes = fmtMes(D.cub.serie.at(-1)[0]), cub12 = D.cub.v12m;
  const soja = REFS.soja && REFS.soja.hoje ? REFS.soja.hoje.v : 165, sojaTxt = REFS.soja && REFS.soja.hoje ? `Cepea/Esalq Paranaguá, ${REFS.soja.hoje.data}` : 'premissa';
  const selic = B.selicMeta;
  const INTL = ((REFS.internacionalPrime || {}).itens || []).filter(x => x.conferido && x.ref);
  const bairros = (((REFS.vendaBairros || {}).cidades || {}).Itapema || {}).bairros || {};
  const bVals = Object.values(bairros).filter(b => b.n >= 10).map(b => b.v);
  // dólar ao vivo (PTAX venda), se o Banco Central responder
  fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json').then(r => r.json()).then(j => {
    const v = parseFloat(String(j[0].valor).replace(',', '.')); if(v > 2 && v < 20){ usd = v; usdTxt = `PTAX de ${j[0].data} (Banco Central, ao vivo)`; atualizarTudo(); }
  }).catch(() => {});

  /* ---------- rastro das simulações (vai no pedido de dossiê) ---------- */
  const rastro = {}, mexeu = new Set();   // só vai no pedido o que o cliente de fato simulou

  /* ---------- tela ---------- */
  root.innerHTML = `
  <header class="pd-top"><a class="pd-marca" href="index.html">Investir na Costa Esmeralda</a><span class="pd-sep"></span><span class="pd-k">Private Desk</span>
    <button type="button" class="pd-link" data-dossie>Solicitar dossiê confidencial</button></header>

  <section class="pd-hero">
    <div class="pd-k">Private Desk · Ativos troféu · R$ 25 mil a R$ 70 mil/m²</div>
    <h1>Patrimônio que <em>não se replica</em>.</h1>
    <p class="pd-lead">Primeira linha de frente mar em Porto Belo, Itapema, Praia Brava e Balneário Camboriú, analisada como se analisa um ativo de coleção: escassez física, assinatura, paridade em dólar e o lugar que ele ocupa no patrimônio da família.</p>
    <div class="pd-tick" id="pdTick"></div>
  </section>

  <nav class="pd-nav" aria-label="Seções">${[['p1','Escassez'],['p2','Ativo de coleção'],['p3','Em dólar'],['p4','Liquidez seletiva'],['sim','Engenharia patrimonial'],['ativo','Ativo de referência'],['desk','Private Desk']].map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav>

  <section class="pd-sec" id="p1"><div class="pd-num">I</div><div class="pd-k">Tese de escassez geográfica</div>
    <h2>A primeira linha é finita. A demanda das grandes fortunas, não.</h2>
    <div class="pd-2">
      <div><p>Não existe fábrica de frente mar. Entre Porto Belo e Balneário Camboriú, a faixa à beira da praia tem extensão fixa e grande parte dela já está construída: os poucos terrenos de primeira linha que restam são disputados por incorporadoras, e cada projeto erguido neles é, na prática, a última oportunidade daquele trecho.</p>
        <p>Por isso o mercado separa com nitidez <b>primeira linha</b> e <b>segunda ou terceira quadra</b>: a mesma metragem, a poucos metros, vale outra coisa.</p>
        ${bVals.length ? `<div class="pd-dado"><span>${R(Math.min(...bVals))} a ${R(Math.max(...bVals))}/m²</span>é a amplitude do m² anunciado entre bairros de Itapema, a mesma cidade. <small>${esc((REFS.vendaBairros.fonte || {}).pt || '')}; preço pedido, bairros com 10+ anúncios.</small></div>` : ''}</div>
      <div class="pd-linha" aria-hidden="true">${linhaSVG()}</div>
    </div>
    <table class="pd-tb"><thead><tr><th></th><th>Primeira linha (frente mar)</th><th>Segunda / terceira quadra</th></tr></thead><tbody>
      <tr><td>Vista</td><td>Definitiva: nada pode ser construído à frente</td><td>Depende do que for construído amanhã</td></tr>
      <tr><td>Oferta futura</td><td>Não se renova</td><td>Novos terrenos e lançamentos todos os anos</td></tr>
      <tr><td>Comprador na revenda</td><td>Global e seletivo, paga prêmio por exclusividade</td><td>Mercado amplo, mais sensível a preço</td></tr>
      <tr><td>Referência de preço</td><td>Raridade do ativo</td><td>Custo de construção + terreno</td></tr></tbody></table>
  </section>

  <section class="pd-sec" id="p2"><div class="pd-num">II</div><div class="pd-k">Assinatura e ativo de coleção</div>
    <h2>Por que o preço deixa de seguir o custo de obra.</h2>
    <p>O CUB/SC, custo de construir 1 m² em Santa Catarina, está em <b>${R(cub)}</b> (${cubMes}, Sinduscon). Em um ativo de R$ 25 mil a R$ 70 mil/m², a construção é uma fração pequena do preço: o restante remunera o que não se fabrica.</p>
    <div class="pd-cub"><label>m² do ativo <output id="cubV"></output><input type="range" id="cubR" min="25000" max="70000" step="1000" value="45000"></label>
      <div class="pd-barra"><i id="cubBar"></i><span id="cubTxt"></span></div></div>
    <div class="pd-grid4">${[['Uma residência por andar','Privacidade absoluta: hall, elevador e vista sem vizinho de porta.'],['Sky garage e elevador biométrico','O carro sobe até a residência; acesso só de quem mora.'],['Heliponto homologado e acesso náutico','Mobilidade de quem vive entre cidades: helicóptero, iate, aviação executiva.'],['Assinatura internacional','Arquitetura e interiores com grife global: o projeto vira obra autoral, com público próprio na revenda.']].map(([t, x]) => `<div class="pd-card"><h3>${t}</h3><p>${x}</p></div>`).join('')}</div>
    <p class="pd-nota">Cada atributo só vale se estiver no projeto: ao apresentar um empreendimento, cite apenas o que consta do memorial descritivo.</p>
  </section>

  <section class="pd-sec" id="p3"><div class="pd-num">III</div><div class="pd-k">Paridade em moeda forte</div>
    <h2>O mesmo padrão, por uma fração do preço internacional.</h2>
    <div class="pd-usd"><label>m² no litoral de SC <output id="usdV"></output><input type="range" id="usdR" min="25000" max="70000" step="1000" value="45000"></label>
      <div id="usdBars" class="pd-bars"></div><p class="pd-nota" id="usdNota"></p></div>
  </section>

  <section class="pd-sec" id="p4"><div class="pd-num">IV</div><div class="pd-k">Liquidez seletiva e preservação</div>
    <h2>Não se compra para render aluguel. Compra-se para atravessar gerações.</h2>
    <div class="pd-grid3">
      <div class="pd-card"><h3>Proteção de capital</h3><p>Ativo físico, em praça litorânea consolidada, fora do ciclo das commodities e do mercado financeiro: o patrimônio deixa de depender de um único setor.</p></div>
      <div class="pd-card"><h3>Diversificação em dólar</h3><p>Precificado em reais, comparado em dólar: para quem tem receita ou patrimônio no exterior, o m² de primeira linha em SC está abaixo das praças globais equivalentes.</p></div>
      <div class="pd-card"><h3>Revenda para poucos</h3><p>A liquidez é seletiva, não instantânea: o comprador de um ativo troféu é raro e paga prêmio pela raridade. O prazo é o de quem preserva, não o de quem especula.</p></div>
    </div>
  </section>

  <section class="pd-sec" id="sim"><div class="pd-num">V</div><div class="pd-k">Engenharia patrimonial</div>
    <h2>Quatro estudos, com as suas premissas.</h2>
    <div class="pd-tabs" role="tablist">${[['agro','Mega-agro e grande pecuária'],['barter','Aquisição em safra'],['sucessao','Sucessão: PF × holding'],['espera','Custo da espera']].map(([k, t], i) => `<button type="button" role="tab" data-t="${k}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
    <div id="simBox"></div>
    <p class="pd-nota">Simulações ilustrativas. Dependem de câmbio, preço de commodities, custos operacionais, estrutura societária e tributária e das condições contratuais reais de cada ativo. Decisões sucessórias e tributárias exigem contador e advogado.</p>
  </section>

  <section class="pd-sec" id="ativo"><div class="pd-num">VI</div><div class="pd-k">Ativo de referência · exemplo fictício</div>
    <h2>Aurelia Sovereign Signature</h2>
    <p>Mansões suspensas de frente para o mar, uma por andar. Empreendimento <b>fictício</b>, usado para mostrar como o Private Desk apresenta um ativo deste patamar.</p>
    <div id="ativoBox"></div>
  </section>

  <section class="pd-sec pd-desk" id="desk"><div class="pd-k">Private Desk</div>
    <h2>Atendimento reservado.</h2>
    <p>Um dossiê confidencial com os ativos que atendem ao seu critério, o comparativo em dólar e o estudo patrimonial do seu caso. Sem lista de transmissão, sem insistência.</p>
    <form id="pdForm" class="pd-form" novalidate>
      <label>Nome<input name="nome" autocomplete="name" maxlength="60" required></label>
      <label>WhatsApp<input name="fone" type="tel" autocomplete="tel" maxlength="22" required></label>
      <label>Perfil<select name="perfil" required><option value="">Escolha</option><option>Family office</option><option>Empresário / acionista</option><option>Produtor rural (lavoura)</option><option>Pecuarista</option><option>Investidor internacional</option></select></label>
      <label>Alocação pretendida<select name="faixa" required><option value="">Escolha</option><option>R$ 8 a 15 milhões</option><option>R$ 15 a 30 milhões</option><option>R$ 30 a 50 milhões</option><option>Acima de R$ 50 milhões</option></select></label>
      <label>Preferência<select name="pref"><option>Dossiê por escrito</option><option>Reunião presencial</option><option>Videochamada</option></select></label>
      <label class="pd-ck"><input type="checkbox" name="ok" required> Autorizo o contato reservado pelo WhatsApp sobre este pedido.</label>
      <p class="pd-err" role="alert" hidden></p>
      <button type="submit" class="pd-cta">Solicitar dossiê confidencial</button>
      <p class="pd-nota">Seus dados vão apenas na mensagem que você mesmo envia. Junto seguem os estudos que você simulou nesta página, para a reunião começar do ponto certo.</p>
    </form>
    <div class="pd-ass">${NOME} · consultor patrimonial imobiliário</div>
  </section>
  <footer class="pd-foot">Números com fonte: Banco Central (dólar, Selic), Sinduscon (CUB/SC), Cepea (soja), FipeZap, Knight Frank, Condo Black Book, El Cronista, A Corrida dos Bairros. Simulações ilustrativas, não constituem promessa de rentabilidade. <a href="index.html">Voltar ao site</a></footer>`;

  function linhaSVG(){
    const t = [['Porto Belo', 40], ['Itapema', 140], ['Praia Brava', 250], ['Balneário Camboriú', 330]];
    return `<svg viewBox="0 0 400 300" role="img" aria-label="Esquema: primeira linha de frente mar entre Porto Belo e Balneário Camboriú">
      <defs><linearGradient id="mar" x1="0" x2="1"><stop offset="0" stop-color="#0E1A22"/><stop offset="1" stop-color="#0A0A0B"/></linearGradient></defs>
      <rect x="0" y="0" width="120" height="300" fill="url(#mar)"/>
      <path d="M120 0 C 108 60, 132 110, 116 160 S 128 250, 118 300" stroke="#C5A059" stroke-width="2.2" fill="none"/>
      <path d="M140 0 C 128 60, 152 110, 136 160 S 148 250, 138 300" stroke="rgba(197,160,89,.35)" stroke-width="1" stroke-dasharray="3 4" fill="none"/>
      <path d="M180 0 C 168 60, 192 110, 176 160 S 188 250, 178 300" stroke="rgba(154,154,162,.35)" stroke-width="1" stroke-dasharray="2 6" fill="none"/>
      ${t.map(([n, y]) => `<circle cx="${y < 200 ? 122 : 120}" cy="${y * 0.85 + 10}" r="3.5" fill="#C5A059"/><text x="200" y="${y * 0.85 + 14}" fill="#E9E4D8" font-size="12" font-family="Plus Jakarta Sans">${n}</text>`).join('')}
      <text x="12" y="290" fill="#7E8C96" font-size="10" font-family="Plus Jakarta Sans">mar</text>
      <text x="128" y="20" fill="#C5A059" font-size="9" font-family="Plus Jakarta Sans" transform="rotate(90 128 20)">1ª linha · finita</text>
      <text x="150" y="294" fill="#9A9AA2" font-size="9" font-family="Plus Jakarta Sans">2ª e 3ª quadras →</text></svg>`;
  }

  /* ---------- II: CUB ---------- */
  function cubCalc(){ const v = +$('cubR').value, f = cub / v; $('cubV').textContent = R(v) + '/m²';
    $('cubBar').style.width = (100 * f).toFixed(1) + '%'; $('cubTxt').textContent = `Construção (CUB): ${nf(100 * f, 1)}% do preço · o restante (${nf(100 * (1 - f), 1)}%) é localização, raridade e assinatura`; rastro.colecao = `m² ${R(v)}: CUB = ${nf(100 * f, 1)}% do preço`; }

  /* ---------- III: dólar ---------- */
  function usdCalc(){
    const v = +$('usdR').value, u = v / usd; $('usdV').textContent = `${R(v)}/m² = ${U(u)}/m²`;
    const linhas = [['Litoral de SC (primeira linha)', u, `${R(v)} ÷ ${usdTxt}`, true], ...INTL.map(x => [x.nome, x.ref, x.txt, false])];
    const mx = Math.max(...linhas.map(l => l[1]));
    $('usdBars').innerHTML = linhas.map(([n, val, f, sc]) => `<div class="pd-bar ${sc ? 'sc' : ''}"><div class="pd-bl">${esc(n)}<small>${esc(f)}</small></div><div class="pd-bt"><i style="width:${(100 * val / mx).toFixed(1)}%"></i></div><div class="pd-bv">${U(val)}<small>${sc ? '' : 'SC custa ' + nf(100 * u / val, 0) + '% disto'}</small></div></div>`).join('');
    const mon = INTL.find(x => /M[oô]naco/.test(x.nome));
    $('usdNota').textContent = `Fontes de segmentos diferentes: compare como ordem de grandeza.${mon ? ` Em Mônaco, US$ 1 milhão compra cerca de 16 m²; no litoral de SC, a ${R(v)}/m², compra ${nf(1e6 * usd / v, 0)} m².` : ''} Dubai fica de fora até termos um número com fonte conferida.`;
    rastro.dolar = `m² ${R(v)} = ${U(u)}/m² (${usdTxt})`;
  }

  /* ---------- V: simuladores ---------- */
  const SIM = {agro:{perfil:'lavoura', ha:80000, prod:60, preco:Math.round(soja), margem:18, destino:15, cab:40000, desfrute:25, arrobas:18, precoArroba:310, m2:45000, area:600},
    barter:{ticket:20e6, entrada:20, anos:4, preco:Math.round(soja), dolarVar:0},
    sucessao:{valor:30e6, honor:5, custas:2, anosInv:2, estrut:1.5, baseQuotas:100, anual:60000},
    espera:{total:28, vendidas:12, ritmo:1.2, cob:4, salto:8, m2:52000, area:650}};
  let aba = 'agro';
  const rng = (id, l, min, max, step, v, fmt) => `<label class="pd-rg">${l}<output id="${id}V">${fmt(v)}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const num = (id, l, v, suf) => `<label class="pd-nm">${l}<span><input type="number" id="${id}" value="${v}">${suf || ''}</span></label>`;

  function pintarSim(){
    const s = SIM[aba], box = $('simBox');
    if(aba === 'agro') box.innerHTML = `<div class="pd-sim">
      <div class="pd-ctl"><div class="pd-seg">${[['lavoura','Grande lavoura'],['pecuaria','Grande pecuária'],['mista','Operação mista']].map(([k, t]) => `<button type="button" data-perf="${k}" aria-pressed="${s.perfil === k}">${t}</button>`).join('')}</div>
        ${s.perfil !== 'pecuaria' ? rng('ha','Área de lavoura', 5000, 100000, 1000, s.ha, v => nf(v) + ' ha') + num('prod','Produtividade', s.prod, ' sc/ha') + num('preco','Preço da saca', s.preco, ' R$') : ''}
        ${s.perfil !== 'lavoura' ? rng('cab','Rebanho', 20000, 100000, 1000, s.cab, v => nf(v) + ' cabeças') + num('desfrute','Desfrute anual', s.desfrute, ' %') + num('arrobas','Arrobas por animal', s.arrobas, ' @') + num('precoArroba','Preço da arroba', s.precoArroba, ' R$') : ''}
        ${num('margem','Margem líquida da operação', s.margem, ' %')}
        ${rng('destino','Fatia do excedente para o ativo', 5, 50, 1, s.destino, v => v + '%')}
        ${rng('m2','m² do ativo', 25000, 70000, 1000, s.m2, v => R(v))}${rng('area','Área privativa', 200, 900, 10, s.area, v => v + ' m²')}</div>
      <div class="pd-out" id="simOut"></div></div>`;
    if(aba === 'barter') box.innerHTML = `<div class="pd-sim"><div class="pd-ctl">
        ${rng('ticket','Valor do ativo', 8e6, 50e6, 5e5, s.ticket, RM)}${rng('entrada','Entrada', 10, 50, 5, s.entrada, v => v + '%')}
        ${rng('anos','Parcelas anuais na colheita', 2, 6, 1, s.anos, v => v + ' safras')}${num('preco','Preço da saca hoje', s.preco, ' R$')}
        ${rng('dolarVar','Se a soja variar', -30, 30, 5, s.dolarVar, v => (v > 0 ? '+' : '') + v + '%')}</div><div class="pd-out" id="simOut"></div></div>`;
    if(aba === 'sucessao') box.innerHTML = `<div class="pd-sim"><div class="pd-ctl">
        ${rng('valor','Valor do patrimônio imobiliário', 10e6, 70e6, 1e6, s.valor, RM)}
        ${num('honor','Honorários de inventário', s.honor, ' %')}${num('custas','Custas e emolumentos', s.custas, ' %')}${num('anosInv','Duração do inventário', s.anosInv, ' anos')}
        ${num('estrut','Estruturação da holding (uma vez)', s.estrut, ' %')}${num('baseQuotas','Base do ITCMD na doação de quotas', s.baseQuotas, ' % do valor')}${num('anual','Manutenção anual da holding', s.anual, ' R$')}</div><div class="pd-out" id="simOut"></div></div>`;
    if(aba === 'espera') box.innerHTML = `<div class="pd-sim"><div class="pd-ctl">
        ${rng('total','Residências na torre', 20, 35, 1, s.total, v => v)}${rng('vendidas','Já comercializadas', 0, 30, 1, s.vendidas, v => v)}
        ${num('ritmo','Ritmo de comercialização', s.ritmo, ' por mês')}${num('cob','Coberturas / andares 360°', s.cob, '')}
        ${num('salto','Reajuste na troca de fase da obra', s.salto, ' %')}${rng('m2','m² hoje', 25000, 70000, 1000, s.m2, R)}${rng('area','Área da residência', 300, 900, 10, s.area, v => v + ' m²')}</div><div class="pd-out" id="simOut"></div></div>`;
    box.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { mexeu.add(({agro:'agro', barter:'safra', sucessao:'sucessao', espera:'espera'})[aba]); const v = +i.value; SIM[aba][i.id] = v; const o = $(i.id + 'V'); if(o){ const lab = i.closest('label'); o.textContent = fmtDe(i.id, v); } calcular(); }));
    box.querySelectorAll('[data-perf]').forEach(b => b.onclick = () => { SIM.agro.perfil = b.dataset.perf; mexeu.add('agro'); pintarSim(); });
    calcular();
  }
  const fmtDe = (id, v) => ({ha: nf(v) + ' ha', cab: nf(v) + ' cabeças', destino: v + '%', m2: R(v), area: v + ' m²', ticket: RM(v), entrada: v + '%', anos: v + ' safras', dolarVar: (v > 0 ? '+' : '') + v + '%', valor: RM(v), total: v, vendidas: v})[id] ?? v;

  // ITCMD de SC, progressivo (Lei 13.136/2004, art. 9º; faixa de 8% revogada pela Lei 19.053/2024)
  const itcmd = base => { let t = 0, ini = 0; for(const [teto, a] of [[20000,.01],[50000,.03],[150000,.05],[Infinity,.07]]){ if(base > ini) t += (Math.min(base, teto) - ini) * a; ini = teto; } return t; };

  function calcular(){
    const s = SIM[aba], out = $('simOut'); if(!out) return;
    if(aba === 'agro'){
      const lav = s.perfil !== 'pecuaria' ? s.ha * s.prod * s.preco : 0;
      const pec = s.perfil !== 'lavoura' ? s.cab * (s.desfrute / 100) * s.arrobas * s.precoArroba : 0;
      const receita = lav + pec, exced = receita * s.margem / 100, aporte = exced * s.destino / 100;
      const ativo = s.m2 * s.area, anos = aporte > 0 ? ativo / aporte : Infinity;
      const sacas = ativo / s.preco;
      out.innerHTML = `${kv([['Receita bruta estimada', RM(receita), 'por ano'], ['Excedente líquido', RM(exced), `${s.margem}% de margem · não é capital de giro`], ['Aporte anual no ativo', RM(aporte), `${s.destino}% do excedente`], ['Ativo-alvo', RM(ativo), `${UM(ativo / usd)} · ${s.area} m² a ${R(s.m2)}`]])}
        <div class="pd-frac"><div class="pd-k">Fração do excedente</div><div class="pd-fbar"><i style="width:${Math.min(100, s.destino)}%"></i><span>ativo ${s.destino}%</span><b>${100 - s.destino}% segue na operação</b></div></div>
        <div class="pd-big">${isFinite(anos) ? (anos <= 1 ? 'Quitado com o excedente de <em>uma safra</em>.' : `Quitado em <em>${nf(anos, 1)} ciclos</em> de excedente, sem tocar no caixa operacional.`) : 'Ajuste os parâmetros.'}</div>
        <div class="pd-2c"><div><div class="pd-k">Antes</div><p>100% do patrimônio exposto a clima, preço de commodity, logística e risco setorial.</p></div><div><div class="pd-k">Depois</div><p>Uma fração convertida em imóvel físico em praça litorânea consolidada, com valorização própria e base para a família fora do calendário de safra e manejo.</p></div></div>
        <p class="pd-nota">O ativo equivale a ${nf(sacas)} sacas (${sojaTxt}${s.preco !== Math.round(soja) ? ', preço ajustado' : ''}). Preço da arroba e produtividade são premissas: ajuste aos números da sua operação.</p>`;
      rastro.agro = `${s.perfil}: ${s.perfil !== 'pecuaria' ? nf(s.ha) + ' ha, ' : ''}${s.perfil !== 'lavoura' ? nf(s.cab) + ' cabeças, ' : ''}excedente ${RM(exced)}, ${s.destino}% → ${RM(aporte)}/ano; ativo ${RM(ativo)} (${s.area} m² a ${R(s.m2)})`;
    }
    if(aba === 'barter'){
      const ent = s.ticket * s.entrada / 100, parc = (s.ticket - ent) / s.anos, p = s.preco * (1 + s.dolarVar / 100);
      const sc = parc / s.preco, scVar = parc / p;
      out.innerHTML = `${kv([['Entrada', RM(ent), `${s.entrada}%`], ['Parcela por colheita', RM(parc), `${s.anos} safras`], ['Em sacas, hoje', nf(sc) + ' sc', `a ${R(s.preco)}/saca`], ['Ativo em dólar', UM(s.ticket / usd), usdTxt]])}
        <div class="pd-big">${s.dolarVar === 0 ? `Cada colheita entrega <em>${nf(sc)} sacas</em>. Mova o controle para ver o efeito de uma alta ou queda da soja.` : `Se a soja ${s.dolarVar > 0 ? 'subir' : 'cair'} ${Math.abs(s.dolarVar)}%, cada parcela passa a custar <em>${nf(scVar)} sacas</em> (${scVar < sc ? 'menos' : 'mais'} ${nf(Math.abs(sc - scVar))} por colheita).`}</div>
        <p class="pd-nota">Parcelas fixas em reais, pagas no calendário da colheita. Condição de pagamento em safra depende de cada incorporadora: confirmar por empreendimento. Barter (pagamento em grão) exige contrato específico.</p>`;
      rastro.safra = `ativo ${RM(s.ticket)}, entrada ${s.entrada}%, ${s.anos} parcelas de ${RM(parc)} (${nf(sc)} sc)`;
    }
    if(aba === 'sucessao'){
      const v = s.valor, it = itcmd(v), pf = it + v * (s.honor + s.custas) / 100;
      const hIt = itcmd(v * s.baseQuotas / 100), hold = hIt + v * s.estrut / 100 + s.anual * 10;
      const eco = pf - hold;
      out.innerHTML = `${kv([['Inventário na pessoa física', RM(pf), `ITCMD ${RM(it)} + honorários e custas`], ['Holding familiar (10 anos)', RM(hold), `ITCMD na doação de quotas ${RM(hIt)} + estruturação + manutenção`], [eco >= 0 ? 'Diferença estimada' : 'Holding custa mais', RM(Math.abs(eco)), eco >= 0 ? 'a favor da holding' : 'com estas premissas'], ['Tempo', `${s.anosInv} anos × imediato`, 'inventário × doação planejada em vida']])}
        <div class="pd-big">${eco >= 0 ? `Com estas premissas, a holding preserva <em>${RM(eco)}</em> e evita ${s.anosInv} anos de patrimônio parado em inventário.` : 'Com estas premissas, a economia vem do tempo e da governança, não do imposto.'}</div>
        <p class="pd-nota">ITCMD de SC progressivo até 7% (Lei 13.136/2004; faixa de 8% revogada pela Lei 19.053/2024). A Reforma Tributária (EC 132/2023) tende a levar a base das quotas ao valor de mercado: por isso a base começa em 100% e você ajusta. Proteção patrimonial e cláusulas (usufruto, incomunicabilidade) dependem do contrato social. Sempre com contador e advogado.</p>`;
      rastro.sucessao = `patrimônio ${RM(v)}: PF ${RM(pf)} × holding ${RM(hold)} (base quotas ${s.baseQuotas}%)`;
    }
    if(aba === 'espera'){
      const disp = Math.max(0, s.total - s.vendidas), daqui = Math.max(0, disp - s.ritmo * 12);
      const cobHoje = Math.min(s.cob, disp), cob12 = Math.max(0, Math.round(cobHoje - s.ritmo * 12 * 2 * (s.cob / Math.max(1, s.total))));
      const m2_12 = s.m2 * (1 + cub12 / 100) * (1 + s.salto / 100), dif = (m2_12 - s.m2) * s.area;
      out.innerHTML = `${kv([['Disponíveis hoje', nf(disp), `de ${s.total} residências`], ['Em 12 meses', nf(Math.round(daqui)), `ao ritmo de ${nf(s.ritmo, 1)}/mês`], ['Coberturas / 360°', `${cobHoje} → ${cob12}`, 'as primeiras a sair'], ['m² em 12 meses', R(m2_12), `CUB +${nf(cub12, 1)}% e troca de fase +${s.salto}%`]])}
        <div class="pd-big">Esperar 12 meses custa <em>${RM(dif)}</em> na mesma residência${daqui < 1 ? ', se ainda houver alguma' : ''}. E as ${cobHoje - cob12 > 0 ? cobHoje - cob12 + ' coberturas que saírem não voltam ao mercado' : 'unidades icônicas não voltam ao mercado'}.</div>
        <p class="pd-nota">Ilustrativo: ritmo, coberturas e reajuste de fase são premissas do empreendimento. Coberturas consideradas duas vezes mais procuradas que a média. CUB/SC ${cubMes} (Sinduscon).</p>`;
      rastro.espera = `torre ${s.total} un., ${disp} disponíveis; 12 meses: ${R(s.m2)} → ${R(m2_12)}/m², +${RM(dif)} na residência de ${s.area} m²`;
    }
  }
  const kv = arr => `<div class="pd-kv">${arr.map(([l, v, n]) => `<div><div class="pd-kl">${l}</div><div class="pd-kvv">${v}</div><div class="pd-kn">${n}</div></div>`).join('')}</div>`;

  /* ---------- VI: ativo de referência (fictício) ---------- */
  function ativo(){
    const tip = [['Residência 480', 480, 42000, 'andares 12 a 18'], ['Residência 620', 620, 52000, 'andares 19 a 25'], ['Residência 720', 720, 60000, 'andares 26 a 30, vista 360°'], ['Penthouse 850', 850, 68000, 'cobertura duplex, piscina suspensa']];
    $('ativoBox').innerHTML = `<div class="pd-ficha"><div class="pd-kv">${[['Residências','28','uma por andar'],['Área','480 a 850 m²','privativos'],['m²','R$ 42 a 68 mil',`${U(42000 / usd)} a ${U(68000 / usd)}`],['Tickets','R$ 20 a 58 mi','à vista, valores de exemplo']].map(([l, v, n]) => `<div><div class="pd-kl">${l}</div><div class="pd-kvv">${v}</div><div class="pd-kn">${n}</div></div>`).join('')}</div>
      <table class="pd-tb"><thead><tr><th>Tipologia</th><th>Área</th><th>m²</th><th>Valor</th><th>Em dólar</th><th></th></tr></thead><tbody>
      ${tip.map(([n, a, m, o]) => `<tr><td>${n}</td><td>${a} m²</td><td>${R(m)}</td><td>${RM(a * m)}</td><td>${UM(a * m / usd)}</td><td class="pd-o">${o}</td></tr>`).join('')}</tbody></table>
      <ul class="pd-lista"><li>Uma residência por andar, hall e elevador privativos com acesso biométrico</li><li>Sky garage: o carro sobe até a residência</li><li>Heliponto homologado e acesso náutico</li><li>Assinatura de arquitetura e interiores internacional</li></ul>
      <p class="pd-nota">Exemplo fictício para demonstração. Nenhum dado se refere a empreendimento real.</p></div>`;
  }

  function tick(){ $('pdTick').innerHTML = [['Dólar', 'R$ ' + nf(usd, 4), usdTxt], ['CUB/SC', R(cub) + '/m²', cubMes], ['Selic', nf(selic, 2) + '%', 'Copom'], ['Soja', R(soja) + '/sc', sojaTxt]].map(([l, v, n]) => `<div><span>${l}</span><b>${v}</b><small>${esc(n)}</small></div>`).join(''); }
  function atualizarTudo(){ tick(); cubCalc(); usdCalc(); calcular(); ativo(); }

  /* ---------- dossiê confidencial ---------- */
  function enviar(e){
    e.preventDefault(); const f = e.target, v = n => String(f.elements[n].value || '').replace(/[<>"'`\\]/g, '').trim().slice(0, 80), err = f.querySelector('.pd-err');
    const fone = v('fone').replace(/[^\d+]/g, '');
    const falta = !v('nome') ? 'Informe o seu nome.' : fone.replace(/\D/g, '').length < 10 ? 'Confira o WhatsApp com DDD.' : !v('perfil') ? 'Escolha o perfil.' : !v('faixa') ? 'Escolha a alocação pretendida.' : !f.elements.ok.checked ? 'Marque a autorização de contato.' : '';
    if(falta){ err.textContent = falta; err.hidden = false; return; } err.hidden = true;
    let origem = ''; try{ const o = JSON.parse(sessionStorage.getItem('origemVisita') || 'null'); if(o) origem = [o.utm_source, o.utm_campaign, o.praca, o.utm_content].filter(Boolean).join(' · '); }catch{}
    const est = Object.entries(rastro).filter(([k]) => mexeu.has(k)).map(([k, t]) => `• ${({colecao:'Ativo de coleção', dolar:'Paridade em dólar', agro:'Mega-agro/pecuária', safra:'Aquisição em safra', sucessao:'Sucessão', espera:'Custo da espera'})[k]}: ${t}`);
    const msg = ['Private Desk · pedido de dossiê confidencial', '', `Nome: ${v('nome')}`, `WhatsApp: ${fone}`, `Perfil: ${v('perfil')}`, `Alocação: ${v('faixa')}`, `Preferência: ${v('pref')}`,
      ...(est.length ? ['', 'Estudos simulados:', ...est] : []), '', `(origem: ${origem || 'Private Desk, acesso direto'})`].join('\n');
    if(window.eventoSite) window.eventoSite('lead', {content_name: 'private-desk', faixa: v('faixa').replace(/\D+/g, '-')});
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    f.innerHTML = `<div class="pd-ok"><div class="pd-k">Pedido registrado</div><h3>Sua mensagem abriu no WhatsApp.</h3><p>Basta enviar. O dossiê segue em até um dia útil.</p><a class="pd-cta" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Abrir o WhatsApp</a></div>`;
  }

  /* ---------- ligar ---------- */
  $('cubR').oninput = () => { mexeu.add('colecao'); cubCalc(); }; $('usdR').oninput = () => { mexeu.add('dolar'); usdCalc(); };
  root.querySelectorAll('.pd-tabs [data-t]').forEach(b => b.onclick = () => { aba = b.dataset.t; root.querySelectorAll('.pd-tabs [data-t]').forEach(x => x.setAttribute('aria-selected', x === b)); mexeu.add(({agro:'agro', barter:'safra', sucessao:'sucessao', espera:'espera'})[aba]); pintarSim(); });
  root.addEventListener('click', e => { if(e.target.closest('[data-dossie]')){ e.preventDefault(); $('desk').scrollIntoView({behavior:'smooth'}); } });
  $('pdForm').addEventListener('submit', enviar);
  pintarSim(); atualizarTudo();
  if(window.eventoSite) window.eventoSite('view', {content_name: 'private-desk'});
  window.__privateDesk = {SIM, rastro, calcular, itcmd};
})();
