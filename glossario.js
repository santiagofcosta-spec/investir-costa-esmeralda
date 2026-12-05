/* Glossário (04/12/2026): siglas clicáveis em todo o site + botão "Glossário" no canto.
   Só visual: não muda texto (textContent continua igual), cálculo, ID nem dado.
   Para incluir um termo: acrescente em GLOSS (chave = como aparece no texto). */
(function(){
  const ES = new URLSearchParams(location.search).get('lang') === 'es';
  const L = (pt, es) => ES ? (es || pt) : pt;
  const GLOSS = {
    'CUB/SC': {nome:L('Custo Unitário Básico da Construção Civil de Santa Catarina','Costo Unitario Básico de la Construcción de Santa Catarina'),
      fonte:'Sinduscon (mensal)',
      oque:L('Quanto custa, em média, construir 1 m² em SC, calculado todo mês pelo sindicato da construção.','Cuánto cuesta, en promedio, construir 1 m² en SC, calculado cada mes por el sindicato de la construcción.'),
      pratica:L('Na compra na planta, as parcelas durante a obra costumam ser corrigidas pelo CUB: se o custo de construir sobe, o saldo devedor sobe junto.','En la compra en planos, las cuotas durante la obra suelen corregirse por el CUB: si sube el costo de construir, sube el saldo.')},
    'IGP-M': {nome:L('Índice Geral de Preços do Mercado','Índice General de Precios del Mercado'), fonte:'FGV (mensal)',
      oque:L('Inflação medida pela FGV, com peso grande de preços no atacado.','Inflación medida por la FGV, con mucho peso de precios mayoristas.'),
      pratica:L('É o índice mais usado para reajustar contratos de aluguel.','Es el índice más usado para ajustar contratos de alquiler.')},
    'IPCA': {nome:L('Índice Nacional de Preços ao Consumidor Amplo','Índice Nacional de Precios al Consumidor Amplio'), fonte:'IBGE (mensal)',
      oque:L('A inflação oficial do Brasil: quanto sobem os preços para as famílias.','La inflación oficial de Brasil: cuánto suben los precios para las familias.'),
      pratica:L('Serve de régua: um investimento só aumenta o patrimônio de verdade se render acima do IPCA.','Sirve de regla: una inversión solo aumenta el patrimonio de verdad si rinde por encima del IPCA.')},
    'CDI': {nome:L('Certificado de Depósito Interbancário','Certificado de Depósito Interbancario'), fonte:'B3 / Banco Central (diário)',
      oque:L('A taxa com que os bancos emprestam entre si; anda praticamente junto com a Selic.','La tasa con la que los bancos se prestan entre sí; acompaña casi exactamente a la Selic.'),
      pratica:L('É a referência da renda fixa (CDB, LCI, fundos DI). Comparamos o imóvel com "deixar o dinheiro no CDI".','Es la referencia de la renta fija. Comparamos el inmueble con "dejar el dinero en el CDI".')},
    'Selic': {nome:L('Taxa básica de juros da economia','Tasa básica de interés de la economía'), fonte:'Copom / Banco Central',
      oque:L('O juro definido pelo Banco Central a cada 45 dias. Puxa o CDI, o financiamento e a renda fixa.','El interés definido por el Banco Central cada 45 días. Arrastra el CDI, la financiación y la renta fija.'),
      pratica:L('Juro alto: a renda fixa rende mais e o crédito fica caro. Quando o juro cai, a renda fixa rende menos e o imóvel tende a ganhar procura.','Interés alto: la renta fija rinde más y el crédito se encarece. Cuando baja, la renta fija rinde menos y el inmueble suele ganar demanda.')},
    'INCC': {nome:L('Índice Nacional de Custo da Construção','Índice Nacional de Costo de la Construcción'), fonte:'FGV (mensal)',
      oque:L('Mede quanto sobe o custo de construir no Brasil todo (material e mão de obra).','Mide cuánto sube el costo de construir en todo Brasil (material y mano de obra).'),
      pratica:L('Algumas construtoras corrigem as parcelas da obra pelo INCC em vez do CUB.','Algunas constructoras corrigen las cuotas de obra por el INCC en lugar del CUB.')},
    'PTAX': {nome:L('Taxa de câmbio oficial do Banco Central','Tipo de cambio oficial del Banco Central'), fonte:'Banco Central (diário)',
      oque:L('A média oficial do dólar no dia, calculada pelo Banco Central.','El promedio oficial del dólar del día, calculado por el Banco Central.'),
      pratica:L('Usada para converter valores para investidores de fora (Paraguai, Argentina).','Se usa para convertir valores para inversores del exterior (Paraguay, Argentina).')},
    'VGV': {nome:L('Valor Geral de Vendas','Valor General de Ventas'), fonte:L('construtora','constructora'),
      oque:L('A soma do preço de todas as unidades de um empreendimento.','La suma del precio de todas las unidades de un emprendimiento.'),
      pratica:L('Mostra o tamanho do projeto e o quanto a construtora tem em jogo.','Muestra el tamaño del proyecto y cuánto tiene en juego la constructora.')},
    'ROI': {nome:L('Retorno sobre o investimento','Retorno sobre la inversión'), fonte:L('cálculo do simulador','cálculo del simulador'),
      oque:L('Quanto o dinheiro aplicado rendeu, em %, depois dos custos.','Cuánto rindió el dinero invertido, en %, después de los costos.'),
      pratica:L('No simulador: (valor de venda líquido + aluguel − tudo o que foi pago) ÷ tudo o que foi pago.','En el simulador: (venta neta + alquiler − todo lo pagado) ÷ todo lo pagado.')},
    'TIR': {nome:L('Taxa Interna de Retorno','Tasa Interna de Retorno'), fonte:L('cálculo do simulador','cálculo del simulador'),
      oque:L('Quanto o seu dinheiro rendeu por ano, em média, levando em conta quando cada valor saiu e quando voltou para você.','Cuánto rindió su dinero por año, en promedio, teniendo en cuenta cuándo salió cada valor y cuándo volvió a usted.'),
      pratica:L('No simulador entram, mês a mês: entrada e custos de compra, parcelas, aluguel líquido e, no fim, a venda já sem dívida, corretagem e imposto. Dá para comparar direto com o CDI ao ano.','En el simulador entran, mes a mes: anticipo y costos de compra, cuotas, alquiler neto y, al final, la venta ya sin deuda, comisión e impuesto. Se puede comparar directo con el CDI anual.')},
    'ITBI': {nome:L('Imposto sobre Transmissão de Bens Imóveis','Impuesto sobre Transmisión de Inmuebles'), fonte:L('prefeitura','municipalidad'),
      oque:L('Imposto municipal pago por quem compra, na transferência da escritura.','Impuesto municipal que paga el comprador al transferir la escritura.'),
      pratica:L('No simulador entra junto com cartório e registro (cerca de 3,5% do valor).','En el simulador entra junto con escribanía y registro (cerca del 3,5% del valor).')},
    'ITCMD': {nome:L('Imposto sobre Transmissão Causa Mortis e Doação','Impuesto sobre Herencias y Donaciones'), fonte:L('estado de SC','estado de SC'),
      oque:L('Imposto estadual sobre herança e doação.','Impuesto estatal sobre herencias y donaciones.'),
      pratica:L('Pesa no planejamento sucessório; é um dos motivos para avaliar uma holding.','Pesa en la planificación sucesoria; es uno de los motivos para evaluar una holding.')},
    'FipeZap': {nome:L('Índice FipeZap de preços de imóveis','Índice FipeZap de precios inmobiliarios'), fonte:'Fipe + Zap (mensal)',
      oque:L('Preço médio do m² anunciado em 56 cidades, calculado pela Fipe.','Precio medio del m² anunciado en 56 ciudades, calculado por la Fipe.'),
      pratica:L('É de onde vem a valorização de Itapema, Balneário Camboriú e Florianópolis no site.','Es de donde viene la valorización de Itapema, Balneário Camboriú y Florianópolis en el sitio.')},
    'IVG-R': {nome:L('Índice de Valores de Garantia de Imóveis Residenciais','Índice de Valores de Garantía de Inmuebles Residenciales'), fonte:'Banco Central (mensal)',
      oque:L('Valor de avaliação dos imóveis financiados no Brasil, segundo os bancos.','Valor de tasación de los inmuebles financiados en Brasil, según los bancos.'),
      pratica:L('Mostra a tendência do preço dos imóveis no país inteiro.','Muestra la tendencia del precio de los inmuebles en todo el país.')},
    'Focus': {nome:L('Boletim Focus do Banco Central','Boletín Focus del Banco Central'), fonte:L('Banco Central (semanal)','Banco Central (semanal)'),
      oque:L('Pesquisa semanal com cerca de 100 instituições sobre o que esperam para Selic, inflação e PIB.','Encuesta semanal a unas 100 instituciones sobre lo que esperan para Selic, inflación y PIB.'),
      pratica:L('Usamos a mediana do mercado para mostrar para onde a Selic deve ir, em vez de um palpite.','Usamos la mediana del mercado para mostrar hacia dónde iría la Selic, en lugar de una suposición.')},
    'Copom': {nome:L('Comitê de Política Monetária','Comité de Política Monetaria'), fonte:'Banco Central',
      oque:L('Grupo do Banco Central que decide a Selic a cada 45 dias.','Grupo del Banco Central que decide la Selic cada 45 días.'),
      pratica:L('Cada reunião pode mudar quanto rende a renda fixa.','Cada reunión puede cambiar cuánto rinde la renta fija.')},
    'holding': {nome:L('Holding patrimonial','Holding patrimonial'), fonte:L('planejamento','planificación'),
      oque:L('Empresa criada para ser dona dos imóveis da família.','Empresa creada para ser dueña de los inmuebles de la familia.'),
      pratica:L('Pode reduzir imposto sobre aluguel e facilitar a sucessão. Sempre com contador e advogado.','Puede reducir impuestos sobre alquiler y facilitar la sucesión. Siempre con contador y abogado.')},
    'Custo de oportunidade': {nome:L('Custo de oportunidade','Costo de oportunidad'), fonte:L('conceito','concepto'),
      oque:L('O que você deixa de ganhar ao escolher um investimento em vez de outro.','Lo que deja de ganar al elegir una inversión en lugar de otra.'),
      pratica:L('Por isso o site compara o imóvel com o mesmo dinheiro no CDI no mesmo período.','Por eso el sitio compara el inmueble con el mismo dinero en el CDI en el mismo período.')},
    'Saca 60 kg': {nome:L('Saca de soja de 60 kg','Bolsa de soja de 60 kg'), fonte:'Cepea / praças',
      oque:L('A unidade em que a soja é negociada no Brasil.','La unidad en la que se negocia la soja en Brasil.'),
      pratica:L('Para o produtor rural: quantas sacas equivalem ao imóvel.','Para el productor rural: cuántas bolsas equivalen al inmueble.')}
  };
  // apelidos -> chave
  const ALIAS = {'CUB':'CUB/SC','cub':'CUB/SC','SELIC':'Selic','Fipezap':'FipeZap','FIPEZAP':'FipeZap','Holding':'holding','custo de oportunidade':'Custo de oportunidade','Custo de Oportunidade':'Custo de oportunidade','saca de 60 kg':'Saca 60 kg','saca 60 kg':'Saca 60 kg','Saca 60kg':'Saca 60 kg','saca 60kg':'Saca 60 kg'};
  const chave = t => GLOSS[t] ? t : ALIAS[t];
  const RX = /(CUB\/SC|IGP-M|IVG-R|FipeZap|Fipezap|Custo de [Oo]portunidade|custo de oportunidade|[Ss]aca (?:de )?60 ?kg|\b(?:CUB|IPCA|CDI|Selic|SELIC|INCC|PTAX|VGV|ROI|TIR|ITBI|ITCMD|Focus|Copom|[Hh]olding)\b)/g;
  const PULA = 'SCRIPT,STYLE,NOSCRIPT,TEXTAREA,INPUT,SELECT,OPTION,BUTTON,A,CANVAS,SVG,TITLE,LABEL,ABBR,CODE,PRE,H1';
  const PULA_SEL = '.glo-pop,#glo-drawer,.glo-btn,#aprModo,[contenteditable],.no-glo,nav,.tabs,.nav4,#bloqueio';

  function marcar(raiz){
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {acceptNode(n){
      const p = n.parentElement; if(!p || !n.nodeValue || n.nodeValue.length < 2) return NodeFilter.FILTER_REJECT;
      if(PULA.includes(p.tagName) || p.closest(PULA_SEL) || p.closest('a,button,label,select,abbr,svg')) return NodeFilter.FILTER_REJECT;
      RX.lastIndex = 0; return RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }});
    const nos = []; while(w.nextNode()) nos.push(w.currentNode);
    for(const n of nos){
      const s = n.nodeValue, frag = document.createDocumentFragment(); let i = 0; RX.lastIndex = 0; let m;
      while((m = RX.exec(s))){
        const k = chave(m[0].replace(/^saca (?:de )?60 ?kg$/i,'Saca 60 kg').replace(/^custo de oportunidade$/i,'Custo de oportunidade'));
        if(!k) continue;
        if(m.index > i) frag.append(s.slice(i, m.index));
        const a = document.createElement('abbr'); a.className = 'glo'; a.dataset.g = k; a.tabIndex = 0; a.textContent = m[0];
        a.setAttribute('role','button'); a.setAttribute('aria-label', m[0] + ': ' + L('ver significado','ver significado'));
        frag.append(a); i = m.index + m[0].length;
      }
      if(i === 0) continue;
      if(i < s.length) frag.append(s.slice(i));
      n.replaceWith(frag);
    }
  }

  // popover
  let pop = null;
  function fechar(){ if(pop){ pop.remove(); pop = null; } }
  function abrir(el){
    fechar(); const g = GLOSS[el.dataset.g]; if(!g) return;
    pop = document.createElement('div'); pop.className = 'glo-pop'; pop.setAttribute('role','dialog');
    pop.innerHTML = `<div class="glo-k">${el.dataset.g}</div><div class="glo-n">${g.nome}</div><p>${g.oque}</p><p class="glo-p"><b>${L('Na prática','En la práctica')}:</b> ${g.pratica}</p><div class="glo-f">${L('Fonte','Fuente')}: ${g.fonte}</div>`;
    document.body.append(pop);
    const r = el.getBoundingClientRect(), pw = Math.min(340, innerWidth - 24);
    pop.style.width = pw + 'px';
    let x = Math.min(Math.max(12, r.left + r.width/2 - pw/2), innerWidth - pw - 12);
    let y = r.bottom + 8; const ph = pop.offsetHeight;
    if(y + ph > innerHeight - 8) y = Math.max(8, r.top - ph - 8);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('abbr.glo');
    if(a){ e.preventDefault(); e.stopPropagation(); (pop && pop.dataset.of === a.dataset.g) ? fechar() : (abrir(a), pop && (pop.dataset.of = a.dataset.g)); return; }
    if(pop && !e.target.closest('.glo-pop')) fechar();
  }, true);
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){ fechar(); fecharDrawer(); }
    if((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('abbr.glo')){ e.preventDefault(); abrir(e.target); }
  });
  addEventListener('scroll', fechar, {passive:true});

  // drawer (legenda completa)
  let drawer = null;
  function fecharDrawer(){ if(drawer){ drawer.classList.remove('on'); setTimeout(()=>{ if(drawer && !drawer.classList.contains('on')) drawer.hidden = true; }, 300); } }
  function abrirDrawer(){
    if(!drawer){
      drawer = document.createElement('aside'); drawer.id = 'glo-drawer'; drawer.setAttribute('aria-label', L('Glossário','Glosario'));
      drawer.innerHTML = `<div class="glo-dh"><div><div class="glo-k">${L('Legenda','Leyenda')}</div><h2>${L('Glossário dos índices','Glosario de índices')}</h2></div><button type="button" class="glo-x" aria-label="${L('Fechar','Cerrar')}">×</button></div>
        <input type="search" class="glo-busca" placeholder="${L('Buscar termo','Buscar término')}" aria-label="${L('Buscar termo','Buscar término')}">
        <dl>${Object.entries(GLOSS).map(([k,g])=>`<div class="glo-it" data-t="${(k+' '+g.nome).toLowerCase()}"><dt>${k} <span>${g.nome}</span></dt><dd>${g.oque}<br><b>${L('Na prática','En la práctica')}:</b> ${g.pratica}<em>${L('Fonte','Fuente')}: ${g.fonte}</em></dd></div>`).join('')}</dl>`;
      document.body.append(drawer);
      drawer.querySelector('.glo-x').onclick = fecharDrawer;
      drawer.querySelector('.glo-busca').oninput = e => { const q = e.target.value.trim().toLowerCase(); drawer.querySelectorAll('.glo-it').forEach(it => it.hidden = q && !it.dataset.t.includes(q)); };
    }
    drawer.hidden = false; requestAnimationFrame(()=>drawer.classList.add('on'));
    drawer.querySelector('.glo-busca').focus({preventScroll:true});
  }
  window.abrirGlossario = abrirDrawer;

  function iniciar(){
    const b = document.createElement('button'); b.type = 'button'; b.className = 'glo-btn no-print';
    b.innerHTML = `<span aria-hidden="true">Aa</span> ${L('Glossário','Glosario')}`; b.onclick = abrirDrawer;
    document.body.append(b);
    marcar(document.body);
    let t = null, ocupado = false;
    new MutationObserver(ms => {
      if(ocupado) return;
      if(!ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 ? !n.matches('abbr.glo,.glo-pop,#glo-drawer') : n.nodeType === 3))) return;
      clearTimeout(t); t = setTimeout(() => { ocupado = true; try{ marcar(document.body); } finally { setTimeout(()=>{ ocupado = false; }, 0); } }, 250);
    }).observe(document.body, {childList:true, subtree:true});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(iniciar, 400)); else setTimeout(iniciar, 400);
})();
