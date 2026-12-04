/* Montar campanha (Área restrita, 04/12/2026): plano completo de tráfego pago para a Meta, pronto para copiar.
   Praça (geolocalização) + perfil (até R$ 3 mi ou Private R$ 3 mi+) + orçamento -> campanha, 4 conjuntos de anúncios
   (frio com interesses, frio aberto, semelhante, remarketing), copies com 3 gatilhos (oportunidade, escassez, retorno)
   em PT/ES com os números do site, links rastreáveis (?analise=1&utm_...) e exportação em planilha.
   Princípios: número sempre com fonte; escassez só a estrutural (orla finita, reajuste da tabela) ou a confirmada pelo
   Santiago; nada de "rentabilidade garantida". Nada é enviado à Meta daqui: o corretor copia e monta no Gerenciador. */
(function(){
  const box = document.getElementById('montarBox'), modo = document.getElementById('corrModo'), area = document.getElementById('areaCorretor');
  if(!box || !modo || !area || typeof renderCorretor !== 'function') return;
  const URL_SITE = 'https://santiagofcosta-spec.github.io/investir-costa-esmeralda/';
  const ativo = () => modo.querySelector('[data-modo="montar"]')?.getAttribute('aria-pressed') === 'true';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nf = (v, d = 1) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
  const nfES = (v, d = 1) => Number(v).toLocaleString('es-PY', {minimumFractionDigits: d, maximumFractionDigits: d});

  /* ---------- praças (geolocalização por cidade + raio; as 3 conferidas têm pinos de bairro na aba "Campanhas por praça") ---------- */
  const PRACAS = [
    {id:'costa', nome:'Costa Esmeralda e vizinhas', idioma:['pt'], conferida:false,
      quem:'Quem já conhece o litoral: empresários e profissionais de BC, Itajaí, Brusque, Blumenau, Joinville e Florianópolis.',
      locais:[['Balneário Camboriú (SC)',-26.9906,-48.6348,8],['Itapema (SC)',-27.0903,-48.6114,6],['Itajaí (SC)',-26.9078,-48.6619,8],['Brusque (SC)',-27.0977,-48.9107,8],
              ['Blumenau (SC)',-26.9194,-49.0661,10],['Joinville (SC)',-26.3045,-48.8487,12],['Florianópolis (SC)',-27.5954,-48.548,12]],
      gancho:'quem mora perto e já sabe quanto a região subiu'},
    {id:'sul', nome:'Capitais do Sul (Curitiba e Porto Alegre)', idioma:['pt'], conferida:false,
      quem:'Famílias de alta renda que já veraneiam em SC e querem imóvel que renda no resto do ano.',
      locais:[['Curitiba (PR)',-25.4284,-49.2733,15],['Porto Alegre (RS)',-30.0346,-51.2177,15]],
      gancho:'quem desce a serra todo verão'},
    {id:'sp', nome:'São Paulo (capital)', idioma:['pt'], conferida:false,
      quem:'Investidores paulistas que comparam o litoral de SC com o litoral norte e o interior de SP.',
      locais:[['São Paulo (SP)',-23.5505,-46.6333,20]],
      gancho:'quem compara com o m² de São Paulo'},
    {id:'agro', nome:'Polos do agro (MT, GO, PR, SC)', idioma:['pt'], conferida:false,
      quem:'Produtores e empresas do agro: pagamento na safra, proteção do lucro da fazenda em imóvel no litoral.',
      locais:[['Sorriso (MT)',-12.5425,-55.7211,25],['Lucas do Rio Verde (MT)',-13.0588,-55.9042,25],['Rio Verde (GO)',-17.7923,-50.9192,25],
              ['Cascavel (PR)',-24.9555,-53.4552,20],['Maringá (PR)',-23.4205,-51.9333,20],['Chapecó (SC)',-27.1004,-52.6152,20]],
      gancho:'quem pensa em sacas'},
    {id:'foz', nome:'Foz do Iguaçu + Ciudad del Este', idioma:['pt','es'], conferida:true,
      quem:'Empresários, médicos e comerciantes da fronteira, em português e espanhol.',
      locais:[['Foz do Iguaçu (PR)',-25.5163,-54.5854,10],['Ciudad del Este (PY)',-25.5097,-54.6111,10]],
      gancho:'quem está a uma viagem de carro do litoral'},
    {id:'asuncion', nome:'Asunción · Luque · Lambaré', idioma:['es'], conferida:true,
      quem:'Familias de alta renta que veranean en Brasil.',
      locais:[['Asunción (PY)',-25.2637,-57.5759,12]],
      gancho:'quien veranea en Brasil'},
    {id:'bh', nome:'Belo Horizonte + Nova Lima', idioma:['pt'], conferida:true,
      quem:'Profissionais liberais e executivos que já passam férias em SC.',
      locais:[['Belo Horizonte (MG)',-19.9167,-43.9345,12],['Nova Lima (MG)',-19.9858,-43.8465,8]],
      gancho:'mineiro que já escolheu SC'}
  ];

  /* ---------- interesses (nomes como aparecem na Meta; ela muda a lista: confira na hora de montar) ---------- */
  const INTERESSES = {
    invest: ['Investimento imobiliário','Imóveis','Investimentos','Mercado financeiro','Planejamento financeiro','Viagens de praia'],
    private: ['Iate','Golfe','Hipismo','Aviação executiva','Vinho','Viagens de luxo','Porsche','Rolex'],
    agro: ['Agronegócio','Agricultura','Soja','Máquinas agrícolas','Pecuária'],
    comportamentos: ['Viajantes frequentes','Viajantes internacionais frequentes','Administradores de páginas de negócios']
  };

  /* ---------- números do site (sempre com fonte) ---------- */
  function numeros(){
    const it = REG.itapema.m2, i0 = it[0], iF = it[it.length - 1];
    const valIt = 100 * (iF / i0 - 1);
    const cdi = 100 * (acum('cdi', mi(BASE), at('cdi', LASTKEY)) - 1);
    const F = D.focus || null, anosF = F ? Object.keys(F.selic).filter(a => /^\d{4}$/.test(a)).sort() : [];
    const anoQueda = anosF.find(a => +a >= new Date().getFullYear() + 2) || anosF[anosF.length - 1];
    return { valIt, cdi, m2It: iF, mes: fmtMes(LASTKEY), cub12: CUB.v12m, cubMes: fmtMes(cubFimKey), selic: D.bcb.selicMeta,
      focusAno: anoQueda, focusSelic: F && anoQueda ? F.selic[anoQueda] : null, vendas: vendasPB(true), perPB: PER_PB.ptCurto, perPBes: PER_PB.esCurto };
  }

  /* ---------- copies ---------- */
  function copies(p, perfil, n){
    const priv = perfil === 'private', agro = p.id === 'agro';
    const cta = 'Solicite sua análise personalizada', ctaES = 'Solicite su análisis personalizado';
    const PT = [
      {g:'oportunidade', v:1, titulo: priv ? 'O juro vai cair. O m² frente mar, não.' : 'Juro alto hoje, imóvel na planta amanhã?',
        texto: `A Selic está em ${nf(n.selic,2)}% e o mercado (Boletim Focus) espera ${n.focusSelic != null ? nf(n.focusSelic,2) + '% no fim de ' + n.focusAno : 'queda nos próximos anos'}. Quando a renda fixa rende menos, o imóvel bem localizado costuma ganhar procura. ${agro ? 'Dá para pagar no ritmo da safra.' : 'Na planta, você entra pelo preço de hoje.'}\n\n${cta}: a conta feita para o seu caso, com o valor real e o comparativo com o CDI.`,
        fonte:'Banco Central (Selic e Boletim Focus)'},
      {g:'oportunidade', v:2, titulo: agro ? 'Proteja o lucro da safra no litoral de SC' : `Porto Belo vendeu ${n.vendas} em um semestre`,
        texto: agro ? `Parcelas em março e setembro, no calendário da colheita, convertidas em sacas. O lucro da fazenda vira patrimônio líquido na Costa Esmeralda, a região de m² mais valorizado de SC.\n\n${cta}.`
          : `${n.vendas} em imóveis novos em Porto Belo no ${n.perPB} (DWV). A Costa Esmeralda virou destino de quem investe em SC: Porto Belo, Itapema e Bombinhas.\n\n${cta}: veja quais unidades fazem sentido para o seu objetivo.`,
        fonte: agro ? 'condição de pagamento na safra (confirmar por empreendimento)' : `DWV, ${n.perPB}`},
      {g:'escassez', v:1, titulo: priv ? 'Frente mar absoluta não se fabrica' : 'A orla é finita. A procura, não.',
        texto: `A orla da Costa Esmeralda tem tamanho fixo: não dá para criar mais frente mar. Por isso cada lançamento de frente para o mar é um ativo que não se repete. ${priv ? 'Coberturas e unidades de 1 por andar são as primeiras a sair.' : 'As melhores vistas saem primeiro.'}\n\n${cta} e veja o que ainda está disponível.`,
        fonte:'escassez estrutural (geografia). Nunca escreva "últimas unidades" sem confirmar no espelho de vendas.'},
      {g:'escassez', v:2, titulo:'O preço da tabela de hoje tem data para mudar',
        texto: `O custo de construir em SC (CUB/SC) subiu ${nf(n.cub12)}% em 12 meses, até ${n.cubMes}. Na planta, as parcelas e as próximas tabelas acompanham esse custo. Quem decide antes entra pelo valor atual.\n\n${cta}.`,
        fonte:`Sinduscon (CUB/SC ${n.cubMes})`},
      {g:'retorno', v:1, titulo: `O m² de Itapema subiu ${nf(n.valIt,0)}% desde 2020`,
        texto: `Quem comprou em Itapema em dez/2020 viu o m² subir ${nf(n.valIt,0)}% (FipeZap), contra ${nf(n.cdi,0)}% do CDI no mesmo período, até ${n.mes}. E isso sem contar o aluguel.\n\n${cta}: a mesma conta, com o imóvel que você está olhando.`,
        fonte:`FipeZap (Itapema) e Banco Central (CDI), dez/2020 a ${n.mes}. Histórico não garante resultado futuro.`},
      {g:'retorno', v:2, titulo: priv ? 'Patrimônio que rende e se protege' : 'Valorização + renda de temporada',
        texto: priv ? `Imóvel de alto padrão na Costa Esmeralda: valorização do m² (FipeZap), renda de temporada e planejamento sucessório (holding). Tudo numa análise só, com números de fonte oficial.\n\n${cta}, reservada e sem compromisso.`
          : `Imóvel no litoral de SC rende duas vezes: a valorização do m² e o aluguel de temporada no verão. Veja a simulação com os números da região, lado a lado com a renda fixa.\n\n${cta}.`,
        fonte:'simulação ilustrativa do site, premissas à vista'}
    ];
    const ES = [
      {g:'oportunidade', v:1, titulo: priv ? 'El interés va a bajar. El m² frente al mar, no.' : 'Departamento frente al mar en Brasil, al precio de hoy',
        texto: `La tasa Selic está en ${nfES(n.selic,2)}% y el mercado (Boletín Focus) espera ${n.focusSelic != null ? nfES(n.focusSelic,2) + '% a fines de ' + n.focusAno : 'una baja en los próximos años'}. Cuando la renta fija rinde menos, el inmueble bien ubicado suele ganar demanda.\n\n${ctaES}: la cuenta hecha para su caso, con el valor real.`,
        fonte:'Banco Central de Brasil (Selic y Boletín Focus)'},
      {g:'escassez', v:1, titulo:'La costa es finita. La demanda, no.',
        texto: `La costa de la Costa Esmeralda (Santa Catarina, Brasil) tiene un tamaño fijo: no se puede crear más frente al mar. Por eso cada lanzamiento frente al mar es un activo que no se repite.\n\n${ctaES} y vea lo que todavía está disponible.`,
        fonte:'escasez estructural (geografía)'},
      {g:'retorno', v:1, titulo: `El m² en Itapema subió ${nfES(n.valIt,0)}% desde 2020`,
        texto: `Quien compró en Itapema en dic/2020 vio +${nfES(n.valIt,0)}% en el m² (FipeZap) contra +${nfES(n.cdi,0)}% del CDI en el mismo período. Sin contar el alquiler de temporada.\n\n${ctaES}.`,
        fonte:`FipeZap (Itapema) y Banco Central (CDI), dic/2020 a ${n.mes}. El historial no garantiza el futuro.`}
    ];
    return [...(p.idioma.includes('pt') ? PT.map(c => ({...c, lang:'pt'})) : []), ...(p.idioma.includes('es') ? ES.map(c => ({...c, lang:'es'})) : [])];
  }

  /* ---------- plano ---------- */
  let st = {praca:'costa', perfil:'invest', diaria:150, vista:'campanha'};
  const mesTag = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2,'0') + d.getFullYear(); };
  const link = (p, conj, c) => URL_SITE + '?' + new URLSearchParams({analise:'1', utm_source:'meta', utm_medium:'pago',
    utm_campaign:`${p.id}-${st.perfil}-${mesTag()}`, utm_content:`${conj}-${c.g}-v${c.v}${c.lang === 'es' ? '-es' : ''}`, praca:p.id, ...(st.perfil === 'private' ? {perfil:'private'} : {}), ...(c.lang === 'es' ? {lang:'es'} : {})}).toString();

  function conjuntos(p){
    const priv = st.perfil === 'private', agro = p.id === 'agro';
    const ints = [...(agro ? INTERESSES.agro : []), ...(priv ? INTERESSES.private : INTERESSES.invest)];
    const idade = priv ? '40 a 65+' : '32 a 65+';
    return [
      {id:'c1', nome:'C1 · Frio · região + interesses', pct:35, quem:`Pessoas que moram nos locais da praça, ${idade} anos, com pelo menos um destes interesses: ${ints.join(', ')}. Comportamento: ${INTERESSES.comportamentos.slice(0, 2).join(', ')}.`,
        obs:'Público principal. Se ficar menor que ~200 mil pessoas, aumente o raio.'},
      {id:'c2', nome:'C2 · Frio · região aberta (Advantage+)', pct:25, quem:`Mesmos locais e idade, SEM interesses: o algoritmo da Meta procura quem converte, guiado pelo evento Lead do Pixel.`,
        obs:'Costuma baratear o lead depois de ~2 semanas. Compare com o C1 e mantenha o melhor.'},
      {id:'c3', nome:'C3 · Semelhante (1–3%) aos leads', pct:15, quem:'Público semelhante criado a partir de quem pediu a análise (evento Lead) ou da sua lista de clientes, no país da praça.',
        obs:'Só ligue quando houver 100+ leads (ou lista de clientes). Até lá, divida estes 15% entre C1 e C2.'},
      {id:'c4', nome:'C4 · Remarketing 30 dias', pct:25, quem:'Visitou o site nos últimos 30 dias (Pixel), assistiu 50%+ dos seus vídeos ou interagiu com o seu Instagram em 90 dias. EXCLUIR quem já pediu a análise (Lead).',
        obs:'Use as copies de retorno e escassez: essa pessoa já conhece a região.'}
    ];
  }

  function plano(){
    const p = PRACAS.find(x => x.id === st.praca), n = numeros(), cs = conjuntos(p), cps = copies(p, st.perfil, n);
    const cfg = window.RASTREIO_CONFIG || {}, pixel = /^\d{8,20}$/.test(String(cfg.metaPixel || ''));
    const creci = (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.creci) || '';
    const nomeCamp = `SFC | ${p.nome} | ${st.perfil === 'private' ? 'Private R$3mi+' : 'Investidor'} | Leads | ${mesTag().slice(0,2)}/${mesTag().slice(2)}`;
    const mapaConj = {oportunidade:['c1','c2','c3'], escassez:['c4','c1'], retorno:['c4','c2','c3']};
    return {p, n, cs, cps, pixel, creci, nomeCamp, mapaConj};
  }

  function textoPlano(P){
    const L1 = [];
    L1.push(`CAMPANHA: ${P.nomeCamp}`, `Objetivo: Cadastros (Leads) · conversão no site · evento Lead`, `Orçamento: R$ ${st.diaria}/dia (≈ R$ ${(st.diaria*30).toLocaleString('pt-BR')}/mês)`, `Posicionamentos: Reels, Stories e Feed (Instagram e Facebook)`, '');
    P.cs.forEach(c => { L1.push(`${c.nome} · R$ ${Math.round(st.diaria*c.pct/100)}/dia (${c.pct}%)`, `  Locais: ${P.p.locais.map(l => `${l[0]} +${l[3]} km`).join('; ')}`, `  Público: ${c.quem}`, `  Obs.: ${c.obs}`, ''); });
    L1.push('ANÚNCIOS');
    P.cps.forEach(c => { L1.push(`[${c.g} v${c.v} · ${c.lang.toUpperCase()}] conjuntos ${P.mapaConj[c.g].join(', ').toUpperCase()}`, `Título: ${c.titulo}`, `Texto: ${c.texto}`, `Botão: ${c.lang === 'es' ? 'Más información' : 'Saiba mais'}`, `Link: ${link(P.p, P.mapaConj[c.g][0], c)}`, `Fonte do número: ${c.fonte}`, ''); });
    return L1.join('\n');
  }
  function csv(P){
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const linhas = [['Campanha','Conjunto','Anúncio','Idioma','Título','Texto','Botão','Link','Fonte'].map(q).join(';')];
    P.cps.forEach(c => P.mapaConj[c.g].forEach(cj => { const nomeC = P.cs.find(x => x.id === cj).nome;
      linhas.push([P.nomeCamp, nomeC, `${c.g} v${c.v} · 9x16`, c.lang.toUpperCase(), c.titulo, c.texto, c.lang === 'es' ? 'Más información' : 'Saiba mais', link(P.p, cj, c), c.fonte].map(q).join(';')); }));
    return '﻿' + linhas.join('\r\n');
  }

  function pintar(){
    const P = plano(), p = P.p;
    const alertas = [];
    if(!P.pixel) alertas.push('<b>Pixel desligado.</b> Sem ele a Meta não sabe quem pediu a análise: o objetivo "Cadastros" não otimiza e o remarketing (C4) não funciona. Crie o Pixel no Gerenciador de Eventos e coloque o número em <code>rastreio-config.js</code>. Até lá, rode o objetivo "Tráfego" só com C1 e C2.');
    if(!P.creci) alertas.push('<b>CRECI.</b> Anúncio de imóvel deve trazer o número do CRECI do corretor (Resolução COFECI nº 1.065/2007). Coloque o seu no fim do texto ou na imagem antes de publicar.');
    alertas.push('<b>Categoria especial.</b> Ao criar a campanha, se a Meta pedir a categoria "Habitação", aceite: ela limita idade, gênero e raio (mínimo de ~25 km) e alguns interesses. Nesse caso use o C2 (aberto) como principal.');
    if(!p.conferida) alertas.push('<b>Praça ainda não conferida bairro a bairro.</b> Aqui a geolocalização é por cidade + raio. Para pinos por bairro nobre, condomínio e clube, faça o mapeamento como nas praças de Foz, Asunción e BH.');
    box.innerHTML = `
      <div class="mc-head"><div><div class="mc-k">Área restrita · tráfego pago</div><h2>${st.vista === 'roteiros' ? 'Roteiros de Reels e TikTok' : 'Montar campanha'}</h2>
        ${st.vista === 'roteiros' ? '<p class="note">Escolha a praça e o perfil: saem os roteiros de vídeo curto prontos para gravar, com os números do site.</p>' : `<p class="note">Escolha a praça, o perfil e o orçamento: sai a campanha pronta para montar no Gerenciador de Anúncios da Meta, com conjuntos, copies (números do site, com fonte) e links que já abrem a "Solicitar análise".</p>`}</div></div>
      <div class="mc-form">
        <label>Praça<select id="mcPraca">${PRACAS.map(x => `<option value="${x.id}" ${x.id === st.praca ? 'selected' : ''}>${esc(x.nome)}${x.conferida ? ' ✓' : ''}</option>`).join('')}</select></label>
        <label>Perfil<select id="mcPerfil"><option value="invest" ${st.perfil === 'invest' ? 'selected' : ''}>Investidor (até R$ 3 mi)</option><option value="private" ${st.perfil === 'private' ? 'selected' : ''}>Private (R$ 3 mi+)</option></select></label>
        ${st.vista === 'campanha' ? `<label>Orçamento por dia (R$)<input id="mcDiaria" type="number" min="30" step="10" value="${st.diaria}"></label>` : ''}
      </div>
      <div class="seg mc-vista" role="group" aria-label="O que montar">${[['campanha','Campanha (Meta)'],['roteiros','Roteiros Reels / TikTok']].map(([k,t]) => `<button type="button" data-vista="${k}" aria-pressed="${st.vista === k}">${t}</button>`).join('')}</div>
      ${st.vista === 'roteiros' ? '<div id="rtBox"></div>' : `<div class="mc-alertas">${alertas.map(a => `<p>${a}</p>`).join('')}</div>
      <div class="mc-bloco"><div class="mc-k">Campanha</div><div class="mc-camp">${esc(P.nomeCamp)}</div>
        <ul class="mc-lista"><li>Objetivo: <b>Cadastros (Leads)</b>, conversão no site, evento <b>Lead</b> (o formulário "Solicitar análise").</li>
        <li>Orçamento: <b>R$ ${st.diaria}/dia</b> (≈ R$ ${(st.diaria*30).toLocaleString('pt-BR')}/mês), dividido nos conjuntos abaixo.</li>
        <li>Público da praça: ${esc(p.quem)}</li><li>Idioma: ${p.idioma.map(i => i === 'pt' ? 'português' : 'espanhol').join(' e ')}.</li>
        <li>Posicionamentos: Reels, Stories e Feed. Criativo vertical 9:16 (vídeos em "Peças prontas") + carrossel.</li></ul></div>
      <div class="mc-bloco"><div class="mc-k">Geolocalização · ${p.locais.length} ${p.locais.length > 1 ? 'locais' : 'local'}</div>
        <table class="mc-tb"><thead><tr><th>Local</th><th>Raio</th><th>Coordenadas (alfinete)</th></tr></thead><tbody>${p.locais.map(l => `<tr><td>${esc(l[0])}</td><td>+${l[3]} km</td><td><code>${l[1]}, ${l[2]}</code></td></tr>`).join('')}</tbody></table></div>
      <div class="mc-bloco"><div class="mc-k">Conjuntos de anúncios</div><div class="mc-conj">${P.cs.map(c => `<div class="mc-cj"><div class="mc-cjh"><b>${esc(c.nome)}</b><span>R$ ${Math.round(st.diaria*c.pct/100)}/dia · ${c.pct}%</span></div><p>${esc(c.quem)}</p><p class="note">${esc(c.obs)}</p></div>`).join('')}</div></div>
      <div class="mc-bloco"><div class="mc-k">Anúncios · ${P.cps.length} variações</div><div class="mc-ads">${P.cps.map((c, i) => `<div class="mc-ad">
          <div class="mc-adh"><span class="mc-tag mc-${c.g}">${c.g}</span> v${c.v} · ${c.lang.toUpperCase()} <span class="note">→ ${P.mapaConj[c.g].join(', ').toUpperCase()}</span></div>
          <div class="mc-adt">${esc(c.titulo)}</div><div class="mc-adx">${esc(c.texto).replace(/\n/g, '<br>')}</div>
          <div class="mc-adf">Fonte: ${esc(c.fonte)}</div>
          <div class="mc-adb"><button type="button" class="btn ghost" data-copiar="${i}">Copiar texto</button><button type="button" class="btn ghost" data-link="${i}">Copiar link</button></div></div>`).join('')}</div></div>
      <div class="mc-acoes"><button type="button" class="btn btn-cta" id="mcTudo">Copiar a campanha inteira</button><button type="button" class="btn" id="mcCsv">Baixar planilha dos anúncios</button><span class="note" id="mcMsg" aria-live="polite"></span></div>`}`;
    box.querySelectorAll('[data-vista]').forEach(b => b.onclick = () => { st.vista = b.dataset.vista; pintar(); });
    if(st.vista === 'roteiros'){ document.getElementById('mcPraca').onchange = e => { st.praca = e.target.value; pintar(); };
      document.getElementById('mcPerfil').onchange = e => { st.perfil = e.target.value; pintar(); };
      if(window.pintarRoteiros) window.pintarRoteiros(document.getElementById('rtBox'), p, st.perfil, numeros()); return; }
    const msg = t => { const m = document.getElementById('mcMsg'); if(m){ m.textContent = t; setTimeout(() => { if(m.textContent === t) m.textContent = ''; }, 2500); } };
    const copiar = t => navigator.clipboard.writeText(t).then(() => msg('Copiado.'), () => msg('Não consegui copiar: selecione e copie à mão.'));
    document.getElementById('mcPraca').onchange = e => { st.praca = e.target.value; pintar(); };
    document.getElementById('mcPerfil').onchange = e => { st.perfil = e.target.value; pintar(); };
    document.getElementById('mcDiaria').onchange = e => { st.diaria = Math.max(30, Math.round(+e.target.value || 150)); pintar(); };
    box.querySelectorAll('[data-copiar]').forEach(b => b.onclick = () => { const c = P.cps[+b.dataset.copiar]; copiar(`${c.titulo}\n\n${c.texto}`); });
    box.querySelectorAll('[data-link]').forEach(b => b.onclick = () => { const c = P.cps[+b.dataset.link]; copiar(link(p, P.mapaConj[c.g][0], c)); });
    document.getElementById('mcTudo').onclick = () => copiar(textoPlano(P));
    document.getElementById('mcCsv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv(P)], {type:'text/csv;charset=utf-8'})); a.download = `campanha-${p.id}-${st.perfil}.csv`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); msg('Planilha baixada.'); };
  }

  function render(){
    if(typeof TAB === 'undefined' || !TAB){ box.hidden = true; area.classList.remove('modo-montar'); return; }
    const on = ativo(); area.classList.toggle('modo-montar', on); box.hidden = !on;
    if(on) pintar();
  }
  modo.querySelectorAll('button').forEach(b => b.addEventListener('click', render));
  const orig = renderCorretor;
  renderCorretor = function(){ orig(); render(); };
  renders.corretor = renderCorretor;
  window.__campanhaGerador = {PRACAS, plano, textoPlano, csv, link, st, numeros};
})();
