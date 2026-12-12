/* Gavetas (03/12/2026, pedido do Santiago): na tela aparece só o empreendimento em destaque.
   Todo o resto fica atrás de um botão: clica abre, clica de novo fecha (um de cada vez).
   Nada é apagado: só escondido. Impressão/PDF mostra tudo. Links diretos (?aba=, #âncora) abrem a gaveta certa.
   Carregado por último (depois de app.js, v3.js, sfc-tema.js, tres-caminhos.js e clean.js). */
(function(){
  const ES=()=>document.documentElement.lang==='es'||new URLSearchParams(location.search).get('lang')==='es';
  const $q=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const cenas=()=>$$('.sfc-cenas > .sfc-cena');
  const GAVETAS=[
    {id:'procura', pt:['O que você procura?','escolha o seu objetivo e veja a conta pronta'], es:['¿Qué busca?','elija su objetivo y vea la cuenta lista'],
      els:()=>[$q('#porta')]},
    {id:'valorizacao', pt:['Quem comprou aqui em 2020','o metro quadrado contra a renda fixa e a inflação'], es:['Quien compró aquí en 2020','el metro cuadrado frente a la renta fija y la inflación'],
      els:()=>[$q('header.hero')]},
    {id:'tres', pt:['Três caminhos com o mesmo dinheiro','poupança, CDI ou imóvel: onde cada um está hoje'], es:['Tres caminos con el mismo dinero','ahorro, CDI o inmueble: dónde está cada uno hoy'],
      els:()=>[$q('#tres-caminhos')]},
    {id:'regiao', pt:['A região','Porto Belo, Itapema e Bombinhas · como é viver aqui · por que investir'], es:['La región','Porto Belo, Itapema y Bombinhas · cómo es vivir aquí · por qué invertir'],
      els:()=>[...cenas().filter(c=>c.id!=='tres-caminhos'),$q('#p-viver'),$q('#p-why')]},
    {id:'simular', pt:['Simulações','financiado, à vista, na planta, holding, correção e índices'], es:['Simulaciones','financiado, al contado, en pozo, holding, corrección e índices'],
      els:()=>[$q('#atalho'),$q('#nav4Wrap'),$q('nav.tabs'),...$$('.wrap > section[id^="p-"]').filter(e=>!['p-viver','p-why','p-soja'].includes(e.id))]},
    {id:'seguranca', pt:['Segurança jurídica','o que exigimos de cada empreendimento'], es:['Seguridad jurídica','lo que exigimos de cada emprendimiento'],
      els:()=>[$q('#seguranca')]},
    {id:'santiago', pt:['Quem vai te acompanhar','Santiago Fernandes Costa'], es:['Quién lo acompañará','Santiago Fernandes Costa'],
      els:()=>[$q('#acompanha')]},
  ];
  const estado={};   // id -> {btn, els}
  let pronto=false;

  let abrir=function(id,{rolar=true,unica=true}={}){
    const g=estado[id]; if(!g) return;
    if(unica) Object.keys(estado).forEach(k=>{ if(k!==id) fechar(k); });
    g.els.forEach(e=>e.classList.remove('gav-fechado'));
    g.btn.setAttribute('aria-expanded','true'); g.btn.classList.add('gav-aberta');
    // dentro da gaveta, blocos únicos (ex.: Segurança jurídica) já abrem junto
    if(id==='seguranca'&&window.cleanAbrir) window.cleanAbrir($q('#seguranca'));
    setTimeout(()=>dispatchEvent(new Event('resize')),40);   // gráficos que estavam escondidos se redesenham
    if(rolar) g.btn.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
  };
  function fechar(id){
    const g=estado[id]; if(!g) return;
    g.els.forEach(e=>e.classList.add('gav-fechado'));
    g.btn.setAttribute('aria-expanded','false'); g.btn.classList.remove('gav-aberta');
  }
  const gavetaDe=el=>Object.keys(estado).find(k=>estado[k].els.some(e=>e===el||e.contains(el)));

  function rotulos(){
    GAVETAS.forEach((G,i)=>{ const g=estado[G.id]; if(!g) return; const [t,s]=ES()?G.es:G.pt;
      g.btn.querySelector('.gav-t').textContent=t; g.btn.querySelector('.gav-s').textContent=s; });
    const ra=$q('.gav-rodape .gav-restrita'), sa=$q('.gav-rodape .gav-sfc');
    if(ra) ra.textContent=ES()?'🔒 Área restringida':'🔒 Área restrita';
    if(sa) sa.textContent=ES()?'SFC Assessor (herramienta)':'SFC Assessor (ferramenta)';
    const ag=estado.agro; if(ag){ ag.btn.querySelector('.gav-t').textContent=ES()?'Inversor del agro':'Investidor do agro';
      ag.btn.querySelector('.gav-s').textContent=ES()?'permuta en sacas de soja · cotizaciones':'permuta em sacas de soja · cotações'; }
  }
  const SIM=['sim','avista','planta','holding','corr','idx'];
  const NOMES={sim:['Financiado ou com renda','Financiado o con renta'],avista:['À vista','Al contado'],planta:['Na planta','En pozo'],
    holding:['PF x Holding','Persona física x Holding'],corr:['Correção de valor','Valor actualizado'],idx:['Índices do Brasil','Índices de Brasil'],
    corretor:['Área restrita','Área restringida']};
  const nome=t=>(NOMES[t]||NOMES.sim)[ES()?1:0];
  const restrita=()=>typeof MODO_CORRETOR!=='undefined'&&(MODO_CORRETOR||(typeof ORIGEM!=='undefined'&&ORIGEM));
  let ultimaSim='sim';
  function navSimulacoes(){
    const t=typeof tab!=='undefined'?tab:'sim'; if(SIM.includes(t)) ultimaSim=t;
    const abas=SIM.concat(restrita()?['corretor']:[]), cr=$q('#gavCrumb'), sub=$q('#subtabs'); if(!sub) return;
    if(cr) cr.innerHTML=`<span>05</span> ${ES()?'Simulaciones':'Simulações'} <b>›</b> <em>${nome(abas.includes(t)?t:ultimaSim)}</em>`;
    sub.hidden=false;
    sub.innerHTML=abas.map(a=>`<button type="button" data-aba="${a}" aria-pressed="${a===t}">${nome(a)}</button>`).join('');
  }

  function montar(){
    const wrap=$q('.wrap'), hero=$q('header.hero'), dest=$q('#destaqueVit'); if(!wrap||!hero||!dest) return;
    // 1. topo enxuto: marca + idioma (saem da foto de abertura, que vira gaveta)
    const topo=document.createElement('div'); topo.className='gav-topo no-print';
    const marca=document.createElement('span'); marca.className='gav-marca';
    const eb=hero.querySelector('.eyebrow'); marca.textContent=eb?eb.textContent:'SFC Assessor · Costa Esmeralda';
    topo.append(marca); const lang=hero.querySelector('.lang'); if(lang) topo.append(lang);
    wrap.insertBefore(topo,hero);
    // 2. o empreendimento em destaque logo abaixo
    topo.insertAdjacentElement('afterend',dest);
    // 3. as gavetas, em ordem, cada botão seguido do seu conteúdo
    let ancora=dest;
    const lista=document.createElement('div'); lista.className='gav-lista'; ancora.insertAdjacentElement('afterend',lista);
    GAVETAS.forEach((G,i)=>{
      const els=G.els().filter(Boolean); if(!els.length) return;
      const b=document.createElement('button'); b.type='button'; b.className='gav-btn no-print'; b.setAttribute('aria-expanded','false');
      const n=document.createElement('span'); n.className='gav-n'; n.textContent=String(i+1).padStart(2,'0');
      const tx=document.createElement('span'); tx.className='gav-tx';
      const t=document.createElement('span'); t.className='gav-t'; const s=document.createElement('span'); s.className='gav-s'; tx.append(t,s);
      const ic=document.createElement('span'); ic.className='gav-ic'; ic.setAttribute('aria-hidden','true');
      b.append(n,tx,ic);
      const cont=document.createElement('div'); cont.className='gav-item'; cont.dataset.gaveta=G.id; cont.append(b);
      lista.append(cont);
      // o conteúdo vai logo depois do botão (mesmo pai .wrap quando possível, para não quebrar o estilo)
      let depois=cont;
      els.forEach(e=>{
        if(e.parentElement&&e.parentElement.classList.contains('sfc-cenas')){
          // cenas da região: o contêiner das cenas vai junto, só com as cenas desta gaveta à vista
          let box=lista.querySelector(`.sfc-cenas[data-gaveta="${G.id}"]`);
          if(!box){ box=document.createElement('div'); box.className='sfc-cenas no-print gav-cenas'; box.dataset.gaveta=G.id; depois.insertAdjacentElement('afterend',box); depois=box; }
          box.append(e); return;
        }
        depois.insertAdjacentElement('afterend',e); depois=e;
      });
      // o que for movido para dentro da lista sai do fluxo da gaveta: guarda os elementos de verdade
      const reais=els.map(e=>e.parentElement&&e.parentElement.classList.contains('gav-cenas')?e.parentElement:e);
      estado[G.id]={btn:b,els:[...new Set(reais)]};
      fechar(G.id);
      b.addEventListener('click',()=>b.getAttribute('aria-expanded')==='true'?fechar(G.id):abrir(G.id));
    });
    // 3b. Agro (12/12/2026): seção à parte, fora do caminho 01–07, sem número e sem selo de aviso
    const soja=$q('#p-soja');
    if(soja){
      const sep=document.createElement('div'); sep.className='gav-aparte no-print'; sep.textContent=ES()?'Sección aparte':'Seção à parte';
      const b=document.createElement('button'); b.type='button'; b.className='gav-btn gav-btn-aparte no-print'; b.setAttribute('aria-expanded','false');
      b.innerHTML='<span class="gav-n">·</span><span class="gav-tx"><span class="gav-t"></span><span class="gav-s"></span></span><span class="gav-ic" aria-hidden="true"></span>';
      const cont=document.createElement('div'); cont.className='gav-item gav-item-aparte'; cont.dataset.gaveta='agro'; cont.append(b);
      lista.insertAdjacentElement('afterend',sep); sep.insertAdjacentElement('afterend',cont); cont.insertAdjacentElement('afterend',soja);
      estado.agro={btn:b,els:[soja]}; fechar('agro');
      b.addEventListener('click',()=>b.getAttribute('aria-expanded')==='true'?fechar('agro'):abrir('agro'));
    }
    // o contêiner original das cenas ficou vazio
    $$('.sfc-cenas:not(.gav-cenas)').forEach(c=>{ if(!c.children.length) c.remove(); });
    // 4. rodapé: um único acesso restrito (12/12/2026). A porta da área leva às tabelas e propostas.
    const area=$q('a.sfc-area');
    const rod=document.createElement('div'); rod.className='gav-rodape no-print';
    const ra=document.createElement('a'); ra.className='sfc-area gav-restrita'; ra.href='area/';
    rod.append(ra); ($q('#p-soja')||lista).insertAdjacentElement('afterend',rod); if(area) area.remove();
    // 5. 05 Simulações: um só seletor, com o caminho "05 Simulações › …"; os menus antigos (Viver aqui / A Região / Simular / Patrimônio / Agro / Restrita) saem
    const n4=$q('#nav4'); if(n4) n4.hidden=true;
    const sub=$q('#subtabs'); if(sub){ const cr=document.createElement('div'); cr.className='gav-crumb'; cr.id='gavCrumb'; cr.setAttribute('aria-live','polite'); sub.insertAdjacentElement('beforebegin',cr); }
    window.navSimulacoes=navSimulacoes; navSimulacoes();
    rotulos();
  }

  function iniciar(){
    montar();
    // qualquer troca de aba depois de carregar (cartões "O que você procura?", menu, links) abre as Simulações
    const orig=window.show;
    // 12/12/2026: Viver aqui e Por que investir ficam sempre à vista dentro de 04; Agro tem gaveta própria; o resto é 05
    const FIXAS=['viver','why'];
    const fixasVisiveis=()=>FIXAS.forEach(k=>{ const e=$q('#p-'+k); if(e) e.hidden=false; });
    // sem cache: o contato (?cor=, login do corretor) e o Banco Central ao vivo podem mudar depois do carregamento
    const prepararFixas=()=>{ if(typeof renders==='undefined') return; fixasVisiveis(); FIXAS.forEach(k=>{ try{ renders[k]&&renders[k](); }catch(e){} }); try{ window.renderProva&&window.renderProva(); }catch(e){} };
    if(typeof orig==='function') window.show=function(t){
      if(FIXAS.includes(t)){ prepararFixas(); if(pronto){ abrir('regiao',{rolar:false}); const e=$q('#p-'+t);
          // só rola até o topo da seção se ninguém mais vai rolar (atendimento ou link com #âncora dentro dela)
          const h=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));
          if(e&&!document.body.classList.contains('atendimento')&&!(h&&e.contains(h))) setTimeout(()=>e.scrollIntoView({block:'start'}),60); } return; }
      const r=orig.apply(this,arguments); fixasVisiveis();
      if(pronto) abrir(t==='soja'?'agro':'simular',{rolar:false});
      return r; };
    // a aba aberta no carregamento era "Por que investir": as simulações começam no Financiado
    const abaAgora=typeof tab!=='undefined'?tab:'';
    if(FIXAS.includes(abaAgora)) orig('sim');
    prepararFixas(); fixasVisiveis();
    // abrir 05 ou Agro pelo botão mostra o conteúdo certo
    const abrirOrig=abrir;
    abrir=function(id,op){ if(id==='simular'&&typeof tab!=='undefined'&&!SIM.includes(tab)&&tab!=='corretor') orig(ultimaSim);
      if(id==='agro'&&typeof tab!=='undefined'&&tab!=='soja') orig('soja');
      if(id==='regiao') prepararFixas();
      return abrirOrig(id,op); };
    window.gavetaAbrir=abrir;
    // link direto: ?aba=… ou #âncora abre a gaveta certa
    const q=new URLSearchParams(location.search), qa=q.get('aba');
    if(qa==='soja') abrir('agro',{rolar:false});
    else if(FIXAS.includes(qa)) abrir('regiao',{rolar:false});
    else if(qa||q.get('modo')==='corretor') abrir('simular',{rolar:false});
    porHash();
    const cleanOrig=window.cleanAbrir;
    window.cleanAbrir=el=>{ const id=el&&gavetaDe(el); if(id&&estado[id].btn.getAttribute('aria-expanded')!=='true') abrir(id,{rolar:false}); if(cleanOrig) cleanOrig(el); };
    addEventListener('hashchange',()=>setTimeout(porHash,60));
    // impressão / PDF: as gavetas perdem o "fechado" e as regras de impressão do próprio site decidem o que sai
    // (forçar "mostrar tudo" passava por cima do .no-print e enchia o PDF com o topo, as cenas e o contato)
    let guardadas=[];
    addEventListener('beforeprint',()=>{ guardadas=$$('.gav-fechado'); guardadas.forEach(e=>e.classList.toggle('gav-fechado',false)); });
    addEventListener('afterprint',()=>{ guardadas.forEach(e=>e.classList.toggle('gav-fechado',true)); guardadas=[]; });
    new MutationObserver(rotulos).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    setTimeout(()=>{ pronto=true; },300);
  }
  function porHash(){
    const id=decodeURIComponent(location.hash.slice(1)); if(!id) return;
    const el=document.getElementById(id); const g=el&&gavetaDe(el);
    if(g){ abrir(g,{rolar:false}); setTimeout(()=>el.scrollIntoView({block:'start'}),80); }
  }
  window.gavetaAbrir=(...a)=>abrir(...a);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(iniciar,20)); else setTimeout(iniciar,20);
})();
