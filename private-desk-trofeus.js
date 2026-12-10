/* Private Desk · Ativos Troféu (04/12/2026) — ambiente separado para o comprador ultra high ticket
   (R$ 25 mil a R$ 70 mil/m² · R$ 8 milhões a R$ 50 milhões+). Acesso: private-desk-trofeus.html
   (ou index.html?perfil=private&ticket=ultra, que redireciona para cá). Em espanhol com ?lang=es.
   Regras: vocabulário de private banking (nada de "parcelinha", "imperdível", "aluguel"); todo número com fonte ou
   marcado como premissa editável; simulações ilustrativas. Os dados vêm de dados/dados.js e dados/referencias.js.
   O "rastro" das simulações vai junto no pedido de dossiê confidencial (mensagem de WhatsApp que o próprio cliente envia). */
(function(){
  const D = window.DADOS || {}, REFS = window.REFS_DADOS || {};
  const root = document.getElementById('pd'); if(!root || !D.bcb) return;
  const ES = new URLSearchParams(location.search).get('lang') === 'es';
  const T = (pt, es) => ES ? es : pt;
  if(ES){ document.documentElement.lang = 'es'; document.title = 'Private Desk · Activos Trofeo · Costa Esmeralda'; }
  const WA = '5547992176060', NOME = 'Santiago Fernandes Costa';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nf = (v, d = 0) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
  const MI = T(' mi', ' M');
  const R = v => 'R$ ' + nf(Math.round(v));
  const RM = v => Math.abs(v) >= 1e6 ? 'R$ ' + nf(v / 1e6, v >= 1e7 ? 1 : 2) + MI : R(v);
  const U = v => 'US$ ' + nf(Math.round(v));
  const UM = v => Math.abs(v) >= 1e6 ? 'US$ ' + nf(v / 1e6, 2) + MI : U(v);
  const MES = T('jan fev mar abr mai jun jul ago set out nov dez', 'ene feb mar abr may jun jul ago sep oct nov dic').split(' ');
  const fmtMes = k => { const [y, m] = k.split('-'); return MES[+m - 1] + '/' + y; };
  // troca de idioma mantendo o resto do endereço (utm, praça...)
  const urlIdioma = () => { const q = new URLSearchParams(location.search); if(ES) q.delete('lang'); else q.set('lang', 'es'); const s = q.toString(); return location.pathname + (s ? '?' + s : '') + location.hash; };

  /* ---------- dados ---------- */
  const B = D.bcb, S = B.series;
  const lastIdx = a => { for(let i = a.length - 1; i >= 0; i--) if(a[i] != null) return i; return -1; };
  const [y0, m0] = B.start.split('-').map(Number);
  const mesIdx = i => { const t = y0 * 12 + m0 - 1 + i; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
  let usd = S.usd[lastIdx(S.usd)], usdTxt = T(`dólar médio de ${fmtMes(mesIdx(lastIdx(S.usd)))} (Banco Central)`, `dólar promedio de ${fmtMes(mesIdx(lastIdx(S.usd)))} (Banco Central de Brasil)`);
  const cub = D.cub.serie.at(-1)[1], cubMes = fmtMes(D.cub.serie.at(-1)[0]), cub12 = D.cub.v12m;
  const soja = REFS.soja && REFS.soja.hoje ? REFS.soja.hoje.v : 165, sojaTxt = REFS.soja && REFS.soja.hoje ? `Cepea/Esalq Paranaguá, ${REFS.soja.hoje.data}` : T('premissa', 'premisa');
  const selic = B.selicMeta;
  const INTL = ((REFS.internacionalPrime || {}).itens || []).filter(x => x.conferido && x.ref);
  const INTL_ES = {'Mônaco': ['Mónaco', 'US$ 1 millón compra ~16 m² de inmueble prime (Knight Frank, The Wealth Report 2026, 4º trim./2025)'],
    'Miami (condomínios de luxo)': ['Miami (condominios de lujo)', 'mediana US$ 1.040/pie² en el 1er trim./2026 (Condo Black Book)'],
    'Punta del Este (obra nova premium)': ['Punta del Este (obra nueva premium)', 'obra nueva premium (El Cronista, 2026)']};
  const nomeIntl = x => ES && INTL_ES[x.nome] ? INTL_ES[x.nome][0] : x.nome, txtIntl = x => ES && INTL_ES[x.nome] ? INTL_ES[x.nome][1] : x.txt;
  const bairros = (((REFS.vendaBairros || {}).cidades || {}).Itapema || {}).bairros || {};
  const bVals = Object.values(bairros).filter(b => b.n >= 10).map(b => b.v);
  // dólar ao vivo (PTAX venda), se o Banco Central responder
  fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json').then(r => r.json()).then(j => {
    const v = parseFloat(String(j[0].valor).replace(',', '.')); if(v > 2 && v < 20){ usd = v; usdTxt = T(`PTAX de ${j[0].data} (Banco Central, ao vivo)`, `PTAX del ${j[0].data} (Banco Central de Brasil, en vivo)`); atualizarTudo(); }
  }).catch(() => {});

  /* ---------- rastro das simulações (vai no pedido de dossiê) ---------- */
  const rastro = {}, mexeu = new Set();   // só vai no pedido o que o cliente de fato simulou

  /* ---------- tela ---------- */
  root.innerHTML = `
  <header class="pd-top"><a class="pd-marca" href="index.html${ES ? '?lang=es' : ''}">${T('Investir na Costa Esmeralda', 'Invertir en la Costa Esmeralda')}</a><span class="pd-sep"></span><span class="pd-k">Private Desk</span>
    <a class="pd-lang" href="${esc(urlIdioma())}" hreflang="${ES ? 'pt-BR' : 'es'}">${ES ? 'Português' : 'Español'}</a>
    <button type="button" class="pd-link" data-dossie>${T('Solicitar dossiê confidencial', 'Solicitar dossier confidencial')}</button></header>

  <section class="pd-hero">
    <div class="pd-k">Private Desk · ${T('Ativos troféu · R$ 25 mil a R$ 70 mil/m²', 'Activos trofeo · R$ 25 mil a R$ 70 mil/m²')}</div>
    <h1>${T('Patrimônio que <em>não se replica</em>.', 'Patrimonio que <em>no se replica</em>.')}</h1>
    <p class="pd-lead">${T('Primeira linha de frente mar em Porto Belo, Itapema, Praia Brava e Balneário Camboriú, analisada como se analisa um ativo de coleção: escassez física, assinatura, paridade em dólar e o lugar que ele ocupa no patrimônio da família.',
      'Primera línea frente al mar en Porto Belo, Itapema, Praia Brava y Balneário Camboriú (Santa Catarina, Brasil), analizada como se analiza un activo de colección: escasez física, firma, paridad en dólares y el lugar que ocupa en el patrimonio de la familia.')}</p>
    <div class="pd-tick" id="pdTick"></div>
  </section>

  <nav class="pd-nav" aria-label="${T('Seções', 'Secciones')}">${[['p1',T('Escassez','Escasez')],['p2',T('Ativo de coleção','Activo de colección')],['p3',T('Em dólar','En dólares')],['p4',T('Liquidez seletiva','Liquidez selectiva')],['sim',T('Engenharia patrimonial','Ingeniería patrimonial')],['ativo',T('Ativo de referência','Activo de referencia')],['desk','Private Desk']].map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav>

  <section class="pd-sec" id="p1"><div class="pd-num">I</div><div class="pd-k">${T('Tese de escassez geográfica', 'Tesis de escasez geográfica')}</div>
    <h2>${T('A primeira linha é finita. A demanda das grandes fortunas, não.', 'La primera línea es finita. La demanda de las grandes fortunas, no.')}</h2>
    <div class="pd-2">
      <div><p>${T('Não existe fábrica de frente mar. Entre Porto Belo e Balneário Camboriú, a faixa à beira da praia tem extensão fixa e grande parte dela já está construída: os poucos terrenos de primeira linha que restam são disputados por incorporadoras, e cada projeto erguido neles é, na prática, a última oportunidade daquele trecho.',
          'No existe fábrica de frente al mar. Entre Porto Belo y Balneário Camboriú, la franja junto a la playa tiene extensión fija y gran parte ya está construida: los pocos terrenos de primera línea que quedan se los disputan las desarrolladoras, y cada proyecto levantado en ellos es, en la práctica, la última oportunidad de ese tramo.')}</p>
        <p>${T('Por isso o mercado separa com nitidez <b>primeira linha</b> e <b>segunda ou terceira quadra</b>: a mesma metragem, a poucos metros, vale outra coisa.', 'Por eso el mercado separa con nitidez la <b>primera línea</b> de la <b>segunda o tercera cuadra</b>: los mismos metros, a pocos pasos, valen otra cosa.')}</p>
        ${bVals.length ? `<div class="pd-dado"><span>${R(Math.min(...bVals))} ${T('a', 'a')} ${R(Math.max(...bVals))}/m²</span>${T('é a amplitude do m² anunciado entre bairros de Itapema, a mesma cidade.', 'es la amplitud del m² publicado entre barrios de Itapema, una misma ciudad.')} <small>${esc((REFS.vendaBairros.fonte || {})[ES ? 'es' : 'pt'] || (REFS.vendaBairros.fonte || {}).pt || '')}; ${T('preço pedido, bairros com 10+ anúncios.', 'precio pedido, barrios con 10+ anuncios.')}</small></div>` : ''}</div>
      <div class="pd-linha" aria-hidden="true">${linhaSVG()}</div>
    </div>
    <table class="pd-tb"><thead><tr><th></th><th>${T('Primeira linha (frente mar)', 'Primera línea (frente al mar)')}</th><th>${T('Segunda / terceira quadra', 'Segunda / tercera cuadra')}</th></tr></thead><tbody>
      ${[[T('Vista','Vista'), T('Definitiva: nada pode ser construído à frente','Definitiva: nada puede construirse delante'), T('Depende do que for construído amanhã','Depende de lo que se construya mañana')],
        [T('Oferta futura','Oferta futura'), T('Não se renova','No se renueva'), T('Novos terrenos e lançamentos todos os anos','Nuevos terrenos y lanzamientos todos los años')],
        [T('Comprador na revenda','Comprador en la reventa'), T('Global e seletivo, paga prêmio por exclusividade','Global y selectivo, paga un premio por exclusividad'), T('Mercado amplo, mais sensível a preço','Mercado amplio, más sensible al precio')],
        [T('Referência de preço','Referencia de precio'), T('Raridade do ativo','Rareza del activo'), T('Custo de construção + terreno','Costo de construcción + terreno')]].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </section>

  <section class="pd-sec" id="p2"><div class="pd-num">II</div><div class="pd-k">${T('Assinatura e ativo de coleção', 'Firma y activo de colección')}</div>
    <h2>${T('Por que o preço deixa de seguir o custo de obra.', 'Por qué el precio deja de seguir al costo de obra.')}</h2>
    <p>${T(`O CUB/SC, custo de construir 1 m² em Santa Catarina, está em <b>${R(cub)}</b> (${cubMes}, Sinduscon). Em um ativo de R$ 25 mil a R$ 70 mil/m², a construção é uma fração pequena do preço: o restante remunera o que não se fabrica.`,
      `El CUB/SC, costo de construir 1 m² en Santa Catarina, está en <b>${R(cub)}</b> (${cubMes}, Sinduscon). En un activo de R$ 25 mil a R$ 70 mil/m², la construcción es una fracción pequeña del precio: el resto remunera lo que no se fabrica.`)}</p>
    <div class="pd-cub"><label>${T('m² do ativo', 'm² del activo')} <output id="cubV"></output><input type="range" id="cubR" min="25000" max="70000" step="1000" value="45000"></label>
      <div class="pd-barra"><i id="cubBar"></i><span id="cubTxt"></span></div></div>
    <div class="pd-grid4">${[[T('Uma residência por andar','Una residencia por piso'),T('Privacidade absoluta: hall, elevador e vista sem vizinho de porta.','Privacidad absoluta: hall, ascensor y vista sin vecino de puerta.')],
      [T('Sky garage e elevador biométrico','Sky garage y ascensor biométrico'),T('O carro sobe até a residência; acesso só de quem mora.','El auto sube hasta la residencia; acceso solo para quien vive allí.')],
      [T('Heliponto homologado e acesso náutico','Helipuerto homologado y acceso náutico'),T('Mobilidade de quem vive entre cidades: helicóptero, iate, aviação executiva.','Movilidad de quien vive entre ciudades: helicóptero, yate, aviación ejecutiva.')],
      [T('Assinatura internacional','Firma internacional'),T('Arquitetura e interiores com grife global: o projeto vira obra autoral, com público próprio na revenda.','Arquitectura e interiores con firma global: el proyecto se vuelve obra de autor, con público propio en la reventa.')]].map(([t, x]) => `<div class="pd-card"><h3>${t}</h3><p>${x}</p></div>`).join('')}</div>
    <p class="pd-nota">${T('Cada atributo só vale se estiver no projeto: ao apresentar um empreendimento, cite apenas o que consta do memorial descritivo.', 'Cada atributo vale solo si está en el proyecto: al presentar un emprendimiento, mencione solo lo que figura en la memoria descriptiva.')}</p>
  </section>

  <section class="pd-sec" id="p3"><div class="pd-num">III</div><div class="pd-k">${T('Paridade em moeda forte', 'Paridad en moneda fuerte')}</div>
    <h2>${T('O mesmo padrão, por uma fração do preço internacional.', 'El mismo estándar, por una fracción del precio internacional.')}</h2>
    <div class="pd-usd"><label>${T('m² no litoral de SC', 'm² en el litoral de SC')} <output id="usdV"></output><input type="range" id="usdR" min="25000" max="70000" step="1000" value="45000"></label>
      <div id="usdBars" class="pd-bars"></div><p class="pd-nota" id="usdNota"></p></div>
  </section>

  <section class="pd-sec" id="p4"><div class="pd-num">IV</div><div class="pd-k">${T('Liquidez seletiva e preservação', 'Liquidez selectiva y preservación')}</div>
    <h2>${T('Não se compra para render aluguel. Compra-se para atravessar gerações.', 'No se compra para alquilar. Se compra para atravesar generaciones.')}</h2>
    <div class="pd-grid3">
      <div class="pd-card"><h3>${T('Proteção de capital', 'Protección de capital')}</h3><p>${T('Ativo físico, em praça litorânea consolidada, fora do ciclo das commodities e do mercado financeiro: o patrimônio deixa de depender de um único setor.', 'Activo físico, en una plaza costera consolidada, fuera del ciclo de las commodities y del mercado financiero: el patrimonio deja de depender de un solo sector.')}</p></div>
      <div class="pd-card"><h3>${T('Diversificação em dólar', 'Diversificación en dólares')}</h3><p>${T('Precificado em reais, comparado em dólar: para quem tem receita ou patrimônio no exterior, o m² de primeira linha em SC está abaixo das praças globais equivalentes.', 'Con precio en reales y comparado en dólares: para quien tiene ingresos o patrimonio fuera de Brasil, el m² de primera línea en SC está por debajo de las plazas globales equivalentes.')}</p></div>
      <div class="pd-card"><h3>${T('Revenda para poucos', 'Reventa para pocos')}</h3><p>${T('A liquidez é seletiva, não instantânea: o comprador de um ativo troféu é raro e paga prêmio pela raridade. O prazo é o de quem preserva, não o de quem especula.', 'La liquidez es selectiva, no instantánea: el comprador de un activo trofeo es raro y paga un premio por la rareza. El plazo es el de quien preserva, no el de quien especula.')}</p></div>
    </div>
  </section>

  <section class="pd-sec" id="sim"><div class="pd-num">V</div><div class="pd-k">${T('Engenharia patrimonial', 'Ingeniería patrimonial')}</div>
    <h2>${T('Quatro estudos, com as suas premissas.', 'Cuatro estudios, con sus propias premisas.')}</h2>
    <div class="pd-tabs" role="tablist">${[['agro',T('Mega-agro e grande pecuária','Mega-agro y gran ganadería')],['barter',T('Aquisição em safra','Adquisición en zafra')],['sucessao',T('Sucessão: PF × holding','Sucesión: persona física × holding')],['espera',T('Custo da espera','Costo de esperar')]].map(([k, t], i) => `<button type="button" role="tab" data-t="${k}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
    <div id="simBox"></div>
    <p class="pd-nota">${T('Simulações ilustrativas. Dependem de câmbio, preço de commodities, custos operacionais, estrutura societária e tributária e das condições contratuais reais de cada ativo. Decisões sucessórias e tributárias exigem contador e advogado.', 'Simulaciones ilustrativas. Dependen del tipo de cambio, del precio de las commodities, de los costos operativos, de la estructura societaria y tributaria y de las condiciones contractuales reales de cada activo. Las decisiones sucesorias y tributarias requieren contador y abogado.')}</p>
  </section>

  <section class="pd-sec" id="ativo"><div class="pd-num">VI</div><div class="pd-k">${T('Ativo de referência · exemplo fictício', 'Activo de referencia · ejemplo ficticio')}</div>
    <h2>Aurelia Sovereign Signature</h2>
    <p>${T('Mansões suspensas de frente para o mar, uma por andar. Empreendimento <b>fictício</b>, usado para mostrar como o Private Desk apresenta um ativo deste patamar.', 'Mansiones suspendidas frente al mar, una por piso. Emprendimiento <b>ficticio</b>, usado para mostrar cómo el Private Desk presenta un activo de este nivel.')}</p>
    <div id="ativoBox"></div>
  </section>

  <section class="pd-sec pd-desk" id="desk"><div class="pd-k">Private Desk</div>
    <h2>${T('Atendimento reservado.', 'Atención reservada.')}</h2>
    <p>${T('Um dossiê confidencial com os ativos que atendem ao seu critério, o comparativo em dólar e o estudo patrimonial do seu caso. Sem lista de transmissão, sem insistência.', 'Un dossier confidencial con los activos que cumplen su criterio, la comparación en dólares y el estudio patrimonial de su caso. Sin listas de difusión, sin insistencia.')}</p>
    <form id="pdForm" class="pd-form" novalidate>
      <label>${T('Nome', 'Nombre')}<input name="nome" autocomplete="name" maxlength="60" required></label>
      <label>WhatsApp<input name="fone" type="tel" autocomplete="tel" maxlength="22" required></label>
      <label>${T('Perfil', 'Perfil')}<select name="perfil" required><option value="">${T('Escolha', 'Elija')}</option>${[['family-office', T('Family office','Family office')], ['empresario', T('Empresário / acionista','Empresario / accionista')], ['produtor', T('Produtor rural (lavoura)','Productor agrícola')], ['pecuarista', T('Pecuarista','Ganadero')], ['internacional', T('Investidor internacional','Inversor internacional')]].map(([k, o]) => `<option value="${k}">${o}</option>`).join('')}</select></label>
      <label>${T('Alocação pretendida', 'Asignación prevista')}<select name="faixa" required><option value="">${T('Escolha', 'Elija')}</option>${[['8a15', T('R$ 8 a 15 milhões','R$ 8 a 15 millones')], ['15a30', T('R$ 15 a 30 milhões','R$ 15 a 30 millones')], ['30a50', T('R$ 30 a 50 milhões','R$ 30 a 50 millones')], ['50mais', T('Acima de R$ 50 milhões','Más de R$ 50 millones')]].map(([k, o]) => `<option value="${k}">${o}</option>`).join('')}</select></label>
      <label>${T('Preferência', 'Preferencia')}<select name="pref">${[['dossie', T('Dossiê por escrito','Dossier por escrito')], ['presencial', T('Reunião presencial','Reunión presencial')], ['video', T('Videochamada','Videollamada')]].map(([k, o]) => `<option value="${k}">${o}</option>`).join('')}</select></label>
      <label class="pd-ck"><input type="checkbox" name="ok" required> <span class="pd-aut">${window.LEAD_GRAVA ? T('Autorizo guardar estes dados e o contato reservado pelo WhatsApp sobre este pedido. Posso pedir para apagar quando quiser.', 'Autorizo guardar estos datos y el contacto reservado por WhatsApp sobre este pedido. Puedo pedir que se borren cuando quiera.') : T('Autorizo o contato reservado pelo WhatsApp sobre este pedido.', 'Autorizo el contacto reservado por WhatsApp sobre este pedido.')}</span></label>
      ${window.caixaAcompanhar ? window.caixaAcompanhar('pd') : ''}
      <label class="pd-hp" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>
      <p class="pd-err" role="alert" hidden></p>
      <button type="submit" class="pd-cta">${T('Solicitar dossiê confidencial', 'Solicitar dossier confidencial')}</button>
      <p class="pd-nota">${T('Seus dados vão apenas na mensagem que você mesmo envia. Junto seguem os estudos que você simulou nesta página, para a reunião começar do ponto certo.', 'Sus datos van solo en el mensaje que usted mismo envía. Junto van los estudios que simuló en esta página, para que la reunión empiece en el punto correcto.')}</p>
    </form>
    <div class="pd-ass">${NOME} · ${T('consultor patrimonial imobiliário', 'consultor patrimonial inmobiliario')}</div>
  </section>
  <footer class="pd-foot">${T('Números com fonte: Banco Central (dólar, Selic), Sinduscon (CUB/SC), Cepea (soja), FipeZap, Knight Frank, Condo Black Book, El Cronista, A Corrida dos Bairros. Simulações ilustrativas, não constituem promessa de rentabilidade.', 'Cifras con fuente: Banco Central de Brasil (dólar, Selic), Sinduscon (CUB/SC), Cepea (soja), FipeZap, Knight Frank, Condo Black Book, El Cronista, A Corrida dos Bairros. Simulaciones ilustrativas, no constituyen promesa de rentabilidad.')} <a href="index.html${ES ? '?lang=es' : ''}">${T('Voltar ao site', 'Volver al sitio')}</a></footer>`;

  function linhaSVG(){
    const t = [['Porto Belo', 40], ['Itapema', 140], ['Praia Brava', 250], ['Balneário Camboriú', 330]];
    return `<svg viewBox="0 0 400 300" role="img" aria-label="${T('Esquema: primeira linha de frente mar entre Porto Belo e Balneário Camboriú', 'Esquema: primera línea frente al mar entre Porto Belo y Balneário Camboriú')}">
      <defs><linearGradient id="mar" x1="0" x2="1"><stop offset="0" stop-color="#0E1A22"/><stop offset="1" stop-color="#0A0A0B"/></linearGradient></defs>
      <rect x="0" y="0" width="120" height="300" fill="url(#mar)"/>
      <path d="M120 0 C 108 60, 132 110, 116 160 S 128 250, 118 300" stroke="#C5A059" stroke-width="2.2" fill="none"/>
      <path d="M140 0 C 128 60, 152 110, 136 160 S 148 250, 138 300" stroke="rgba(197,160,89,.35)" stroke-width="1" stroke-dasharray="3 4" fill="none"/>
      <path d="M180 0 C 168 60, 192 110, 176 160 S 188 250, 178 300" stroke="rgba(154,154,162,.35)" stroke-width="1" stroke-dasharray="2 6" fill="none"/>
      ${t.map(([n, y]) => `<circle cx="${y < 200 ? 122 : 120}" cy="${y * 0.85 + 10}" r="3.5" fill="#C5A059"/><text x="200" y="${y * 0.85 + 14}" fill="#E9E4D8" font-size="12" font-family="Plus Jakarta Sans">${n}</text>`).join('')}
      <text x="12" y="290" fill="#7E8C96" font-size="10" font-family="Plus Jakarta Sans">${T('mar', 'mar')}</text>
      <text x="128" y="20" fill="#C5A059" font-size="9" font-family="Plus Jakarta Sans" transform="rotate(90 128 20)">${T('1ª linha · finita', '1ª línea · finita')}</text>
      <text x="150" y="294" fill="#9A9AA2" font-size="9" font-family="Plus Jakarta Sans">${T('2ª e 3ª quadras →', '2ª y 3ª cuadras →')}</text></svg>`;
  }

  /* ---------- II: CUB ---------- */
  function cubCalc(){ const v = +$('cubR').value, f = cub / v; $('cubV').textContent = R(v) + '/m²';
    $('cubBar').style.width = (100 * f).toFixed(1) + '%';
    $('cubTxt').textContent = T(`Construção (CUB): ${nf(100 * f, 1)}% do preço · o restante (${nf(100 * (1 - f), 1)}%) é localização, raridade e assinatura`, `Construcción (CUB): ${nf(100 * f, 1)}% del precio · el resto (${nf(100 * (1 - f), 1)}%) es ubicación, rareza y firma`);
    rastro.colecao = T(`m² ${R(v)}: CUB = ${nf(100 * f, 1)}% do preço`, `m² ${R(v)}: CUB = ${nf(100 * f, 1)}% del precio`); }

  /* ---------- III: dólar ---------- */
  function usdCalc(){
    const v = +$('usdR').value, u = v / usd; $('usdV').textContent = `${R(v)}/m² = ${U(u)}/m²`;
    const linhas = [[T('Litoral de SC (primeira linha)', 'Litoral de SC (primera línea)'), u, `${R(v)} ÷ ${usdTxt}`, true], ...INTL.map(x => [nomeIntl(x), x.ref, txtIntl(x), false])];
    const mx = Math.max(...linhas.map(l => l[1]));
    $('usdBars').innerHTML = linhas.map(([n, val, f, sc]) => `<div class="pd-bar ${sc ? 'sc' : ''}"><div class="pd-bl">${esc(n)}<small>${esc(f)}</small></div><div class="pd-bt"><i style="width:${(100 * val / mx).toFixed(1)}%"></i></div><div class="pd-bv">${U(val)}<small>${sc ? '' : T('SC custa ', 'SC cuesta ') + nf(100 * u / val, 0) + T('% disto', '% de esto')}</small></div></div>`).join('');
    const mon = INTL.find(x => /M[oô]naco/.test(x.nome));
    $('usdNota').textContent = T(`Fontes de segmentos diferentes: compare como ordem de grandeza.${mon ? ` Em Mônaco, US$ 1 milhão compra cerca de 16 m²; no litoral de SC, a ${R(v)}/m², compra ${nf(1e6 * usd / v, 0)} m².` : ''} Dubai fica de fora até termos um número com fonte conferida.`,
      `Fuentes de segmentos distintos: compare como orden de magnitud.${mon ? ` En Mónaco, US$ 1 millón compra unos 16 m²; en el litoral de SC, a ${R(v)}/m², compra ${nf(1e6 * usd / v, 0)} m².` : ''} Dubái queda fuera hasta contar con una cifra de fuente verificada.`);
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
  const CAB = T(' cabeças', ' cabezas'), SAF = T(' safras', ' zafras');

  function pintarSim(){
    const s = SIM[aba], box = $('simBox');
    if(aba === 'agro') box.innerHTML = `<div class="pd-sim">
      <div class="pd-ctl"><div class="pd-seg">${[['lavoura',T('Grande lavoura','Gran agricultura')],['pecuaria',T('Grande pecuária','Gran ganadería')],['mista',T('Operação mista','Operación mixta')]].map(([k, t]) => `<button type="button" data-perf="${k}" aria-pressed="${s.perfil === k}">${t}</button>`).join('')}</div>
        ${s.perfil !== 'pecuaria' ? rng('ha',T('Área de lavoura','Área agrícola'), 5000, 100000, 1000, s.ha, v => nf(v) + ' ha') + num('prod',T('Produtividade','Productividad'), s.prod, ' sc/ha') + num('preco',T('Preço da saca','Precio de la bolsa'), s.preco, ' R$') : ''}
        ${s.perfil !== 'lavoura' ? rng('cab',T('Rebanho','Hato'), 20000, 100000, 1000, s.cab, v => nf(v) + CAB) + num('desfrute',T('Desfrute anual','Extracción anual'), s.desfrute, ' %') + num('arrobas',T('Arrobas por animal','Arrobas por animal'), s.arrobas, ' @') + num('precoArroba',T('Preço da arroba','Precio de la arroba'), s.precoArroba, ' R$') : ''}
        ${num('margem',T('Margem líquida da operação','Margen neto de la operación'), s.margem, ' %')}
        ${rng('destino',T('Fatia do excedente para o ativo','Porción del excedente para el activo'), 5, 50, 1, s.destino, v => v + '%')}
        ${rng('m2',T('m² do ativo','m² del activo'), 25000, 70000, 1000, s.m2, v => R(v))}${rng('area',T('Área privativa','Área privada'), 200, 900, 10, s.area, v => v + ' m²')}</div>
      <div class="pd-out" id="simOut"></div></div>`;
    if(aba === 'barter') box.innerHTML = `<div class="pd-sim"><div class="pd-ctl">
        ${rng('ticket',T('Valor do ativo','Valor del activo'), 8e6, 50e6, 5e5, s.ticket, RM)}${rng('entrada',T('Entrada','Anticipo'), 10, 50, 5, s.entrada, v => v + '%')}
        ${rng('anos',T('Parcelas anuais na colheita','Cuotas anuales en la cosecha'), 2, 6, 1, s.anos, v => v + SAF)}${num('preco',T('Preço da saca hoje','Precio de la bolsa hoy'), s.preco, ' R$')}
        ${rng('dolarVar',T('Se a soja variar','Si la soja varía'), -30, 30, 5, s.dolarVar, v => (v > 0 ? '+' : '') + v + '%')}</div><div class="pd-out" id="simOut"></div></div>`;
    if(aba === 'sucessao') box.innerHTML = `<div class="pd-sim"><div class="pd-ctl">
        ${rng('valor',T('Valor do patrimônio imobiliário','Valor del patrimonio inmobiliario'), 10e6, 70e6, 1e6, s.valor, RM)}
        ${num('honor',T('Honorários de inventário','Honorarios de sucesión'), s.honor, ' %')}${num('custas',T('Custas e emolumentos','Costas y aranceles'), s.custas, ' %')}${num('anosInv',T('Duração do inventário','Duración de la sucesión'), s.anosInv, T(' anos', ' años'))}
        ${num('estrut',T('Estruturação da holding (uma vez)','Estructuración del holding (una vez)'), s.estrut, ' %')}${num('baseQuotas',T('Base do ITCMD na doação de quotas','Base del ITCMD en la donación de cuotas'), s.baseQuotas, T(' % do valor', ' % del valor'))}${num('anual',T('Manutenção anual da holding','Mantenimiento anual del holding'), s.anual, ' R$')}</div><div class="pd-out" id="simOut"></div></div>`;
    if(aba === 'espera') box.innerHTML = `<div class="pd-sim"><div class="pd-ctl">
        ${rng('total',T('Residências na torre','Residencias en la torre'), 20, 35, 1, s.total, v => v)}${rng('vendidas',T('Já comercializadas','Ya comercializadas'), 0, 30, 1, s.vendidas, v => v)}
        ${num('ritmo',T('Ritmo de comercialização','Ritmo de comercialización'), s.ritmo, T(' por mês', ' por mes'))}${num('cob',T('Coberturas / andares 360°','Penthouses / pisos 360°'), s.cob, '')}
        ${num('salto',T('Reajuste na troca de fase da obra','Reajuste al cambiar de etapa de obra'), s.salto, ' %')}${rng('m2',T('m² hoje','m² hoy'), 25000, 70000, 1000, s.m2, R)}${rng('area',T('Área da residência','Área de la residencia'), 300, 900, 10, s.area, v => v + ' m²')}</div><div class="pd-out" id="simOut"></div></div>`;
    box.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { mexeu.add(({agro:'agro', barter:'safra', sucessao:'sucessao', espera:'espera'})[aba]); const v = +i.value; SIM[aba][i.id] = v; const o = $(i.id + 'V'); if(o) o.textContent = fmtDe(i.id, v); calcular(); }));
    box.querySelectorAll('[data-perf]').forEach(b => b.onclick = () => { SIM.agro.perfil = b.dataset.perf; mexeu.add('agro'); pintarSim(); });
    calcular();
  }
  const fmtDe = (id, v) => ({ha: nf(v) + ' ha', cab: nf(v) + CAB, destino: v + '%', m2: R(v), area: v + ' m²', ticket: RM(v), entrada: v + '%', anos: v + SAF, dolarVar: (v > 0 ? '+' : '') + v + '%', valor: RM(v), total: v, vendidas: v})[id] ?? v;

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
      out.innerHTML = `${kv([[T('Receita bruta estimada','Ingreso bruto estimado'), RM(receita), T('por ano','por año')], [T('Excedente líquido','Excedente neto'), RM(exced), T(`${s.margem}% de margem · não é capital de giro`, `${s.margem}% de margen · no es capital de trabajo`)], [T('Aporte anual no ativo','Aporte anual al activo'), RM(aporte), T(`${s.destino}% do excedente`, `${s.destino}% del excedente`)], [T('Ativo-alvo','Activo objetivo'), RM(ativo), `${UM(ativo / usd)} · ${s.area} m² ${T('a','a')} ${R(s.m2)}`]])}
        <div class="pd-frac"><div class="pd-k">${T('Fração do excedente','Fracción del excedente')}</div><div class="pd-fbar"><i style="width:${Math.min(100, s.destino)}%"></i><span>${T('ativo','activo')} ${s.destino}%</span><b>${100 - s.destino}% ${T('segue na operação','sigue en la operación')}</b></div></div>
        <div class="pd-big">${isFinite(anos) ? (anos <= 1 ? T('Quitado com o excedente de <em>uma safra</em>.', 'Cancelado con el excedente de <em>una zafra</em>.') : T(`Quitado em <em>${nf(anos, 1)} ciclos</em> de excedente, sem tocar no caixa operacional.`, `Cancelado en <em>${nf(anos, 1)} ciclos</em> de excedente, sin tocar la caja operativa.`)) : T('Ajuste os parâmetros.', 'Ajuste los parámetros.')}</div>
        <div class="pd-2c"><div><div class="pd-k">${T('Antes','Antes')}</div><p>${T('100% do patrimônio exposto a clima, preço de commodity, logística e risco setorial.', '100% del patrimonio expuesto al clima, al precio de las commodities, a la logística y al riesgo sectorial.')}</p></div><div><div class="pd-k">${T('Depois','Después')}</div><p>${T('Uma fração convertida em imóvel físico em praça litorânea consolidada, com valorização própria e base para a família fora do calendário de safra e manejo.', 'Una fracción convertida en inmueble físico en una plaza costera consolidada, con valorización propia y una base para la familia fuera del calendario de zafra y manejo.')}</p></div></div>
        <p class="pd-nota">${T(`O ativo equivale a ${nf(sacas)} sacas (${sojaTxt}${s.preco !== Math.round(soja) ? ', preço ajustado' : ''}). Preço da arroba e produtividade são premissas: ajuste aos números da sua operação.`, `El activo equivale a ${nf(sacas)} bolsas de 60 kg (${sojaTxt}${s.preco !== Math.round(soja) ? ', precio ajustado' : ''}). El precio de la arroba y la productividad son premisas: ajústelas a los números de su operación.`)}</p>`;
      rastro.agro = `${({lavoura:T('lavoura','agricultura'), pecuaria:T('pecuária','ganadería'), mista:T('mista','mixta')})[s.perfil]}: ${s.perfil !== 'pecuaria' ? nf(s.ha) + ' ha, ' : ''}${s.perfil !== 'lavoura' ? nf(s.cab) + CAB + ', ' : ''}${T('excedente','excedente')} ${RM(exced)}, ${s.destino}% → ${RM(aporte)}/${T('ano','año')}; ${T('ativo','activo')} ${RM(ativo)} (${s.area} m² ${T('a','a')} ${R(s.m2)})`;
    }
    if(aba === 'barter'){
      const ent = s.ticket * s.entrada / 100, parc = (s.ticket - ent) / s.anos, p = s.preco * (1 + s.dolarVar / 100);
      const sc = parc / s.preco, scVar = parc / p, SC = T(' sacas', ' bolsas');
      out.innerHTML = `${kv([[T('Entrada','Anticipo'), RM(ent), `${s.entrada}%`], [T('Parcela por colheita','Cuota por cosecha'), RM(parc), s.anos + SAF], [T('Em sacas, hoje','En bolsas, hoy'), nf(sc) + ' sc', `${T('a','a')} ${R(s.preco)}/${T('saca','bolsa')}`], [T('Ativo em dólar','Activo en dólares'), UM(s.ticket / usd), usdTxt]])}
        <div class="pd-big">${s.dolarVar === 0 ? T(`Cada colheita entrega <em>${nf(sc)} sacas</em>. Mova o controle para ver o efeito de uma alta ou queda da soja.`, `Cada cosecha entrega <em>${nf(sc)} bolsas</em>. Mueva el control para ver el efecto de una suba o baja de la soja.`)
          : T(`Se a soja ${s.dolarVar > 0 ? 'subir' : 'cair'} ${Math.abs(s.dolarVar)}%, cada parcela passa a custar <em>${nf(scVar)} sacas</em> (${scVar < sc ? 'menos' : 'mais'} ${nf(Math.abs(sc - scVar))} por colheita).`, `Si la soja ${s.dolarVar > 0 ? 'sube' : 'baja'} ${Math.abs(s.dolarVar)}%, cada cuota pasa a costar <em>${nf(scVar)}${SC}</em> (${scVar < sc ? 'menos' : 'más'} ${nf(Math.abs(sc - scVar))} por cosecha).`)}</div>
        <p class="pd-nota">${T('Parcelas fixas em reais, pagas no calendário da colheita. Condição de pagamento em safra depende de cada incorporadora: confirmar por empreendimento. Barter (pagamento em grão) exige contrato específico.', 'Cuotas fijas en reales, pagadas en el calendario de la cosecha. El pago en zafra depende de cada desarrolladora: confirmar por emprendimiento. El canje (pago en granos) requiere un contrato específico.')}</p>`;
      rastro.safra = T(`ativo ${RM(s.ticket)}, entrada ${s.entrada}%, ${s.anos} parcelas de ${RM(parc)} (${nf(sc)} sc)`, `activo ${RM(s.ticket)}, anticipo ${s.entrada}%, ${s.anos} cuotas de ${RM(parc)} (${nf(sc)} bolsas)`);
    }
    if(aba === 'sucessao'){
      const v = s.valor, it = itcmd(v), pf = it + v * (s.honor + s.custas) / 100;
      const hIt = itcmd(v * s.baseQuotas / 100), hold = hIt + v * s.estrut / 100 + s.anual * 10;
      const eco = pf - hold;
      out.innerHTML = `${kv([[T('Inventário na pessoa física','Sucesión como persona física'), RM(pf), T(`ITCMD ${RM(it)} + honorários e custas`, `ITCMD ${RM(it)} + honorarios y costas`)], [T('Holding familiar (10 anos)','Holding familiar (10 años)'), RM(hold), T(`ITCMD na doação de quotas ${RM(hIt)} + estruturação + manutenção`, `ITCMD en la donación de cuotas ${RM(hIt)} + estructuración + mantenimiento`)],
          [eco >= 0 ? T('Diferença estimada','Diferencia estimada') : T('Holding custa mais','El holding cuesta más'), RM(Math.abs(eco)), eco >= 0 ? T('a favor da holding','a favor del holding') : T('com estas premissas','con estas premisas')], [T('Tempo','Tiempo'), T(`${s.anosInv} anos × imediato`, `${s.anosInv} años × inmediato`), T('inventário × doação planejada em vida','sucesión × donación planificada en vida')]])}
        <div class="pd-big">${eco >= 0 ? T(`Com estas premissas, a holding preserva <em>${RM(eco)}</em> e evita ${s.anosInv} anos de patrimônio parado em inventário.`, `Con estas premisas, el holding preserva <em>${RM(eco)}</em> y evita ${s.anosInv} años de patrimonio inmovilizado en la sucesión.`) : T('Com estas premissas, a economia vem do tempo e da governança, não do imposto.', 'Con estas premisas, el ahorro viene del tiempo y de la gobernanza, no del impuesto.')}</div>
        <p class="pd-nota">${T('ITCMD de SC progressivo até 7% (Lei 13.136/2004; faixa de 8% revogada pela Lei 19.053/2024). A Reforma Tributária (EC 132/2023) tende a levar a base das quotas ao valor de mercado: por isso a base começa em 100% e você ajusta. Proteção patrimonial e cláusulas (usufruto, incomunicabilidade) dependem do contrato social. Sempre com contador e advogado.',
          'ITCMD (impuesto brasileño a herencias y donaciones) de Santa Catarina, progresivo hasta 7% (Ley 13.136/2004; tramo de 8% derogado por la Ley 19.053/2024). La Reforma Tributaria (EC 132/2023) tiende a llevar la base de las cuotas al valor de mercado: por eso la base empieza en 100% y usted la ajusta. Para residentes fuera de Brasil la estructura cambia: siempre con contador y abogado en ambos países.')}</p>`;
      rastro.sucessao = T(`patrimônio ${RM(v)}: PF ${RM(pf)} × holding ${RM(hold)} (base quotas ${s.baseQuotas}%)`, `patrimonio ${RM(v)}: persona física ${RM(pf)} × holding ${RM(hold)} (base cuotas ${s.baseQuotas}%)`);
    }
    if(aba === 'espera'){
      const disp = Math.max(0, s.total - s.vendidas), daqui = Math.max(0, disp - s.ritmo * 12);
      const cobHoje = Math.min(s.cob, disp), cob12 = Math.max(0, Math.round(cobHoje - s.ritmo * 12 * 2 * (s.cob / Math.max(1, s.total))));
      const m2_12 = s.m2 * (1 + cub12 / 100) * (1 + s.salto / 100), dif = (m2_12 - s.m2) * s.area, saem = cobHoje - cob12;
      out.innerHTML = `${kv([[T('Disponíveis hoje','Disponibles hoy'), nf(disp), T(`de ${s.total} residências`, `de ${s.total} residencias`)], [T('Em 12 meses','En 12 meses'), nf(Math.round(daqui)), T(`ao ritmo de ${nf(s.ritmo, 1)}/mês`, `al ritmo de ${nf(s.ritmo, 1)}/mes`)], [T('Coberturas / 360°','Penthouses / 360°'), `${cobHoje} → ${cob12}`, T('as primeiras a sair','las primeras en venderse')], [T('m² em 12 meses','m² en 12 meses'), R(m2_12), T(`CUB +${nf(cub12, 1)}% e troca de fase +${s.salto}%`, `CUB +${nf(cub12, 1)}% y cambio de etapa +${s.salto}%`)]])}
        <div class="pd-big">${T(`Esperar 12 meses custa <em>${RM(dif)}</em> na mesma residência${daqui < 1 ? ', se ainda houver alguma' : ''}. E as ${saem > 0 ? saem + ' coberturas que saírem não voltam ao mercado' : 'unidades icônicas não voltam ao mercado'}.`,
          `Esperar 12 meses cuesta <em>${RM(dif)}</em> en la misma residencia${daqui < 1 ? ', si todavía queda alguna' : ''}. Y ${saem > 0 ? 'los ' + saem + ' penthouses que se vendan no vuelven al mercado' : 'las unidades icónicas no vuelven al mercado'}.`)}</div>
        <p class="pd-nota">${T(`Ilustrativo: ritmo, coberturas e reajuste de fase são premissas do empreendimento. Coberturas consideradas duas vezes mais procuradas que a média. CUB/SC ${cubMes} (Sinduscon).`, `Ilustrativo: ritmo, penthouses y reajuste de etapa son premisas del emprendimiento. Penthouses consideradas el doble de buscadas que el promedio. CUB/SC ${cubMes} (Sinduscon).`)}</p>`;
      rastro.espera = T(`torre ${s.total} un., ${disp} disponíveis; 12 meses: ${R(s.m2)} → ${R(m2_12)}/m², +${RM(dif)} na residência de ${s.area} m²`, `torre ${s.total} un., ${disp} disponibles; 12 meses: ${R(s.m2)} → ${R(m2_12)}/m², +${RM(dif)} en la residencia de ${s.area} m²`);
    }
  }
  const kv = arr => `<div class="pd-kv">${arr.map(([l, v, n]) => `<div><div class="pd-kl">${l}</div><div class="pd-kvv">${v}</div><div class="pd-kn">${n}</div></div>`).join('')}</div>`;

  /* ---------- VI: ativo de referência (fictício) ---------- */
  function ativo(){
    const tip = [[T('Residência 480','Residencia 480'), 480, 42000, T('andares 12 a 18','pisos 12 a 18')], [T('Residência 620','Residencia 620'), 620, 52000, T('andares 19 a 25','pisos 19 a 25')], [T('Residência 720','Residencia 720'), 720, 60000, T('andares 26 a 30, vista 360°','pisos 26 a 30, vista 360°')], ['Penthouse 850', 850, 68000, T('cobertura duplex, piscina suspensa','penthouse dúplex, piscina suspendida')]];
    $('ativoBox').innerHTML = `<div class="pd-ficha"><div class="pd-kv">${[[T('Residências','Residencias'),'28',T('uma por andar','una por piso')],[T('Área','Área'),'480 a 850 m²',T('privativos','privados')],['m²',T('R$ 42 a 68 mil','R$ 42 a 68 mil'),`${U(42000 / usd)} ${T('a','a')} ${U(68000 / usd)}`],[T('Tickets','Tickets'),T('R$ 20 a 58 mi','R$ 20 a 58 M'),T('à vista, valores de exemplo','al contado, valores de ejemplo')]].map(([l, v, n]) => `<div><div class="pd-kl">${l}</div><div class="pd-kvv">${v}</div><div class="pd-kn">${n}</div></div>`).join('')}</div>
      <table class="pd-tb"><thead><tr><th>${T('Tipologia','Tipología')}</th><th>${T('Área','Área')}</th><th>m²</th><th>${T('Valor','Valor')}</th><th>${T('Em dólar','En dólares')}</th><th></th></tr></thead><tbody>
      ${tip.map(([n, a, m, o]) => `<tr><td>${n}</td><td>${a} m²</td><td>${R(m)}</td><td>${RM(a * m)}</td><td>${UM(a * m / usd)}</td><td class="pd-o">${o}</td></tr>`).join('')}</tbody></table>
      <ul class="pd-lista">${[T('Uma residência por andar, hall e elevador privativos com acesso biométrico','Una residencia por piso, hall y ascensor privados con acceso biométrico'), T('Sky garage: o carro sobe até a residência','Sky garage: el auto sube hasta la residencia'), T('Heliponto homologado e acesso náutico','Helipuerto homologado y acceso náutico'), T('Assinatura de arquitetura e interiores internacional','Firma internacional de arquitectura e interiores')].map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="pd-nota">${T('Exemplo fictício para demonstração. Nenhum dado se refere a empreendimento real.', 'Ejemplo ficticio para demostración. Ningún dato se refiere a un emprendimiento real.')}</p></div>`;
  }

  function tick(){ $('pdTick').innerHTML = [[T('Dólar','Dólar'), 'R$ ' + nf(usd, 4), usdTxt], ['CUB/SC', R(cub) + '/m²', cubMes], ['Selic', nf(selic, 2) + '%', 'Copom'], ['Soja', R(soja) + T('/sc', '/bolsa'), sojaTxt]].map(([l, v, n]) => `<div><span>${l}</span><b>${v}</b><small>${esc(n)}</small></div>`).join(''); }
  function atualizarTudo(){ tick(); cubCalc(); usdCalc(); calcular(); ativo(); }

  /* ---------- dossiê confidencial ---------- */
  function enviar(e){
    e.preventDefault(); const f = e.target, v = n => String(f.elements[n].value || '').replace(/[<>"'`\\]/g, '').trim().slice(0, 80), err = f.querySelector('.pd-err');
    const fone = v('fone').replace(/[^\d+]/g, '');
    const falta = !v('nome') ? T('Informe o seu nome.', 'Indique su nombre.') : fone.replace(/\D/g, '').length < 10 ? T('Confira o WhatsApp com DDD.', 'Revise el WhatsApp con código de área.') : !v('perfil') ? T('Escolha o perfil.', 'Elija el perfil.') : !v('faixa') ? T('Escolha a alocação pretendida.', 'Elija la asignación prevista.') : !f.elements.ok.checked ? T('Marque a autorização de contato.', 'Marque la autorización de contacto.') : '';
    if(falta){ err.textContent = falta; err.hidden = false; return; } err.hidden = true;
    // valores estáveis (04/12/2026): o select guarda o código (8a15, family-office...); a mensagem mostra o texto no idioma da página
    const rot = n => { const el = f.elements[n]; return el && el.selectedIndex >= 0 ? el.options[el.selectedIndex].textContent.trim() : v(n); };
    let origem = ''; try{ const o = JSON.parse(sessionStorage.getItem('origemVisita') || 'null'); if(o) origem = [o.utm_source, o.utm_campaign, o.praca, o.utm_content].filter(Boolean).join(' · '); }catch{}
    const NOMES = {colecao:T('Ativo de coleção','Activo de colección'), dolar:T('Paridade em dólar','Paridad en dólares'), agro:T('Mega-agro/pecuária','Mega-agro/ganadería'), safra:T('Aquisição em safra','Adquisición en zafra'), sucessao:T('Sucessão','Sucesión'), espera:T('Custo da espera','Costo de esperar')};
    const est = Object.entries(rastro).filter(([k]) => mexeu.has(k)).map(([k, t]) => `• ${NOMES[k]}: ${t}`);
    const msg = [T('Private Desk · pedido de dossiê confidencial', 'Private Desk · pedido de dossier confidencial'), '', `${T('Nome','Nombre')}: ${v('nome')}`, `WhatsApp: ${fone}`, `Perfil: ${rot('perfil')}`, `${T('Alocação','Asignación')}: ${rot('faixa')}`, `${T('Preferência','Preferencia')}: ${rot('pref')}`,
      ...(est.length ? ['', T('Estudos simulados:', 'Estudios simulados:'), ...est] : []), '', `(${T('origem','origen')}: ${origem || T('Private Desk, acesso direto', 'Private Desk, acceso directo')}${ES ? ' · ES' : ''})`].join('\n');
    if(window.gravarLead) window.gravarLead({canal:'private-desk', nome: v('nome'), fone, faixa: v('faixa'), perfil: v('perfil'), pref: v('pref'),
      ok: true, consentimento: f.querySelector('.pd-aut').textContent.trim(), site: f.elements.site.value, ...(window.dadosAcompanhar ? window.dadosAcompanhar(f) : {})});
    if(window.eventoSite) window.eventoSite('lead', {content_name: 'private-desk'});   // sem faixa nem perfil: dado patrimonial não vai para Meta/Google
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    f.innerHTML = `<div class="pd-ok"><div class="pd-k">${T('Pedido registrado', 'Pedido registrado')}</div><h3>${T('Sua mensagem abriu no WhatsApp.', 'Su mensaje se abrió en WhatsApp.')}</h3><p>${T('Basta enviar. O dossiê segue em até um dia útil.', 'Solo tiene que enviarlo. El dossier llega en hasta un día hábil.')}</p><a class="pd-cta" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${T('Abrir o WhatsApp', 'Abrir WhatsApp')}</a></div>`;
  }

  /* ---------- ligar ---------- */
  $('cubR').oninput = () => { mexeu.add('colecao'); cubCalc(); }; $('usdR').oninput = () => { mexeu.add('dolar'); usdCalc(); };
  root.querySelectorAll('.pd-tabs [data-t]').forEach(b => b.onclick = () => { aba = b.dataset.t; root.querySelectorAll('.pd-tabs [data-t]').forEach(x => x.setAttribute('aria-selected', x === b)); mexeu.add(({agro:'agro', barter:'safra', sucessao:'sucessao', espera:'espera'})[aba]); pintarSim(); });
  root.addEventListener('click', e => { if(e.target.closest('[data-dossie]')){ e.preventDefault(); $('desk').scrollIntoView({behavior:'smooth'}); } });
  $('pdForm').addEventListener('submit', enviar);
  pintarSim(); atualizarTudo();
  if(window.eventoSite) window.eventoSite('view', {content_name: 'private-desk', lang: ES ? 'es' : 'pt'});
  window.__privateDesk = {SIM, rastro, calcular, itcmd, ES};
})();
