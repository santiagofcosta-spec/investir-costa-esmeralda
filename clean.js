/* Visual clean (03/12/2026, pedido do Santiago): pouca informação à vista, todo o resto atrás de botões.
   Cada bloco de explicação (.panel com título) fica fechado, mostrando só o título e "Ver detalhes".
   Ficam sempre abertos: formulários e calculadoras, o primeiro resultado de cada simulação, blocos montados
   inteiros pelo app (começam vazios no HTML), a Área restrita e o cartão de contato.
   Nada sai do site: só esconde. Impressão/PDF abre tudo; link direto (#âncora) abre o bloco de destino. */
(function(){
  const ES=()=>document.documentElement.lang==='es'||new URLSearchParams(location.search).get('lang')==='es';
  const TX=aberto=>aberto?(ES()?'Cerrar':'Fechar'):(ES()?'Ver detalles':'Ver detalhes');
  // nunca fechar: dentro destes, ou estes próprios
  const NUNCA='#p-corretor, #p-corr, .hero, #tresCaminhos, .tres-caminhos, #portal, .porta, #assinatura, #acomp, #formLogin, #areaCorretor';

  function cabecalho(p){
    const h=p.querySelector('h2'); if(!h) return null;
    let c=h; while(c.parentElement&&c.parentElement!==p) c=c.parentElement;
    return c.parentElement===p?c:null;
  }
  function elegivel(p){
    if(p.closest(NUNCA)) return false;
    if(p.querySelector('form, input, select, textarea')) return false;   // calculadoras ficam abertas
    if(p.parentElement&&p.parentElement.closest('.clean-bloco')) return false;  // só o bloco de fora
    return !!cabecalho(p);
  }
  function preparar(){
    // em cada simulação (coluna de resultados), o 1º bloco com título fica aberto: é o resultado principal
    const primeiros=new Set();
    document.querySelectorAll('.cen-layout').forEach(l=>{
      const p=[...l.querySelectorAll('.panel')].find(x=>cabecalho(x)&&!x.querySelector('form, input, select'));
      if(p) primeiros.add(p);
    });
    document.querySelectorAll('[id^="p-"] .panel, .panel.selo, #seguranca').forEach(p=>{
      if(primeiros.has(p)||p.classList.contains('clean-bloco')||!elegivel(p)) return;
      p.classList.add('clean-bloco','clean-fechado'); montar(p);
      // o app às vezes redesenha o bloco inteiro (idioma, dados novos): remonta o título com o botão
      new MutationObserver(()=>{ if(!p.querySelector(':scope > .clean-cab')) montar(p); }).observe(p,{childList:true});
    });
  }
  function montar(p){
    const cab=cabecalho(p); if(!cab) return;
    cab.classList.add('clean-cab');
    if(cab.querySelector('.clean-btn')) return;
    const ab=!p.classList.contains('clean-fechado');
    const b=document.createElement('button'); b.type='button'; b.className='clean-btn'; b.setAttribute('aria-expanded',ab);
    const s=document.createElement('span'); s.textContent=TX(ab);
    const seta=document.createElement('b'); seta.setAttribute('aria-hidden','true'); seta.textContent='▾';
    b.append(s,seta); b.addEventListener('click',()=>alternar(p));
    cab.appendChild(b);
  }
  function alternar(p,abrir){
    const ab=abrir!==undefined?abrir:p.classList.contains('clean-fechado');
    p.classList.toggle('clean-fechado',!ab);
    const b=p.querySelector(':scope > .clean-cab .clean-btn');
    if(b){ b.setAttribute('aria-expanded',ab); b.querySelector('span').textContent=TX(ab); }
    if(ab) setTimeout(()=>dispatchEvent(new Event('resize')),30);   // gráficos que estavam escondidos se redesenham
  }
  function abrirAte(el){
    for(let p=el&&el.closest('.clean-bloco');p;p=p.parentElement&&p.parentElement.closest('.clean-bloco')) alternar(p,true);
    if(el&&el.classList&&el.classList.contains('clean-bloco')) alternar(el,true);
  }
  function porHash(){
    const id=decodeURIComponent(location.hash.slice(1)); if(!id) return;
    const el=document.getElementById(id); if(el){ abrirAte(el); }
  }
  // impressão / PDF: tudo aberto
  // os blocos perdem o "fechado" e as regras de impressão do próprio site decidem o que sai (não forçar display)
  let fechados=[], ocultos=[];
  addEventListener('beforeprint',()=>{
    fechados=[...document.querySelectorAll('.clean-fechado')]; fechados.forEach(p=>p.classList.toggle('clean-fechado',false));
    ocultos=[...document.querySelectorAll('.clean-oculto:not(.clean-on)')]; ocultos.forEach(e=>e.classList.toggle('clean-on',true));
    document.documentElement.classList.add('clean-tudo');
  });
  addEventListener('afterprint',()=>{
    fechados.forEach(p=>p.classList.toggle('clean-fechado',true)); ocultos.forEach(e=>e.classList.toggle('clean-on',false)); fechados=[]; ocultos=[];
    document.documentElement.classList.toggle('clean-tudo',false);
  });
  addEventListener('hashchange',()=>setTimeout(porHash,50));
  window.cleanAbrir=abrirAte;

  // botão discreto que mostra/esconde um trecho (textos já existentes; nada é apagado)
  function botaoMostrar(alvos,txtPt,txtEs){
    const b=document.createElement('button'); b.type='button'; b.className='clean-btn clean-mini'; b.setAttribute('aria-expanded','false');
    const s=document.createElement('span'), seta=document.createElement('b'); seta.setAttribute('aria-hidden','true'); seta.textContent='▾';
    const rot=()=>{ s.textContent=ES()?txtEs:txtPt; }; rot(); b.append(s,seta);
    b.addEventListener('click',()=>{ const ab=b.getAttribute('aria-expanded')!=='true'; b.setAttribute('aria-expanded',ab);
      alvos.forEach(x=>x.classList.toggle('clean-on',ab)); });
    b._rot=rot; return b;
  }
  function organizarTopo(){
    const hero=document.querySelector('header.hero'), porta=document.getElementById('porta');
    // 1. a primeira decisão do visitante vem logo depois da foto de abertura
    if(hero&&porta) hero.insertAdjacentElement('afterend',porta);
    // 2. "Três caminhos": só a conta à vista; o resto atrás de botões
    const tc=document.getElementById('tres-caminhos');
    if(tc&&!tc.querySelector('.clean-linha')){
      const linha=document.createElement('div'); linha.className='clean-linha';
      const planta=tc.querySelector('.tres-planta'), perg=tc.querySelector('.tres-perg'), fonte=tc.querySelector(':scope > .sfc-fonte');
      [planta,perg,fonte].forEach(x=>x&&x.classList.add('clean-oculto'));
      if(perg) linha.append(botaoMostrar([perg],'Quero essa conta para o meu caso','Quiero esta cuenta para mi caso'));
      if(planta) linha.append(botaoMostrar([planta],'E se for na planta?','¿Y si es en pozo?'));
      if(fonte) linha.append(botaoMostrar([fonte],'Fontes','Fuentes'));
      const ver=tc.querySelector('.tres-veredito'); (ver||tc).insertAdjacentElement(ver?'afterend':'beforeend',linha);
    }
    // 3. letras miúdas das cenas da região: atrás de "Fontes"
    document.querySelectorAll('.sfc-cena:not(#tres-caminhos) .sfc-fonte').forEach(f=>{
      if(f.classList.contains('clean-oculto')) return;
      f.classList.add('clean-oculto');
      const l=document.createElement('div'); l.className='clean-linha clean-linha-fonte'; l.append(botaoMostrar([f],'Fontes','Fuentes'));
      f.insertAdjacentElement('beforebegin',l);
    });
    // 4. fontes do rodapé
    const rod=document.querySelector('.wrap > p.note:last-of-type');
    if(rod&&!rod.classList.contains('clean-oculto')&&/Fontes|Fuentes/.test(rod.textContent)){
      rod.classList.add('clean-oculto');
      const l=document.createElement('div'); l.className='clean-linha clean-linha-rodape'; l.append(botaoMostrar([rod],'Fontes e premissas','Fuentes y supuestos'));
      rod.insertAdjacentElement('beforebegin',l);
    }
  }

  function iniciar(){
    organizarTopo(); preparar(); porHash();
    // o app troca o idioma depois: atualiza o texto dos botões
    new MutationObserver(()=>document.querySelectorAll('.clean-btn').forEach(b=>{ if(b._rot) return b._rot(); const ab=b.getAttribute('aria-expanded')==='true'; b.querySelector('span').textContent=TX(ab); }))
      .observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(iniciar,0)); else setTimeout(iniciar,0);
})();
