/* Roteiros de Reels / TikTok (Área restrita > Montar campanha > Roteiros, 04/12/2026).
   Cada roteiro: GANCHO visual (0–3 s) → CORPO com números e benefícios (3 cenas) → CTA para a análise personalizada.
   Os números vêm do site (Banco Central, Focus, FipeZap, Sinduscon, Cepea) e mudam sozinhos quando os dados mudam.
   Escassez só estrutural (a orla não cresce) e exclusividade como checklist do que avaliar, nunca promessa de um imóvel
   específico. Teleprompter em tela cheia para gravar com o celular. */
(function(){
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nf = (v, d = 0, es) => Number(v).toLocaleString(es ? 'es-PY' : 'pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
  const R = (v, es) => 'R$ ' + nf(Math.round(v), 0, es);
  const rendaMes = (v, selic) => v * (Math.pow(1 + Math.max(0, (selic - 0.10) / 100 * 0.85), 1/12) - 1);

  function roteiros(praca, perfil, n){
    const es = praca.idioma.includes('es') && !praca.idioma.includes('pt');
    const bil = praca.idioma.includes('es') && praca.idioma.includes('pt');
    const priv = perfil !== 'invest', agro = praca.id === 'agro' || praca.segmento === 'mega-agro-pecuaria';
    const base = perfil === 'ultra' ? 20e6 : priv ? 5e6 : 1e6;
    const r0 = rendaMes(base, n.selic), r1 = n.focusSelic != null ? rendaMes(base, n.focusSelic) : null;
    const soja = (typeof REFS !== 'undefined' && REFS.soja && REFS.soja.hoje && REFS.soja.hoje.v) || null;
    const CTA = {visual:'Você olhando para a câmera, na varanda ou na orla. Texto grande na tela.', tela:'Comente ANÁLISE', fala:'Quer essa conta feita para o seu caso, com o imóvel e o valor reais? Comenta ANÁLISE ou toca no link: eu te mando a análise personalizada, sem compromisso.'};
    const CTA_ES = {visual:'Usted mirando a la cámara, en el balcón o en la costa. Texto grande en pantalla.', tela:'Comente ANÁLISIS', fala:'¿Quiere esta cuenta hecha para su caso, con el inmueble y el valor reales? Comente ANÁLISIS o toque el enlace: le envío el análisis personalizado, sin compromiso.'};
    const L = [];

    const juro = {id:'juro', gatilho:'oportunidade', titulo:'O juro vai cair (e o seu rendimento também)', dur:'25–30 s',
      gancho:{visual:'Celular na mão mostrando o app do banco; corte seco para o mar.', tela:'Seu dinheiro vai render MENOS', fala:`Se você tem ${R(base)} parado no banco, presta atenção.`},
      corpo:[
        {visual:'Gráfico da Selic (modo apresentação do site, tela 3).', tela:`Selic hoje: ${nf(n.selic,2)}%`, fala:`Hoje a Selic está em ${nf(n.selic,2)}%. Esse dinheiro rende uns ${R(r0)} por mês, já sem imposto.`},
        {visual:'Números aparecendo um a um (tela 5 do modo apresentação).', tela: r1 != null ? `Fim de ${n.focusAno}: ${nf(n.focusSelic,2)}%` : 'O juro deve cair', fala: r1 != null ? `Só que o próprio mercado, no Boletim Focus do Banco Central, espera ${nf(n.focusSelic,2)}% no fim de ${n.focusAno}. Aí o mesmo dinheiro rende uns ${R(r1)}: ${R(r0 - r1)} a menos todo mês.` : 'E o próprio mercado espera juro menor nos próximos anos.'},
        {visual:'Drone na orla da Costa Esmeralda.', tela:'Juro cai → imóvel ganha procura', fala:'Historicamente, quando a renda fixa rende menos, o imóvel bem localizado ganha procura. Quem entra antes, entra pelo preço de hoje.'}],
      cta:CTA, legenda:`Selic ${nf(n.selic,2)}% hoje${r1 != null ? `, ${nf(n.focusSelic,2)}% esperada para o fim de ${n.focusAno} (Boletim Focus)` : ''}. Quanto isso muda o seu rendimento? Comente ANÁLISE. Fonte: Banco Central.`,
      fonte:'Banco Central (Selic, CDI) e Boletim Focus. CDI ≈ Selic − 0,10 p.p., líquido de 15% de IR.'};

    const cem = {id:'cem', gatilho:'retorno', titulo:'R$ 100 em 2020: imóvel × banco', dur:'20–25 s',
      gancho:{visual:'Uma nota de R$ 100 na areia, com o mar atrás.', tela:'R$ 100 em 2020…', fala:'Quem colocou cem reais aqui em 2020 tem hoje…'},
      corpo:[
        {visual:'Corte para prédios de Itapema.', tela:`Imóvel em Itapema: R$ ${nf(100 + n.valIt)}`, fala:`…${nf(100 + n.valIt)} reais em metro quadrado em Itapema, pelo índice FipeZap.`},
        {visual:'Tela do app do banco.', tela:`CDI: R$ ${nf(100 + n.cdi)}`, fala:`No CDI, no mesmo período, os mesmos cem reais viraram ${nf(100 + n.cdi)}.`},
        {visual:'Varanda com vista para o mar, pôr do sol.', tela:'E sem contar o aluguel', fala:'E isso sem contar o aluguel de temporada, que o imóvel paga e o banco não.'}],
      cta:CTA, legenda:`Dez/2020 a ${n.mes}: m² de Itapema +${nf(n.valIt)}% (FipeZap) × CDI +${nf(n.cdi)}% (Banco Central). Histórico não garante o futuro. Comente ANÁLISE.`,
      fonte:`FipeZap (Itapema) e Banco Central (CDI), dez/2020 a ${n.mes}.`};

    const orla = {id:'orla', gatilho:'escassez', titulo:'Não existe fábrica de frente mar', dur:'20–25 s',
      gancho:{visual:'Drone baixo correndo rente à orla, sem cortes.', tela:'Não existe fábrica de frente mar', fala:'Tem uma coisa que nenhuma construtora consegue fazer.'},
      corpo:[
        {visual:'Linha da orla vista de cima, de ponta a ponta.', tela:'A orla tem tamanho fixo', fala:'Fabricar mais frente mar. A orla da Costa Esmeralda tem o tamanho que tem.'},
        {visual:'Prédio em obra de frente para o mar.', tela:'Cada lançamento é único', fala:'Por isso cada lançamento de frente para o mar é um ativo que não se repete.'},
        {visual:'Planta do andar alto, vista para o mar.', tela:'As melhores vistas saem primeiro', fala:'E dentro dele as melhores vistas e os andares mais altos são os primeiros a sair.'}],
      cta:CTA, legenda:'A orla não cresce. Quer saber o que ainda está disponível de frente para o mar na Costa Esmeralda? Comente ANÁLISE.',
      fonte:'escassez estrutural. Não diga "últimas unidades" sem conferir o espelho de vendas do empreendimento.'};

    const cub = {id:'cub', gatilho:'escassez', titulo:'O preço da planta sobe todo mês', dur:'20–25 s',
      gancho:{visual:'Guindaste girando no canteiro de obras.', tela:`+${nf(n.cub12,1)}% em 12 meses`, fala:'O preço do imóvel na planta tem um relógio. E ele não para.'},
      corpo:[
        {visual:'Texto na tela sobre a obra.', tela:'CUB/SC = custo de construir', fala:`É o CUB, o custo de construir em Santa Catarina. Subiu ${nf(n.cub12,1)}% nos últimos 12 meses.`},
        {visual:'Tabela de preços na mão (sem mostrar valores).', tela:'Parcelas e tabelas acompanham o CUB', fala:'Na compra na planta, as parcelas e as próximas tabelas acompanham esse custo.'},
        {visual:'Você assinando, close na caneta.', tela:'Quem decide antes, paga a tabela de hoje', fala:'Quem decide antes entra pela tabela de hoje. Quem espera, paga a de amanhã.'}],
      cta:CTA, legenda:`CUB/SC +${nf(n.cub12,1)}% em 12 meses (Sinduscon, ${n.cubMes}). O que isso muda na sua compra? Comente ANÁLISE.`,
      fonte:`Sinduscon (CUB/SC, ${n.cubMes}).`};

    const elite = {id:'elite', gatilho:'exclusividade', titulo:'O que quem compra acima de R$ 5 milhões olha primeiro', dur:'30–35 s',
      gancho:{visual:'Porta do elevador abrindo direto dentro do apartamento.', tela:'Privacidade não aparece no folder', fala:'Quem compra acima de cinco milhões não começa pela piscina.'},
      corpo:[
        {visual:'Hall privativo, um apartamento por andar.', tela:'1. Privacidade', fala:'Primeiro, privacidade: quantos apartamentos por andar, elevador privativo, quem cruza com você no hall.'},
        {visual:'Close em esquadria, pé-direito, laje.', tela:'2. Padrão construtivo', fala:'Segundo, o que não aparece na foto: pé-direito, esquadrias, acústica, quem constrói e o histórico de entregas.'},
        {visual:'Vista definitiva para o mar, sem prédio na frente.', tela:'3. Vista que ninguém tira', fala:'Terceiro, a vista: se ninguém pode construir na sua frente, ela é patrimônio. Se pode, é empréstimo.'}],
      cta:{...CTA, tela:'Análise reservada', fala:'Se você está nesse momento, eu faço uma análise reservada: os imóveis que passam nesses três filtros e os números de cada um. Toca no link.'},
      legenda:'Privacidade, padrão construtivo e vista definitiva: os 3 filtros do alto padrão na Costa Esmeralda. Análise reservada pelo link.',
      fonte:'checklist de avaliação. Ao mostrar um imóvel, cite só o que ele de fato tem.'};

    const sacas = {id:'sacas', gatilho:'oportunidade', titulo:'Quantas sacas vale um apartamento frente mar?', dur:'20–25 s',
      gancho:{visual:'Saca de soja na areia, mar ao fundo.', tela:'Quantas sacas vale o mar?', fala:'Produtor, quantas sacas vale um apartamento de frente pro mar?'},
      corpo:[
        {visual:'Número grande na tela.', tela: soja ? `Soja: ${R(soja)}/saca` : 'O preço da saca hoje', fala: soja ? `Com a saca a ${R(soja)}, um imóvel de ${R(1.5e6)} vale umas ${nf(1.5e6 / soja)} sacas.` : 'Dá pra fazer a conta do imóvel em sacas, com o preço de hoje.'},
        {visual:'Calendário: março e setembro em destaque.', tela:'Parcelas em março e setembro', fala:'E dá pra pagar no ritmo da colheita, com parcelas em março e setembro.'},
        {visual:'Família na varanda com vista para o mar.', tela:'O lucro da safra vira patrimônio', fala:'O lucro da fazenda vira patrimônio no litoral, longe do risco do campo.'}],
      cta:CTA, legenda:'Imóvel frente mar pago no ritmo da safra. Quantas sacas vale o seu? Comente ANÁLISE.',
      fonte: soja ? 'Cepea/praças (preço da saca no site). Condição de pagamento na safra: confirmar por empreendimento.' : 'condição de pagamento na safra: confirmar por empreendimento.'};

    const juroES = {id:'juro-es', gatilho:'oportunidad', titulo:'El interés va a bajar en Brasil', dur:'25–30 s', es:true,
      gancho:{visual:'Celular con la app del banco; corte seco al mar.', tela:'¿Inmueble frente al mar en Brasil?', fala:'Si usted piensa invertir en Brasil, preste atención a este dato.'},
      corpo:[
        {visual:'Gráfico de la Selic.', tela:`Selic hoy: ${nf(n.selic,2,1)}%`, fala:`Hoy la tasa básica de Brasil está en ${nf(n.selic,2,1)}% al año.`},
        {visual:'Números apareciendo.', tela: n.focusSelic != null ? `Fin de ${n.focusAno}: ${nf(n.focusSelic,2,1)}%` : 'El interés va a bajar', fala: n.focusSelic != null ? `Y el propio mercado, en el Boletín Focus del Banco Central, espera ${nf(n.focusSelic,2,1)}% a fines de ${n.focusAno}.` : 'Y el mercado espera intereses más bajos.'},
        {visual:'Drone sobre la costa de la Costa Esmeralda.', tela:'Interés baja → inmueble gana demanda', fala:'Cuando el interés baja, el inmueble bien ubicado suele ganar demanda. Quien entra antes, entra al precio de hoy.'}],
      cta:CTA_ES, legenda:`Selic ${nf(n.selic,2,1)}% hoy. ¿Cómo cambia su inversión en Brasil? Comente ANÁLISIS. Fuente: Banco Central de Brasil.`,
      fonte:'Banco Central de Brasil (Selic) y Boletín Focus.'};
    const cemES = {...cem, id:'cem-es', gatilho:'retorno', titulo:'R$ 100 en 2020: inmueble × banco', es:true,
      gancho:{visual:'Un billete en la arena, con el mar atrás.', tela:'R$ 100 en 2020…', fala:'Quien puso cien reales acá en 2020, hoy tiene…'},
      corpo:[
        {visual:'Edificios de Itapema.', tela:`Inmueble en Itapema: R$ ${nf(100 + n.valIt,0,1)}`, fala:`…${nf(100 + n.valIt,0,1)} reales en metro cuadrado en Itapema, según el índice FipeZap.`},
        {visual:'App del banco.', tela:`CDI: R$ ${nf(100 + n.cdi,0,1)}`, fala:`En la renta fija brasileña, en el mismo período, ${nf(100 + n.cdi,0,1)}.`},
        {visual:'Balcón con vista al mar.', tela:'Y sin contar el alquiler', fala:'Y sin contar el alquiler de temporada.'}],
      cta:CTA_ES, legenda:`Dic/2020 a ${n.mes}: m² de Itapema +${nf(n.valIt,0,1)}% (FipeZap) × CDI +${nf(n.cdi,0,1)}%. El historial no garantiza el futuro. Comente ANÁLISIS.`};

    if(!es){
      if(priv) L.push(elite);
      L.push(juro, cem, orla);
      if(agro) L.push(sacas);
      if(!priv) L.push(cub);
    }
    if(es || bil) L.push(juroES, cemES);
    return L;
  }

  const texto = r => [`${r.titulo} (${r.dur})`, '',
    `GANCHO (0–3 s)`, `  Imagem: ${r.gancho.visual}`, `  Na tela: ${r.gancho.tela}`, `  Fala: ${r.gancho.fala}`, '',
    ...r.corpo.flatMap((c, i) => [`CORPO ${i + 1}`, `  Imagem: ${c.visual}`, `  Na tela: ${c.tela}`, `  Fala: ${c.fala}`, '']),
    `CTA`, `  Imagem: ${r.cta.visual}`, `  Na tela: ${r.cta.tela}`, `  Fala: ${r.cta.fala}`, '',
    `Legenda: ${r.legenda}`, `Fonte dos números: ${r.fonte}`].join('\n');
  const falas = r => [r.gancho.fala, ...r.corpo.map(c => c.fala), r.cta.fala];

  /* ---------- teleprompter ---------- */
  let tp = null, raf = 0, vel = 1.2, rodando = false;
  function teleprompter(r){
    if(!tp){
      tp = document.createElement('div'); tp.id = 'tpModo'; tp.setAttribute('role','dialog'); tp.setAttribute('aria-label','Teleprompter');
      tp.innerHTML = `<div class="tp-bar"><button type="button" data-tp="play">▶ Rolar</button><button type="button" data-tp="menos">−</button><span class="tp-vel"></span><button type="button" data-tp="mais">+</button><button type="button" data-tp="topo">Início</button><button type="button" data-tp="sair" aria-label="Fechar">×</button></div><div class="tp-txt"></div>`;
      document.body.append(tp);
      tp.addEventListener('click', e => { const a = e.target.dataset && e.target.dataset.tp; if(!a) return;
        if(a === 'play') alternar(); if(a === 'menos') vel = Math.max(.4, vel - .2); if(a === 'mais') vel = Math.min(4, vel + .2);
        if(a === 'topo') tp.querySelector('.tp-txt').scrollTop = 0; if(a === 'sair') fecharTp(); mostrarVel(); });
      document.addEventListener('keydown', e => { if(!tp || tp.hidden) return; if(e.key === 'Escape') fecharTp(); if(e.key === ' '){ e.preventDefault(); alternar(); } });
    }
    tp.querySelector('.tp-txt').innerHTML = `<div class="tp-esp"></div>${falas(r).map(f => `<p>${esc(f)}</p>`).join('')}<div class="tp-esp"></div>`;
    tp.querySelector('.tp-txt').scrollTop = 0; tp.hidden = false; document.documentElement.classList.add('apr-aberto'); mostrarVel();
  }
  const mostrarVel = () => { if(!tp) return; tp.querySelector('.tp-vel').textContent = 'velocidade ' + vel.toFixed(1); tp.querySelector('[data-tp="play"]').textContent = rodando ? '❚❚ Pausar' : '▶ Rolar'; };
  function alternar(){ rodando = !rodando; mostrarVel(); cancelAnimationFrame(raf); if(rodando){ const el = tp.querySelector('.tp-txt'); let acc = 0; const step = () => { acc += vel; if(acc >= 1){ el.scrollTop += Math.floor(acc); acc -= Math.floor(acc); } if(rodando) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); } }
  function fecharTp(){ rodando = false; cancelAnimationFrame(raf); if(tp) tp.hidden = true; document.documentElement.classList.remove('apr-aberto'); }

  /* ---------- tela ---------- */
  window.pintarRoteiros = function(el, praca, perfil, n){
    if(!el) return;
    const rs = roteiros(praca, perfil, n);
    el.innerHTML = `<p class="note" style="margin-top:14px">${rs.length} roteiros para <b>${esc(praca.nome)}</b>${perfil === 'private' ? ' · perfil Private' : ''}. Estrutura: gancho visual (0–3 s) → corpo com números e benefícios → CTA para a análise personalizada. Os números se atualizam sozinhos com os dados do site. Grave em 9:16, legenda na tela sempre (a maioria assiste sem som).</p>
      <div class="rt-lista">${rs.map((r, i) => `<article class="rt">
        <div class="rt-h"><span class="mc-tag mc-${r.gatilho === 'retorno' ? 'retorno' : r.gatilho.startsWith('escass') ? 'escassez' : 'oportunidade'}">${esc(r.gatilho)}</span> <span class="note">${r.es ? 'ES' : 'PT'} · ${esc(r.dur)}</span></div>
        <h3>${esc(r.titulo)}</h3>
        <ol class="rt-cenas">
          <li class="rt-g"><b>Gancho · 0–3 s</b><div class="rt-tela">${esc(r.gancho.tela)}</div><div class="rt-img">🎬 ${esc(r.gancho.visual)}</div><div class="rt-fala">“${esc(r.gancho.fala)}”</div></li>
          ${r.corpo.map((c, k) => `<li><b>Corpo ${k + 1}</b><div class="rt-tela">${esc(c.tela)}</div><div class="rt-img">🎬 ${esc(c.visual)}</div><div class="rt-fala">“${esc(c.fala)}”</div></li>`).join('')}
          <li class="rt-c"><b>CTA</b><div class="rt-tela">${esc(r.cta.tela)}</div><div class="rt-img">🎬 ${esc(r.cta.visual)}</div><div class="rt-fala">“${esc(r.cta.fala)}”</div></li>
        </ol>
        <div class="rt-leg"><b>Legenda:</b> ${esc(r.legenda)}</div>
        <div class="mc-adf">Fonte: ${esc(r.fonte)}</div>
        <div class="mc-adb"><button type="button" class="btn ghost" data-rt-copiar="${i}">Copiar roteiro</button><button type="button" class="btn ghost" data-rt-leg="${i}">Copiar legenda</button><button type="button" class="btn" data-rt-tp="${i}">Abrir teleprompter</button></div>
      </article>`).join('')}</div>
      <div class="mc-acoes"><button type="button" class="btn btn-cta" id="rtTodos">Copiar todos os roteiros</button><span class="note" id="rtMsg" aria-live="polite"></span></div>`;
    const msg = t => { const m = el.querySelector('#rtMsg'); if(m){ m.textContent = t; setTimeout(() => { if(m.textContent === t) m.textContent = ''; }, 2500); } };
    const copiar = t => navigator.clipboard.writeText(t).then(() => msg('Copiado.'), () => msg('Não consegui copiar.'));
    el.querySelectorAll('[data-rt-copiar]').forEach(b => b.onclick = () => copiar(texto(rs[+b.dataset.rtCopiar])));
    el.querySelectorAll('[data-rt-leg]').forEach(b => b.onclick = () => copiar(rs[+b.dataset.rtLeg].legenda));
    el.querySelectorAll('[data-rt-tp]').forEach(b => b.onclick = () => teleprompter(rs[+b.dataset.rtTp]));
    el.querySelector('#rtTodos').onclick = () => copiar(rs.map(texto).join('\n\n— — —\n\n'));
  };
  window.__roteiros = {roteiros, texto};
})();
