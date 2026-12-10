/* Acompanhamento da navegação (Fase 2.6, 10/12/2026) · SÓ para quem marcou a 2ª caixa do formulário.
   - Sem a chave que o banco devolve quando o cliente autoriza, este arquivo não faz NADA.
   - Sem apiLeads/chavePublica em rastreio-config.js (etapa 2 desligada), também não faz nada.
   - Vai só para o banco do consultor (função site-eventos). Nunca para Meta, Google nem dataLayer.
   - Manda só: a chave aleatória, o tipo (visita, planta, tour3d, simulacao) e um rótulo curto (aba ou empreendimento).
     Nunca valores digitados, nome, telefone, e-mail nem faixa de valor. */
(function(){
  'use strict';
  const CFG = window.RASTREIO_CONFIG || {};
  const API_LEADS = /^https:\/\/[a-z0-9.-]+\/functions\/v1\/leads$/.test(String(CFG.apiLeads || '')) ? String(CFG.apiLeads) : '';
  const CHAVE_PUB = /^sb_publishable_[A-Za-z0-9_-]{16,200}$/.test(String(CFG.chavePublica || '')) ? String(CFG.chavePublica) : '';
  const API = API_LEADS ? API_LEADS.replace(/\/leads$/, '/site-eventos') : '';
  const K = 'sfcAcomp', DIA = 'sfcAcompDia', EM = 'sfcAcompEm', VALIDADE_DIAS = 180;
  const ler = (k, s = localStorage) => { try{ return s.getItem(k); }catch{ return null; } };
  const gravar = (k, v, s = localStorage) => { try{ s.setItem(k, v); }catch{} };
  const apagar = () => { try{ [K, DIA, EM].forEach(k => localStorage.removeItem(k)); }catch{} };
  // a chave vale 180 dias a partir da autorização; depois disso some deste navegador
  const chave = () => { const c = ler(K), em = Number(ler(EM) || 0);
    if(!c) return '';
    if(!/^[A-Za-z0-9_-]{43}$/.test(c) || !em || Date.now() - em > VALIDADE_DIAS * 864e5){ apagar(); return ''; }
    return c; };
  // novo formulário SEM a 2ª caixa neste navegador (outra pessoa ou mudou de ideia): a chave antiga sai daqui
  window.acompanhamentoApagar = apagar;
  const rot = t => String(t || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);

  // o formulário chama isto quando o banco devolve a chave (só se a 2ª caixa foi marcada)
  window.acompanhamentoGuardar = c => { if(/^[A-Za-z0-9_-]{43}$/.test(String(c || ''))){ gravar(K, c); gravar(DIA, hojeTxt()); gravar(EM, String(Date.now())); } };
  const hojeTxt = () => new Date().toLocaleDateString('en-CA', {timeZone: 'America/Sao_Paulo'});

  function enviar(tipo, alvo){
    const c = chave();
    if(!API || !CHAVE_PUB || !c) return;
    // não repete o mesmo aviso na mesma aba em 10 minutos (o banco já conta só 1 ponto por dia)
    const marca = 'sfcAcompUlt:' + tipo + ':' + rot(alvo), agora = Date.now();
    if(agora - Number(ler(marca, sessionStorage) || 0) < 600000) return;
    gravar(marca, String(agora), sessionStorage);
    try{
      fetch(API, {method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true,
        headers: {'content-type': 'application/json', apikey: CHAVE_PUB},
        body: JSON.stringify({chave: c, tipo, alvo: rot(alvo) || undefined})}).catch(() => {});
    }catch{}
  }
  window.acompanhar = enviar;
  if(!API || !CHAVE_PUB) return;

  // voltou ao site: 1 aviso por dia (o dia em que autorizou não conta, no banco também não)
  if(chave() && ler(DIA) !== hojeTxt()){ gravar(DIA, hojeTxt()); enviar('visita', /vitrine\.html/.test(location.pathname) ? 'vitrine' : /private-desk/.test(location.pathname) ? 'private-desk' : 'inicio'); }

  const emp = rot(new URLSearchParams(location.search).get('e') || '');
  // planta e Tour 3D: vitrine (#pl, #tour3d) e planta interativa dos pavimentos (planta.js)
  document.addEventListener('click', e => {
    const t = e.target instanceof Element ? e.target : null; if(!t) return;
    if(t.closest('#tour3d, .pi-3d, .pi-tour')) return enviar('tour3d', emp);
    if(t.closest('#pl, .pi-pin, .pi-tab')) return enviar('planta', emp);
    if(t.closest('#conds .cd, #sim [data-a]')) return enviar('simulacao', 'vitrine' + (emp ? '-' + emp : ''));
  }, true);
  // simulação: mexeu num campo de um simulador (só o nome da aba vai; o valor digitado não sai daqui)
  const ABAS = {'p-sim': 'simulador', 'p-avista': 'a-vista', 'p-planta': 'na-planta', 'p-holding': 'holding', 'p-soja': 'agro', 'p-corr': 'correcao', 'tres-caminhos': 'tres-caminhos'};
  document.addEventListener('change', e => {
    const t = e.target instanceof Element ? e.target : null; if(!t || t.closest('form.an-form, .an-dlg, [data-sem-acomp]')) return;
    const s = t.closest(Object.keys(ABAS).map(id => '#' + id).join(','));
    if(s) return enviar('simulacao', ABAS[s.id]);
    if(/private-desk/.test(location.pathname) && !t.closest('form')) enviar('simulacao', 'private-desk');
  }, true);
})();
