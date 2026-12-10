/* "Solicitar análise personalizada" + rastreio de campanha (04/12/2026).
   - Formulário curto (nome, WhatsApp, cidade, objetivo, valor, prazo) que monta a mensagem e abre o WhatsApp
     do Santiago. Nada é gravado em servidor: o visitante só envia a mensagem se quiser.
   - Origem da visita (utm_*, praca, perfil) guardada na aba (primeiro clique) e escrita no fim da mensagem,
     para saber de qual anúncio/praça o lead veio.
   - Pixel da Meta e Google: só se configurados em rastreio-config.js E aceitos no aviso de cookies.
     Eventos sem dado pessoal: PageView, ViewContent, Contact (clique no WhatsApp) e Lead (análise enviada).
   - Abre sozinho com ?analise=1 ou #analise (link de destino dos anúncios). ?perfil=private pré-seleciona acima de R$ 8 mi. */
(function(){
  const ES = new URLSearchParams(location.search).get('lang') === 'es';
  const L = (pt, es) => ES ? es : pt;
  const CFG = window.RASTREIO_CONFIG || {};
  const PIXEL = /^\d{8,20}$/.test(String(CFG.metaPixel || '')) ? String(CFG.metaPixel) : '';
  const GTAG = /^(G|AW)-[A-Z0-9]{4,20}$/i.test(String(CFG.googleTag || '')) ? String(CFG.googleTag) : '';
  // Gravação do lead no banco (etapa 2): só com apiLeads (https) e chavePublica preenchidos em rastreio-config.js.
  const API = /^https:\/\/[a-z0-9.-]+(\/[A-Za-z0-9._\/-]*)?$/.test(String(CFG.apiLeads || '')) ? String(CFG.apiLeads) : '';
  // só a chave PUBLICÁVEL (sb_publishable_...). Chave secreta, service_role ou JWT colada por engano é recusada.
  const CHAVE = /^sb_publishable_[A-Za-z0-9_-]{16,200}$/.test(String(CFG.chavePublica || '')) ? String(CFG.chavePublica) : '';
  if(CFG.chavePublica && !CHAVE) console.warn('rastreio-config.js: chavePublica recusada (use só a chave sb_publishable_). Gravação desligada.');
  const GRAVA = !!(API && CHAVE);
  window.LEAD_GRAVA = GRAVA;
  const ctt = (typeof CONTATO !== 'undefined') ? CONTATO : {primeiroNome:'Santiago', whatsapp:'5547992176060'};
  const limpa = s => String(s || '').replace(/[<>"'`\\]/g, '').trim().slice(0, 80);

  /* ---------- origem da visita ---------- */
  const CHAVES = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','praca','perfil'];
  const origem = (() => {
    const q = new URLSearchParams(location.search + '&' + location.hash.replace(/^#[^?]*\??/, ''));
    const nova = {}; CHAVES.forEach(k => { const v = q.get(k); if(v) nova[k] = limpa(v).slice(0, 60); });
    if(q.get('fbclid')) nova.clique = 'meta'; if(q.get('gclid')) nova.clique = 'google';
    try{
      const salvo = JSON.parse(sessionStorage.getItem('origemVisita') || 'null');
      if(salvo) return salvo;
      if(Object.keys(nova).length){ sessionStorage.setItem('origemVisita', JSON.stringify(nova)); }
    }catch{}
    return nova;
  })();
  // completo = mensagem do WhatsApp. Para Meta/Google (completo=false) vai só uma lista fechada: fonte e praça,
  // com caracteres limitados. Campanha, anúncio e perfil ficam de fora (a Meta e o Google já sabem a campanha).
  const seguro = t => String(t || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  const origemTxt = (completo = true) => {
    const o = origem;
    const partes = completo
      ? [o.utm_source, o.utm_campaign, o.praca && ('praça ' + o.praca), o.utm_content, o.perfil && ('perfil ' + o.perfil), !o.utm_source && o.clique].filter(Boolean)
      : [seguro(o.utm_source), o.praca && ('praça ' + seguro(o.praca)), !o.utm_source && seguro(o.clique)].filter(Boolean);
    return partes.length ? partes.join(' · ') : L('site (acesso direto)','sitio (acceso directo)');
  };

  /* ---------- consentimento + pixels ---------- */
  const CONS = 'consentimentoMedicao';
  const lerCons = () => { try{ return localStorage.getItem(CONS); }catch{ return null; } };
  let ligado = false;
  function carregar(){
    if(ligado) return; ligado = true;
    if(PIXEL){
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
        s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', PIXEL); window.fbq('track', 'PageView');
    }
    if(GTAG){
      const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GTAG); document.head.append(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', GTAG);
    }
  }
  const META_EV = {view:'ViewContent', contato:'Contact', lead:'Lead'}, G_EV = {view:'view_item', contato:'contact', lead:'generate_lead'};
  // dados do evento: nunca nome/telefone nem faixa de valor (patrimônio); só categoria e origem
  function evento(tipo, dados = {}){
    const d = Object.assign({origem: origemTxt(false).slice(0, 100)}, dados);
    try{ if(ligado && PIXEL && window.fbq) fbq('track', META_EV[tipo] || tipo, d); }catch{}
    try{ if(ligado && GTAG && window.gtag) gtag('event', G_EV[tipo] || tipo, d); }catch{}
    // dataLayer (Google Tag Manager) só depois do aceite, como o Pixel
    try{ if(ligado) (window.dataLayer = window.dataLayer || []).push({event: 'sfc_' + tipo, ...d}); }catch{}
  }
  window.eventoSite = evento;

  /* ---------- gravar o lead (etapa 2) ----------
     Não espera a resposta: o WhatsApp abre na hora, como sempre. Se o servidor falhar, nada muda para o visitante.
     Só é chamado depois da autorização marcada. */
  function gravarLead(dados){
    if(!GRAVA) return;
    // 2.6: formulário sem a 2ª caixa apaga deste navegador qualquer chave de acompanhamento anterior
    if(!dados.acompanhar && window.acompanhamentoApagar) window.acompanhamentoApagar();
    try{
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 8000);
      fetch(API, {method:'POST', mode:'cors', credentials:'omit', keepalive:true, signal:ctl.signal,
        headers:{'content-type':'application/json', apikey: CHAVE},
        body: JSON.stringify(Object.assign({idioma: ES ? 'es' : 'pt', origem, origemTexto: origemTxt()}, dados))})
        // 2.6: só com a 2ª caixa marcada o banco devolve a chave do acompanhamento (guardada só neste navegador)
        .then(r => r.ok ? r.json() : null).then(j => { if(dados.acompanhar && j && j.chave && window.acompanhamentoGuardar) window.acompanhamentoGuardar(j.chave); })
        .catch(() => {});
    }catch{}
  }
  window.gravarLead = gravarLead;
  /* 2.6 · 2ª caixa: SEPARADA, DESMARCADA e NÃO obrigatória (decisão do Santiago, 07/12). Só aparece com o banco ligado.
     Texto em português aprovado pelo Santiago em 07/12; a versão em espanhol é tradução (a revisar por ele). */
  const ACOMP = {
    pt: 'Autorizo também que o site registre, associado ao meu cadastro, as páginas, plantas, tours e simulações que eu visitar após enviar este formulário, apenas para o consultor entender o que me interessa. Estes dados não são enviados à Meta nem ao Google. Posso pedir a exclusão a qualquer momento.',
    es: 'Autorizo también que el sitio registre, asociado a mi registro, las páginas, plantas, tours y simulaciones que visite después de enviar este formulario, solo para que el consultor entienda lo que me interesa. Estos datos no se envían a Meta ni a Google. Puedo pedir que se borren en cualquier momento.'};
  window.caixaAcompanhar = cls => GRAVA ? `<label class="${cls}-ck ${cls}-acomp"><input type="checkbox" name="acomp"> <span class="${cls}-acomp-txt">${ES ? ACOMP.es : ACOMP.pt}</span></label>` : '';
  // o que vai junto do lead: só com a caixa marcada (true de verdade) e com o texto exato que o cliente viu
  window.dadosAcompanhar = form => { const c = form && form.elements.acomp; if(!GRAVA || !c || !c.checked) return {};
    const t = form.querySelector('[class$="-acomp-txt"]'); return {acompanhar: true, acompanharTexto: t ? t.textContent.trim() : ''}; };
  // texto da autorização: quando grava no banco, diz que guarda os dados (LGPD). Texto a revisar pelo Santiago antes de ligar.
  const autorizacao = (pt, es) => GRAVA ? L(
      `Autorizo ${ctt.primeiroNome} a guardar estes dados e a falar comigo pelo WhatsApp sobre esta análise. Posso pedir para apagar quando quiser.`,
      `Autorizo a ${ctt.primeiroNome} a guardar estos datos y a contactarme por WhatsApp sobre este análisis. Puedo pedir que se borren cuando quiera.`) : L(pt, es);

  function aviso(){
    if(!(PIXEL || GTAG)) return;
    const c = lerCons();
    if(c === 'sim'){ carregar(); return; }
    if(c === 'nao') return;
    const b = document.createElement('div'); b.className = 'cons-bar no-print'; b.setAttribute('role','region'); b.setAttribute('aria-label', L('Aviso de cookies','Aviso de cookies'));
    b.innerHTML = `<p>${L('Usamos cookies de medição (Meta e Google) para saber quais anúncios trazem visitas. Nenhum dado que você digitar é enviado a eles.','Usamos cookies de medición (Meta y Google) para saber qué anuncios traen visitas. Ningún dato que usted escriba se les envía.')}</p>
      <div><button type="button" data-c="nao">${L('Recusar','Rechazar')}</button><button type="button" data-c="sim" class="cons-ok">${L('Aceitar','Aceptar')}</button></div>`;
    b.addEventListener('click', e => { const v = e.target.dataset && e.target.dataset.c; if(!v) return;
      try{ localStorage.setItem(CONS, v); }catch{} b.remove(); if(v === 'sim') carregar(); });
    document.body.append(b);
  }

  /* ---------- formulário ---------- */
  const OBJ = [['renda',L('Renda de aluguel','Renta de alquiler')],['valoriza',L('Valorização do patrimônio','Valorización del patrimonio')],['veraneio',L('Veranear e alugar no resto do ano','Veranear y alquilar el resto del año')],
    ['protecao',L('Proteção patrimonial / sucessão (holding)','Protección patrimonial / sucesión (holding)')],['safra',L('Pagar com a safra (agro)','Pagar con la cosecha (agro)')],['morar',L('Morar no litoral','Vivir en el litoral')]];
  const FAIXA = [['ate1',L('Até R$ 1 milhão','Hasta R$ 1 millón')],['1a3',L('R$ 1 a 3 milhões','R$ 1 a 3 millones')],['3a8',L('R$ 3 a 8 milhões','R$ 3 a 8 millones')],['8mais',L('Acima de R$ 8 milhões','Más de R$ 8 millones')]];
  const PRAZO = [['agora',L('Agora (próximos 30 dias)','Ahora (próximos 30 días)')],['3m',L('Em até 3 meses','En hasta 3 meses')],['6a12',L('Em 6 a 12 meses','En 6 a 12 meses')],['estudo',L('Só estudando, sem pressa','Solo estudiando, sin apuro')]];
  const opts = (arr, sel) => arr.map(([v, t]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${t}</option>`).join('');
  let dlg = null, contexto = '';

  function montar(){
    dlg = document.createElement('div'); dlg.id = 'analiseDlg'; dlg.className = 'an-ov'; dlg.hidden = true;
    dlg.setAttribute('role','dialog'); dlg.setAttribute('aria-modal','true'); dlg.setAttribute('aria-labelledby','anTit');
    const pre = origem.perfil === 'private' ? '8mais' : '';   // Private Desk = R$ 8 mi+ (04/12/2026)
    dlg.innerHTML = `<div class="an-box">
      <button type="button" class="an-x" aria-label="${L('Fechar','Cerrar')}">×</button>
      <div class="an-passo" data-p="1">
        <div class="an-k">${L('Análise personalizada · sem custo','Análisis personalizado · sin costo')}</div>
        <h2 id="anTit">${L('Receba a conta feita para o seu caso','Reciba la cuenta hecha para su caso')}</h2>
        <p class="an-sub">${L(`Em até 1 dia útil, ${ctt.primeiroNome} responde com as unidades que fazem sentido para o seu objetivo, a simulação com o valor real e o comparativo com o CDI.`,`En hasta 1 día hábil, ${ctt.primeiroNome} responde con las unidades que tienen sentido para su objetivo, la simulación con el valor real y la comparación con el CDI.`)}</p>
        <form class="an-form" novalidate>
          <label>${L('Seu nome','Su nombre')}<input name="nome" autocomplete="name" required maxlength="60"></label>
          <label>WhatsApp<input name="fone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="22" placeholder="${L('(DDD) 9 0000-0000','+595 9xx xxx xxx')}"></label>
          <label>${L('Cidade onde mora','Ciudad donde vive')}<input name="cidade" autocomplete="address-level2" maxlength="50"></label>
          <label>${L('Objetivo principal','Objetivo principal')}<select name="obj" required><option value="">${L('Escolha','Elija')}</option>${opts(OBJ)}</select></label>
          <label>${L('Quanto pretende investir','Cuánto piensa invertir')}<select name="faixa" required><option value="">${L('Escolha','Elija')}</option>${opts(FAIXA, pre)}</select></label>
          <label>${L('Quando','Cuándo')}<select name="prazo"><option value="">${L('Escolha','Elija')}</option>${opts(PRAZO)}</select></label>
          <label class="an-ck"><input type="checkbox" name="ok" required> <span class="an-aut">${autorizacao(`Autorizo ${ctt.primeiroNome} a falar comigo pelo WhatsApp sobre esta análise.`,`Autorizo a ${ctt.primeiroNome} a contactarme por WhatsApp sobre este análisis.`)}</span></label>
          ${window.caixaAcompanhar('an')}
          <label class="an-hp" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>
          <p class="an-err" role="alert" hidden></p>
          <button type="submit" class="an-cta">${L('Solicitar minha análise','Solicitar mi análisis')}</button>
          <p class="an-lgpd">${GRAVA ? L('Seus dados ficam guardados com segurança, só para o consultor responder você. Nada vai para anúncios. Para apagar, é só pedir pelo WhatsApp.','Sus datos quedan guardados con seguridad, solo para que el consultor le responda. Nada va a anuncios. Para borrarlos, basta pedirlo por WhatsApp.') : L('Seus dados vão só para o WhatsApp do consultor, na mensagem que você mesmo envia. Não ficam salvos neste site.','Sus datos van solo al WhatsApp del consultor, en el mensaje que usted mismo envía. No quedan guardados en este sitio.')}</p>
        </form>
      </div>
      <div class="an-passo" data-p="2" hidden>
        <div class="an-k">${L('Quase pronto','Casi listo')}</div>
        <h2>${L('Sua mensagem abriu no WhatsApp','Su mensaje se abrió en WhatsApp')}</h2>
        <p class="an-sub">${L('É só tocar em enviar. Se o WhatsApp não abriu, use o botão abaixo.','Solo toque en enviar. Si WhatsApp no se abrió, use el botón de abajo.')}</p>
        <a class="an-cta" id="anWaDe" target="_blank" rel="noopener" href="#">${L('Abrir o WhatsApp','Abrir WhatsApp')}</a>
      </div></div>`;
    document.body.append(dlg);
    dlg.querySelector('.an-x').onclick = fechar;
    dlg.addEventListener('click', e => { if(e.target === dlg) fechar(); });
    dlg.querySelector('form').addEventListener('submit', enviar);
  }

  function enviar(e){
    e.preventDefault();
    const f = e.target, v = n => limpa(f.elements[n].value), err = dlg.querySelector('.an-err');
    const fone = v('fone').replace(/[^\d+]/g, '');
    const falta = !v('nome') ? L('Escreva o seu nome.','Escriba su nombre.') : fone.replace(/\D/g,'').length < 10 ? L('Confira o WhatsApp com DDD.','Verifique el WhatsApp con el código de área.')
      : !v('obj') ? L('Escolha o objetivo.','Elija el objetivo.') : !v('faixa') ? L('Escolha quanto pretende investir.','Elija cuánto piensa invertir.') : !f.elements.ok.checked ? L('Marque a autorização para o contato.','Marque la autorización de contacto.') : '';
    if(falta){ err.textContent = falta; err.hidden = false; return; }
    err.hidden = true;
    const nomeDe = (arr, k) => (arr.find(x => x[0] === k) || [,''])[1];
    const linhas = [
      L(`Olá ${ctt.primeiroNome}! Quero uma análise personalizada.`,`¡Hola ${ctt.primeiroNome}! Quiero un análisis personalizado.`),
      '', `${L('Nome','Nombre')}: ${v('nome')}`, `WhatsApp: ${fone}`,
      v('cidade') ? `${L('Cidade','Ciudad')}: ${v('cidade')}` : null,
      `${L('Objetivo','Objetivo')}: ${nomeDe(OBJ, v('obj'))}`, `${L('Valor','Valor')}: ${nomeDe(FAIXA, v('faixa'))}`,
      v('prazo') ? `${L('Quando','Cuándo')}: ${nomeDe(PRAZO, v('prazo'))}` : null,
      contexto ? `${L('Vi no site','Vi en el sitio')}: ${contexto}` : null,
      '', `(${L('origem','origen')}: ${origemTxt()})`
    ].filter(x => x !== null);
    const url = `https://wa.me/${ctt.whatsapp}?text=${encodeURIComponent(linhas.join('\n'))}`;
    gravarLead({canal:'site-analise', nome: v('nome'), fone, cidade: v('cidade'), obj: v('obj'), faixa: v('faixa'), prazo: v('prazo'),
      contexto, ok: true, consentimento: dlg.querySelector('.an-aut').textContent.trim(), site: f.elements.site.value, ...window.dadosAcompanhar(f)});
    evento('lead', {objetivo: v('obj'), prazo: v('prazo') || 'nd', content_name: 'analise-personalizada'});   // sem faixa de valor: dado financeiro não vai para Meta/Google
    dlg.querySelector('#anWaDe').href = url;
    dlg.querySelector('[data-p="1"]').hidden = true; dlg.querySelector('[data-p="2"]').hidden = false;
    window.open(url, '_blank', 'noopener');
  }

  function abrir(ctx){
    if(!dlg) montar();
    contexto = limpa(ctx || '');
    dlg.querySelector('[data-p="1"]').hidden = false; dlg.querySelector('[data-p="2"]').hidden = true;
    dlg.hidden = false; document.documentElement.classList.add('an-aberto');
    setTimeout(() => dlg.querySelector('input[name="nome"]').focus({preventScroll:true}), 50);
    evento('view', {content_name: 'formulario-analise'});
  }
  function fechar(){ if(!dlg) return; dlg.hidden = true; document.documentElement.classList.remove('an-aberto'); }
  window.abrirAnalise = abrir;
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && dlg && !dlg.hidden) fechar(); });

  // qualquer clique para o WhatsApp vira evento "Contact" (sem o texto da mensagem)
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if(a && !a.closest('#analiseDlg')) evento('contato', {content_name: a.id || 'whatsapp'});
    const b = e.target.closest && e.target.closest('[data-analise]');
    if(b){ e.preventDefault(); abrir(b.getAttribute('data-analise')); }
  });

  function botao(txt, ctx, cls){ const b = document.createElement('button'); b.type = 'button'; b.className = cls || 'btn btn-cta an-btn'; b.setAttribute('data-analise', ctx); b.textContent = txt; return b; }
  // tráfego ultra high ticket vai para o ambiente separado (Private Desk)
  if(new URLSearchParams(location.search).get('ticket') === 'ultra' && !/private-desk-trofeus/.test(location.pathname)){ location.replace('private-desk-trofeus.html' + location.search + location.hash); return; }
  function iniciar(){
    aviso();
    const ct = document.querySelector('section.contato');
    if(ct && !document.getElementById('pdLink')){ const a = document.createElement('a'); a.id = 'pdLink'; a.href = 'private-desk-trofeus.html' + (ES ? '?lang=es' : ''); a.className = 'pd-entrada';
      a.textContent = L('Private Desk · ativos troféu acima de R$ 8 milhões →','Private Desk · activos trofeo de más de R$ 8 millones →'); ct.after(a); }
    const wb = document.getElementById('waBox'); if(wb) wb.before(botao(L('Solicitar análise personalizada','Solicitar análisis personalizado'), L('seção de contato','sección de contacto')));
    const aw = document.getElementById('acompWA'); if(aw) aw.after(botao(L('Solicitar análise personalizada','Solicitar análisis personalizado'), L('apresentação do consultor','presentación del consultor'), 'btn an-btn an-btn2'));
    const q = new URLSearchParams(location.search);
    if(q.get('analise') === '1' || /^#analise\b/.test(location.hash)) abrir(origem.utm_content ? L('anúncio ','anuncio ') + origem.utm_content : '');
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(iniciar, 500)); else setTimeout(iniciar, 500);
})();
