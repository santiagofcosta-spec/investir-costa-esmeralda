/* Tema SFC: cenas no estilo jornalismo de dados (mapa IBGE que "salta" + linha que se desenha).
   Carregado por último no site público do SFC. Só lê os dados do site (window.DADOS / window.REFS_DADOS),
   não muda nenhum cálculo. Números sempre com a fonte embaixo. */
(function(){
  const D=window.DADOS||{}, R=window.REFS_DADOS||{}, M=window.SFC_MAPA;
  const ES=/[?&]lang=es/.test(location.search), T=(pt,es)=>ES?es:pt;
  const fmt=n=>Math.round(n).toLocaleString('pt-BR');
  const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mesAno=s=>{const t=String(s||''); if(!/^\d{4}-\d{2}$/.test(t)) return ''; const [y,m]=t.split('-'); return MES[+m-1]?MES[+m-1]+'/'+y:'';};
  const CRED={hero:'Andreia Reis, CC BY 2.0',noite:'Javier Eduardo Utgés, CC BY-SA 2.0',orla:'MTur Destinos, domínio público'};

  /* ---------- crédito da foto do herói ---------- */
  const hero=document.querySelector('header.hero');
  if(hero) hero.insertAdjacentHTML('beforeend',`<span class="sfc-credito">${T('Foto','Foto')}: Porto Belo · ${CRED.hero} (Wikimedia Commons)</span>`);

  /* ---------- cena 1: o mapa ---------- */
  function cenaMapa(){
    if(!M) return '';
    const dest=M.municipios.filter(m=>m.destaque), viz=M.municipios.filter(m=>!m.destaque);
    // recorte: as 3 cidades + margem (vizinhas aparecem só como contexto)
    const nums=dest.flatMap(m=>m.d.match(/-?\d+(\.\d+)?/g).map(Number));
    const xs=nums.filter((_,i)=>i%2===0), ys=nums.filter((_,i)=>i%2===1);
    let x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
    const mx=(x1-x0)*.5, my=(y1-y0)*.22; x0-=mx; x1+=mx*.55; y0-=my; y1+=my*1.1;
    const s=(x1-x0)/(innerWidth<700?430:640), EXT=Math.round(10*(x1-x0)/640);
    const caixa=m=>{const n=m.d.match(/-?\d+(\.\d+)?/g).map(Number),X=n.filter((_,i)=>i%2===0),Y=n.filter((_,i)=>i%2===1);return {x0:Math.min(...X),x1:Math.max(...X),y0:Math.min(...Y),y1:Math.max(...Y)};};
    const pb=R.m2PortoBelo, fz=(D.fipezap||{}).ultimo||{};
    const per=(pb&&pb.periodo)||{ptCurto:'1º sem/2026',esCurto:'1er sem/2026'};
    const ETQ={
      'Porto Belo':pb?{v:`R$ ${fmt(pb.v)}/m²`,s:T(`DWV · ${per.ptCurto}`,`DWV · ${per.esCurto}`)}:null,
      'Itapema':fz.itapema?{v:`R$ ${fmt(fz.itapema[0])}/m²`,s:`FipeZap · ${mesAno(fz.mes)}`}:null,
      'Bombinhas':{v:T('a península','la península'),s:T('praias de águas claras','playas de aguas claras')}};
    const blocos=dest.map(m=>`<g class="bloco">${Array.from({length:EXT},(_,k)=>`<path class="lado" d="${m.d}" transform="translate(0 ${EXT-k})"/>`).join('')}
        <path class="topo" d="${m.d}" fill="url(#sfcFoto)"/></g>`).join('');
    const etqs=dest.map((m,i)=>{const e=ETQ[m.nome]; const w=230,h=e?84:44;
      // etiqueta ao lado do centro da cidade (Itapema à esquerda, as outras à direita, como no mapa real)
      const c=caixa(m), W2=w*s, H2=h*s, g=12*s;
      // lado fixo de cada etiqueta (não se cruzam): Itapema à esquerda, Porto Belo embaixo, Bombinhas em cima
      let tx=m.nome==='Itapema'?c.x0-W2-g:m.cx-W2/2, ty=m.nome==='Itapema'?m.cy-H2/2:m.nome==='Porto Belo'?c.y1+g:c.y0-H2-g;
      tx=Math.max(x0+4*s,Math.min(tx,x1-W2-4*s)); ty=Math.max(y0+4*s,Math.min(ty,y1-H2-4*s));
      // fio dourado da etiqueta até o centro da cidade
      const ax=m.nome==='Itapema'?tx+W2:tx+W2/2, ay=m.nome==='Itapema'?ty+H2/2:m.nome==='Porto Belo'?ty:ty+H2;
      const fio=`<g class="sfc-etq" style="--i:${i}"><line x1="${ax}" y1="${ay}" x2="${m.cx}" y2="${m.cy}" stroke="#EFE0BE" stroke-width="${1.6*s}"/><circle cx="${m.cx}" cy="${m.cy}" r="${5*s}" fill="#EFE0BE"/></g>`;
      // a posição fica num <g> de fora: o CSS da animação (transform) mexe só no <g> de dentro
      return fio+`<g transform="translate(${tx} ${ty}) scale(${s})"><g class="sfc-etq" style="--i:${i}">
        <rect width="${w}" height="${h}" rx="10"/><text class="n" x="14" y="28">${m.nome.toUpperCase()}</text>
        ${e?`<text class="v" x="14" y="58">${e.v}</text><text class="s" x="14" y="76">${e.s}</text>`:''}</g></g>`;}).join('');
    const rotViz=viz.filter(m=>m.cx>x0&&m.cx<x1&&m.cy>y0&&m.cy<y1).map(m=>`<text class="rot-viz" x="${m.cx}" y="${m.cy}" text-anchor="middle" transform="scale(1)" style="font-size:${15*s}px">${m.nome}</text>`).join('');
    const vendas=R.vendasPortoBelo;
    return `<section class="sfc-cena" style="--foto:url('img/noite.jpg')">
      <div>
        <div class="sfc-k" data-p="1">${T('A região','La región')}</div>
        <h2 data-p="1">${T('Três cidades, <i>uma costa</i>.','Tres ciudades, <i>una costa</i>.')}</h2>
        <p data-p="2">${T('Porto Belo, Itapema e Bombinhas dividem o mesmo trecho do litoral catarinense, entre Balneário Camboriú e Florianópolis.','Porto Belo, Itapema y Bombinhas comparten el mismo tramo del litoral de Santa Catarina, entre Balneário Camboriú y Florianópolis.')}</p>
        ${vendas?(()=>{ const bi=(vendas.valor||2.5e9)/1e9, pv=vendas.periodo||{pt:'1º semestre de 2026',es:'1er semestre de 2026'};
          return `<div data-p="3"><div class="sfc-num" data-conta="${bi}" data-fmt="bi">R$ ${bi.toLocaleString('pt-BR',{maximumFractionDigits:1})}<small>${T(bi>=2?'bilhões':'bilhão','mil millones')}</small></div>
          <div class="sfc-sub">${T('em imóveis novos vendidos em Porto Belo no '+pv.pt,'en inmuebles nuevos vendidos en Porto Belo en el '+pv.es)}</div></div>`; })():''}
        <p class="sfc-fonte" data-p="4">${T('Fontes','Fuentes')}: ${T('mapa IBGE, Malha Municipal','mapa IBGE, Malla Municipal')} · m² e vendas de Porto Belo: DWV (Portas e NSC Total) · Itapema: FipeZap · ${T('Foto de fundo','Foto de fondo')}: Meia Praia à noite, ${CRED.noite}.</p>
      </div>
      <div class="sfc-mapa"><svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="${T('Mapa de Porto Belo, Itapema e Bombinhas','Mapa de Porto Belo, Itapema y Bombinhas')}">
        <defs><pattern id="sfcFoto" patternUnits="userSpaceOnUse" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}">
          <image href="img/orla.jpg" x="0" y="0" width="${x1-x0}" height="${y1-y0}" preserveAspectRatio="xMidYMid slice" opacity=".9"/>
          <rect width="${x1-x0}" height="${y1-y0}" fill="rgba(31,90,78,.35)"/></pattern></defs>
        ${viz.map(m=>`<path class="viz" d="${m.d}"/>`).join('')}${rotViz}${blocos}${etqs}</svg></div>
    </section>`;
  }

  /* ---------- cena 2: a linha do m² de Porto Belo ---------- */
  function cenaLinha(){
    const S=((R.serieDWVPortoBelo||{}).pontos||[]).filter(p=>isFinite(p.t)&&isFinite(p.v)).map(p=>({...p,rot:esc(p.rot)})); if(S.length<3) return '';
    const W=640,H=330,pl=54,pr=120,pt=50,pb=34;
    const t0=S[0].t,t1=S[S.length-1].t, vmin=Math.floor(S[0].v/2000)*2000, vmax=Math.ceil(S[S.length-1].v/2000)*2000+1000;
    const X=t=>pl+(t-t0)/(t1-t0)*(W-pl-pr), Y=v=>pt+(1-(v-vmin)/(vmax-vmin))*(H-pt-pb);
    const pts=S.map(p=>[X(p.t),Y(p.v)]);
    const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
    let len=0; for(let i=1;i<pts.length;i++) len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    const grade=[];for(let v=vmin;v<=vmax;v+=2000) grade.push(`<line x1="${pl}" x2="${W-pr+10}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-8}" y="${Y(v)+4}" text-anchor="end">${(v/1000).toLocaleString('pt-BR')} mil</text>`);
    const anos=[2020,2021,2022,2023,2024,2025,2026].filter(a=>a>=Math.floor(t0)&&a<=t1+.5).map(a=>`<text x="${X(Math.min(Math.max(a+.5,t0),t1))}" y="${H-8}" text-anchor="middle">${a}</text>`).join('');
    const a=S[0], z=S[S.length-1], [zx,zy]=pts[pts.length-1], ganho=(z.v/a.v-1)*100;
    const fontes=esc([...new Set(S.map(p=>p.f))].join(', '));
    const u=(D.fipezap||{}).ultimo||{}, viz=u.itapema&&u.bc&&u.itapema[0]>z.v&&u.bc[0]>z.v?{it:u.itapema[0],bc:u.bc[0]}:null;
    return `<section class="sfc-cena" style="--foto:url('img/orla.jpg')">
      <div>
        <div class="sfc-k" data-p="1">${T('Porto Belo · m² dos imóveis novos','Porto Belo · m² de inmuebles nuevos')}</div>
        <h2 data-p="1">${T('O metro quadrado <i>quase dobrou</i>.','El metro cuadrado <i>casi se duplicó</i>.')}</h2>
        <div data-p="2"><div class="sfc-num" data-conta="${ganho.toFixed(0)}" data-fmt="pct">+${ganho.toFixed(0)}%</div>
          <div class="sfc-sub">${T(`de R$ ${fmt(a.v)} em ${a.rot} para R$ ${fmt(z.v)} no ${z.rot}`,`de R$ ${fmt(a.v)} en ${a.rot} a R$ ${fmt(z.v)} en el ${z.rot}`)}</div></div>
        ${viz?`<p data-p="3">${T(`E ainda abaixo dos vizinhos: em Itapema o m² está em R$ ${fmt(viz.it)} e em Balneário Camboriú, R$ ${fmt(viz.bc)}.`,`Y todavía por debajo de los vecinos: en Itapema el m² está en R$ ${fmt(viz.it)} y en Balneário Camboriú, R$ ${fmt(viz.bc)}.`)}</p>`:''}
        <p class="sfc-fonte" data-p="4">${T('Fontes','Fuentes')}: DWV (${fontes}); ${T('série reunida pela consultoria a partir de publicações diferentes','serie reunida por la consultoría a partir de publicaciones distintas')}. FipeZap (Itapema e BC, ${mesAno(((D.fipezap||{}).ultimo||{}).mes)}). ${T('Foto de fundo','Foto de fondo')}: Meia Praia, ${CRED.orla}.</p>
      </div>
      <div class="sfc-linha"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Gráfico do m² de Porto Belo','Gráfico del m² de Porto Belo')}">
        <defs><linearGradient id="sfcArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8A96E" stop-opacity=".35"/><stop offset="1" stop-color="#C8A96E" stop-opacity="0"/></linearGradient></defs>
        <g class="grade">${grade.join('')}</g><g class="eixo">${anos}</g>
        <path class="area" d="${d}L${zx},${H-pb}L${pts[0][0]},${H-pb}Z"/>
        <path class="traco" d="${d}" style="--len:${len.toFixed(0)}"/>
        ${pts.map((p,i)=>`<circle class="ponto" cx="${p[0]}" cy="${p[1]}" r="3.5" style="--i:${i}"/>`).join('')}
        <text class="val-ini" x="${pts[0][0]+6}" y="${pts[0][1]-14}">R$ ${fmt(a.v)} · ${a.rot}</text>
        <g class="fim"><circle class="pulso" cx="${zx}" cy="${zy}" r="7"/><circle class="c" cx="${zx}" cy="${zy}" r="6"/>
          <text class="val-fim" x="${zx}" y="${zy-34}" text-anchor="middle">R$ ${fmt(z.v)}</text>
          <rect x="${zx-62}" y="${zy-26}" width="124" height="18" rx="9"/><text x="${zx}" y="${zy-13}" text-anchor="middle">${T('MAIOR DA SÉRIE','MÁXIMO DE LA SERIE')}</text></g>
      </svg></div>
    </section>`;
  }

  /* ---------- monta e liga o movimento ---------- */
  const html=cenaMapa()+cenaLinha();
  if(!html||!hero) return;
  hero.insertAdjacentHTML('afterend',`<div class="sfc-cenas no-print">${html}</div>`);
  const contar=el=>{const alvo=+el.dataset.conta, f=el.dataset.fmt, small=el.querySelector('small'), sm=small?small.outerHTML:'', t0=performance.now(), dur=1600;
    const passo=now=>{const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3), v=alvo*e;
      el.innerHTML=(f==='bi'?'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1}):'+'+Math.round(v)+'%')+sm;
      if(k<1) requestAnimationFrame(passo);};
    requestAnimationFrame(passo);};
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return;
    e.target.classList.add('on'); io.unobserve(e.target);
    // 12/12/2026: o número aparece já no valor final (a contagem mostrava valores intermediários, ex.: +46% a caminho de +82%)
  }),{threshold:.3}):null;
  document.querySelectorAll('.sfc-cena').forEach(c=>io?io.observe(c):c.classList.add('on'));
})();

