/* Ideias 5 e 6 das fotos da Masterclass (adaptadas, sem copiar), 04/12/2026:
   5 "Dois motores": a cidade (procura e oferta) e o juro. Bloco educativo, sem citar empreendimento.
   6 Linha do tempo da cidade: obras e projetos com data e fonte, por cidade (dados/referencias.json → linhaTempo).
   Os números vêm dos dados do site (IBGE, Sinduscon, Banco Central, Focus). Previsão de terceiros aparece como previsão. */
(function(){
  if(typeof D === 'undefined' || typeof REFS === 'undefined') return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nf = (v, d=1) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits:d, maximumFractionDigits:d});
  const F = D.focus || null;
  const anosF = F ? Object.keys(F.selic).filter(a => /^\d{4}$/.test(a) && isFinite(F.selic[a])).sort() : [];
  const MESES = L(['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'], ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']);
  const dataBR = iso => /^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? iso.split('-').reverse().join('/') : '';

  /* ---------------- 5. Dois motores ---------------- */
  function motoresHTML(){
    const cr = k => typeof POP !== 'undefined' && POP[k] ? POP[k][1][1] / POP[k][1][0] - 1 : null;
    const pb = cr('portobelo'), it = cr('itapema'), br = cr('br');
    const selic = D.bcb && D.bcb.selicMeta, aF = anosF[anosF.length - 1], sF = aF ? F.selic[aF] : null;
    const fin = REFS.jurosImob;
    const cub12 = typeof CUB !== 'undefined' ? CUB.v12m : null;
    const li = (t, f) => `<li><span>${t}</span>${f ? `<small>${f}</small>` : ''}</li>`;
    const gear = `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="24" cy="24" r="7"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2"/><circle cx="24" cy="24" r="14"/></g></svg>`;
    return `<div class="dm">
      <div class="dm-m">
        <div class="dm-h">${gear}<div><span class="dm-n">${L('Motor 1','Motor 1')}</span><h3>${L('A cidade','La ciudad')}</h3></div></div>
        <p class="dm-p">${L('Mais gente querendo morar e investir, num lugar onde não cabe muito mais.','Más gente que quiere vivir e invertir, en un lugar donde no cabe mucho más.')}</p>
        <ul class="dm-l">
          ${pb != null ? li(L(`<b>Procura:</b> Porto Belo cresceu ${nf(pb*100,0)}% em moradores e Itapema ${nf(it*100,0)}%, contra ${nf(br*100,0)}% do Brasil`,`<b>Demanda:</b> Porto Belo creció ${nf(pb*100,0)}% en habitantes e Itapema ${nf(it*100,0)}%, frente a ${nf(br*100,0)}% de Brasil`), L('IBGE, Censos 2010 e 2022','IBGE, Censos 2010 y 2022')) : ''}
          ${li(L('<b>Oferta:</b> a orla é finita: a primeira linha de frente para o mar não se fabrica','<b>Oferta:</b> la costa es finita: la primera línea frente al mar no se fabrica'), L('limite físico','límite físico'))}
          ${cub12 != null ? li(L(`<b>Custo de repor:</b> construir ficou ${nf(cub12)}% mais caro em 12 meses`,`<b>Costo de reponer:</b> construir quedó ${nf(cub12)}% más caro en 12 meses`), L('CUB/SC, Sinduscon','CUB/SC, Sinduscon')) : ''}
        </ul>
      </div>
      <div class="dm-c" aria-hidden="true"><span>${L('Preço','Precio')}</span><i></i><small>${L('procura maior que a oferta','demanda mayor que la oferta')}</small></div>
      <div class="dm-m">
        <div class="dm-h">${gear}<div><span class="dm-n">${L('Motor 2','Motor 2')}</span><h3>${L('O juro','El interés')}</h3></div></div>
        <p class="dm-p">${L('Quando o juro cai, o financiamento fica mais barato e a renda fixa rende menos: os dois empurram dinheiro para o imóvel.','Cuando baja el interés, el financiamiento se abarata y la renta fija rinde menos: los dos empujan dinero hacia el inmueble.')}</p>
        <ul class="dm-l">
          ${selic != null ? li(L(`<b>Hoje:</b> Selic ${nf(selic,2)}% ao ano`,`<b>Hoy:</b> Selic ${nf(selic,2)}% anual`), L('Banco Central','Banco Central')) : ''}
          ${sF != null ? li(L(`<b>Expectativa:</b> ${nf(sF,2)}% no fim de ${aF}`,`<b>Expectativa:</b> ${nf(sF,2)}% a fines de ${aF}`), L(`Boletim Focus de ${dataBR(F.data)} · expectativa, não garantia`,`Boletín Focus del ${dataBR(F.data)} · expectativa, no garantía`)) : ''}
          ${fin && fin.v ? li(L(`<b>Financiamento:</b> ${nf(fin.v)}% ao ano em média (${esc(fin.data)})`,`<b>Financiamiento:</b> ${nf(fin.v)}% anual en promedio (${esc(fin.data)})`), L('Banco Central, taxa média do crédito imobiliário','Banco Central, tasa media del crédito inmobiliario')) : ''}
        </ul>
      </div>
    </div>
    <p class="dm-nota">${L('Os dois motores explicam o mecanismo, não garantem o resultado: se a cidade desacelerar ou o juro não cair, o efeito é menor. Por isso as simulações deste site mostram sempre três cenários.','Los dos motores explican el mecanismo, no garantizan el resultado: si la ciudad desacelera o el interés no baja, el efecto es menor. Por eso las simulaciones de este sitio muestran siempre tres escenarios.')}</p>`;
  }

  /* ---------------- 6. Linha do tempo ---------------- */
  const LT = REFS.linhaTempo || null;
  const ST = {
    feito: L('Já aconteceu','Ya ocurrió'), obra: L('Em andamento','En curso'),
    previsto: L('Previsto','Previsto'), depende: L('Depende de aprovação','Depende de aprobación')
  };
  const quando = q => q === 'hoje' ? L('hoje','hoy') : /^\d{4}-\d{2}$/.test(q) ? `${MESES[+q.slice(5) - 1]}/${q.slice(0,4)}` : esc(q);
  function linhaHTML(cid){
    if(!LT || !LT.cidades[cid]) return '';
    const c = LT.cidades[cid];
    return `<ol class="lt">${c.itens.map(i => `<li class="lt-i lt-${esc(i.status)}">
        <span class="lt-q">${quando(i.quando)}</span><span class="lt-p" aria-hidden="true"></span>
        <div class="lt-b"><span class="lt-s">${ST[i.status] || ''}</span><h4>${esc(L(i.pt, i.es))}</h4><p>${esc(L(i.det_pt, i.det_es))}</p><span class="lt-f">${esc(i.fonte)}</span></div>
      </li>`).join('')}</ol>`;
  }
  function linhaBloco(idBase){
    if(!LT) return '';
    const ids = Object.keys(LT.cidades);
    return `<div class="lt-tabs" role="tablist">${ids.map((k, n) => `<button type="button" role="tab" class="lt-tab" data-lt="${k}" aria-selected="${n === 0}">${esc(LT.cidades[k].nome)}</button>`).join('')}</div>
      <div class="lt-palco" data-lt-palco="${idBase}">${linhaHTML(ids[0])}</div>
      <p class="dm-nota">${L(`Conferido em ${dataBR(LT.atualizado)} nas fontes indicadas. "Previsto" e "Depende de aprovação" são previsões de prefeituras e empresas, não garantia.`,`Verificado el ${dataBR(LT.atualizado)} en las fuentes indicadas. "Previsto" y "Depende de aprobación" son previsiones de municipios y empresas, no garantía.`)}</p>`;
  }
  function ligarAbas(raiz){
    raiz.querySelectorAll('.lt-tab').forEach(b => b.onclick = () => {
      raiz.querySelectorAll('.lt-tab').forEach(x => x.setAttribute('aria-selected', x === b));
      raiz.querySelector('.lt-palco').innerHTML = linhaHTML(b.dataset.lt);
    });
  }

  window.__cidadeTempo = { motoresHTML, linhaBloco, ligarAbas };

  function iniciar(){
    const ancora = document.getElementById('porto-belo');
    if(!ancora || document.getElementById('dois-motores')) return;
    const m = document.createElement('section');
    m.className = 'panel reveal on'; m.id = 'dois-motores';
    m.innerHTML = `<span class="badge">${L('Como o preço se move','Cómo se mueve el precio')}</span>
      <div class="ph"><h2>${L('Dois motores: a cidade e o juro','Dos motores: la ciudad y el interés')}</h2></div>${motoresHTML()}`;
    ancora.after(m);
    if(LT){
      const t = document.createElement('section');
      t.className = 'panel reveal on'; t.id = 'linha-tempo';
      t.innerHTML = `<span class="badge">${L('O que já foi feito e o que vem','Lo que ya se hizo y lo que viene')}</span>
        <div class="ph"><h2>${L('Linha do tempo da cidade','Línea de tiempo de la ciudad')}</h2></div>${linhaBloco('site')}`;
      m.after(t); ligarAbas(t);
    }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