/* ===================== Site inteiro (30/11) =====================
   1) gráficos: movimento ponto a ponto / barra a barra quando entram na tela (e foto escurecida ao fundo)
   2) números dos quadros (KPIs) contam até o valor ao aparecer
   3) aba Viver aqui: fotos da região nos momentos do dia (com crédito) */
(function(){
  const ES=/[?&]lang=es/.test(location.search), T=(pt,es)=>ES?es:pt;
  const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const naTela=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight*.85&&r.bottom>innerHeight*.15;};

  /* ---------- 1) gráficos ---------- */
  if(typeof Chart!=='undefined'){
    Chart.defaults.font.family='"Instrument Sans", system-ui, sans-serif';
    if(!calmo){
      Chart.defaults.animation.duration=1300;
      Chart.defaults.animation.easing='easeOutQuart';
      // ponto a ponto / barra a barra (só na entrada; ao digitar no simulador a troca é imediata)
      Chart.defaults.animation.delay=ctx=>ctx.type==='data'&&ctx.mode==='default'?ctx.dataIndex*70+ctx.datasetIndex*120:0;
    }
    const tocou=new WeakSet();
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return;
      const ch=Chart.getChart(e.target); if(!ch||tocou.has(ch)) return;
      tocou.add(ch); if(calmo) return;
      // linha: desenha da esquerda para a direita, ponto a ponto (como no vídeo); barras: sobem uma a uma
      if(ch.config.type==='line'){
        const n=Math.max(1,...ch.data.datasets.map(d=>(d.data||[]).length)), per=1700/n, ja=new Set();
        const base=ctx=>{ const a=ctx.chart.chartArea; if(ctx.index===0) return a?a.bottom:0;
          const el=ctx.chart.getDatasetMeta(ctx.datasetIndex).data[ctx.index-1]; return el?el.getProps(['y'],true).y:(a?a.bottom:0); };
        const espera=k=>ctx=>{ if(ctx.type!=='data') return 0; const id=k+ctx.datasetIndex+'-'+ctx.index; if(ja.has(id)) return 0; ja.add(id); return ctx.index*per; };
        ch.options.animations={x:{type:'number',easing:'linear',duration:per,from:NaN,delay:espera('x')},
                               y:{type:'number',easing:'linear',duration:per,from:base,delay:espera('y')}};
      }
      ch.reset(); ch.update(); }),{threshold:.35});
    const FOTOS=['orla','noite','v-sol','aerea-bombas','hero','v-tarde'];
    // crédito de cada foto (mesmos dados de img/creditos.json): obrigatório pela licença, aparece no canto do quadro
    const MT='Renato Soares/MTur, '+T('domínio público','dominio público');
    const CREDITO={orla:MT,'aerea-bombas':MT,'v-tarde':MT,noite:'Javier Eduardo Utgés, CC BY-SA 2.0','v-sol':'Milene1996, CC BY-SA 4.0',hero:'Andreia Reis, CC BY 2.0'};
    let nFoto=0;
    const preparar=ch=>{ const c=ch.canvas; if(!c||c.id==='waves') return;
      if(naTela(c)) tocou.add(ch);   // criado já visível: a animação de criação já é a entrada
      io.observe(c);
      const p=c.closest('.panel,.proj-agro'); if(p&&!p.classList.contains('sfc-foto')){ const f=FOTOS[nFoto++%FOTOS.length]; p.classList.add('sfc-foto'); p.style.setProperty('--foto',`url('img/${f}.jpg')`);
        const cr=document.createElement('span'); cr.className='sfc-cred-painel'; cr.textContent=T('Foto de fundo: ','Foto de fondo: ')+CREDITO[f]; p.appendChild(cr); } };
    Chart.register({id:'sfcEntrada',afterInit:preparar});
    Object.values(Chart.instances||{}).forEach(preparar);
  }

  /* ---------- 2) números que contam ---------- */
  const contados=new WeakSet();
  const NUM=/-?\d{1,3}(?:\.\d{3})*(?:,\d+)?|-?\d+(?:,\d+)?/;
  const contar=el=>{
    return;   // 12/12/2026: sem contagem nos cartões de número (dólar e índices apareciam com valores intermediários)
    if(contados.has(el)) return; contados.add(el);
    if(calmo||el.children.length||el.closest('#kpisWhy')) return;
    const txt=el.textContent, m=txt.match(NUM); if(!m) return;
    const bruto=m[0], dec=(bruto.split(',')[1]||'').length, alvo=parseFloat(bruto.replace(/\./g,'').replace(',','.'));
    if(!isFinite(alvo)||Math.abs(alvo)<2) return;   // números pequenos não precisam contar
    const antes=txt.slice(0,m.index), depois=txt.slice(m.index+bruto.length), t0=performance.now(), dur=1100;
    let ultimo=txt;
    const passo=now=>{
      if(el.textContent!==ultimo) return;   // o site atualizou o número no meio: para e deixa o valor dele
      const k=Math.min(1,(now-t0)/dur), v=alvo*(1-Math.pow(1-k,3));
      ultimo=k<1?antes+v.toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec})+depois:txt;
      el.textContent=ultimo; if(k<1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  const ioN=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ ioN.unobserve(e.target); contar(e.target); } }),{threshold:.6});
  const vigiar=raiz=>raiz.querySelectorAll&&raiz.querySelectorAll('.kpi .v').forEach(v=>{ if(!contados.has(v)) ioN.observe(v); });
  vigiar(document);
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&vigiar(n.matches&&n.matches('.kpi .v')?n.parentNode:n)))).observe(document.body,{childList:true,subtree:true});

  /* ---------- 3) Viver aqui ---------- */
  const MTUR='Renato Soares/MTur, '+T('domínio público','dominio público');
  const VIVER={
    cafe:{f:'aerea-bombas',l:T('Praia de Bombas, Bombinhas','Playa de Bombas, Bombinhas'),c:MTUR},
    praia:{f:'v-praia',l:T('Praia de Bombinhas','Playa de Bombinhas'),c:MTUR},
    ilha:{f:'v-ilha',l:T('Enseada de Bombinhas','Ensenada de Bombinhas'),c:MTUR},
    almoco:{f:'v-almoco',l:T('Praia de Bombinhas, vista do alto','Playa de Bombinhas, vista desde arriba'),c:MTUR},
    tarde:{f:'v-tarde',l:T('Praia do Mariscal, Bombinhas','Playa del Mariscal, Bombinhas'),c:MTUR},
    sol:{f:'v-cafe',l:T('Fim de tarde em Porto Belo','Atardecer en Porto Belo'),c:'CauLeslie, CC BY-SA 4.0'}};
  document.querySelectorAll('#umDia .foto[data-foto]').forEach(box=>{
    const v=VIVER[box.dataset.foto]; if(!v) return;
    box.classList.add('sfc-viver');
    box.insertAdjacentHTML('afterbegin',`<img src="img/${v.f}.jpg" alt="" loading="lazy"><span class="sfc-leg"><b></b><small></small></span>`);
    box.querySelector('.sfc-leg b').textContent=v.l; box.querySelector('.sfc-leg small').textContent=T('Foto: ','Foto: ')+v.c;
  });
  const ioV=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('on'); ioV.unobserve(e.target); } }),{threshold:.3});
  document.querySelectorAll('.sfc-viver').forEach(b=>ioV.observe(b));
})();

/* link discreto para a área restrita (ferramenta SFC, cifrada em /area/) */
(function(){
  const c=document.querySelector('.contato'); if(!c) return;
  const a=document.createElement('a'); a.href='area/'; a.className='sfc-area';
  a.textContent=/[?&]lang=es/.test(location.search)?'🔒 Área del consultor':'🔒 Área do consultor';
  c.insertAdjacentElement('afterend',a);
})();
