/* Gráficos "luxury" (03/12/2026): um tema só que veste TODOS os gráficos Chart.js do site na hora em que são criados.
   Não mexe em nenhum número nem em nenhuma conta: só traço, cor, grade, legenda, dica e tipografia.
   - linhas finas e suaves; a série principal (champagne) mais firme e com um brilho que desce até a base
   - pontos vazados (anel), que só acendem ao passar o mouse
   - barras finas, topo levemente arredondado, degradê de cima para baixo
   - grade quase invisível e pontilhada, sem bordas
   - dica em vidro escuro com fio champagne, título em Cormorant
   Paleta validada (dataviz validate_palette, modo escuro, superfície #121214): faixa de luz, saturação,
   separação para daltônicos (ΔE ≥ 10) e para visão normal (ΔE ≥ 20) e contraste: todos PASS.
   Carregado logo depois do Chart.js e antes do app.js. */
(function(){
  if(typeof Chart==='undefined') return;
  const SANS='"Plus Jakarta Sans", system-ui, sans-serif', SERIF='"Cormorant Garamond", Georgia, serif';
  const OURO='#C5A059';
  const fonte=()=>{ Chart.defaults.font.family=SANS; Chart.defaults.font.size=11.5; };
  fonte(); addEventListener("DOMContentLoaded",fonte); addEventListener("load",fonte);   // outros arquivos trocam a fonte depois

  // ---- cores ----
  const hexRgb=c=>{ if(typeof c!=='string') return null; c=c.trim();
    let m=c.match(/^#([0-9a-f]{3})$/i); if(m) c='#'+m[1].split('').map(x=>x+x).join('');
    m=c.match(/^#([0-9a-f]{6})$/i); if(m){ const n=parseInt(m[1],16); return [n>>16&255,n>>8&255,n&255]; }
    m=c.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i); if(m) return [+m[1],+m[2],+m[3]];
    return null; };
  const comAlfa=(c,a)=>{ const r=hexRgb(c); return r?`rgba(${r[0]},${r[1]},${r[2]},${a})`:c; };
  const solida=c=>typeof c==='string'&&(/^#[0-9a-f]{3,6}$/i.test(c.trim())||/^rgb\(/i.test(c.trim()));
  const ehOuro=c=>{ const r=hexRgb(c); if(!r) return false; const [R,G,B]=r; return R>150&&G>110&&B<120&&R-B>60; };
  // papel (PDF/impressão) ou faixa clara: tinta escura. Este arquivo carrega antes do app.js, então o aviso chega antes do redesenho.
  let papel=false; addEventListener('beforeprint',()=>{papel=true;}); addEventListener('afterprint',()=>{papel=false;});
  const claro=ch=>papel||!!(ch.canvas&&ch.canvas.closest('.q-claro'));

  // degradê vertical dentro da área do gráfico (cache por gráfico + cor + intensidade)
  const cache=new WeakMap();
  function degrade(ch,cor,topo,base,deitado){
    const a=ch.chartArea; if(!a) return comAlfa(cor,topo);
    let m=cache.get(ch); if(!m){ m=new Map(); cache.set(ch,m); }
    const k=[cor,topo,base,deitado,a.top,a.bottom,a.left,a.right].join('|'); if(m.has(k)) return m.get(k);
    // barra em pé: forte em cima, suave na base; barra deitada: forte na ponta (direita), suave no começo
    const g=deitado?ch.ctx.createLinearGradient(a.right,0,a.left,0):ch.ctx.createLinearGradient(0,a.top,0,a.bottom);
    g.addColorStop(0,comAlfa(cor,topo)); g.addColorStop(1,comAlfa(cor,base)); m.set(k,g); return g;
  }

  // ---- opções gerais (eixos, grade, legenda, dica) ----
  function tema(ch){
    const o=ch.config.options||(ch.config.options={}), cl=claro(ch);
    const tinta=cl?'#3A3A40':'#D9D6CE', tick=cl?'#5A5A60':'#8E8E96', grade=cl?'rgba(20,20,22,.08)':'rgba(255,255,255,.06)';
    o.layout=Object.assign({},o.layout,{padding:Object.assign({top:10,right:10,bottom:2,left:2},(o.layout||{}).padding)});
    Object.values(o.scales||{}).forEach(s=>{
      s.ticks=Object.assign({},s.ticks,{color:tick,padding:10,font:Object.assign({family:SANS,size:11},(s.ticks||{}).font)});
      if(!s.grid||s.grid.display!==false) s.grid=Object.assign({},s.grid,{color:grade,lineWidth:1,drawTicks:false});
      s.border=Object.assign({},s.border,{display:false,dash:[2,5]});
      if(s.title&&s.title.display) s.title=Object.assign({},s.title,{color:tick,font:{family:SANS,size:11}});
    });
    const p=o.plugins||(o.plugins={});
    if(p.legend!==false&&!(p.legend&&p.legend.display===false)){
      p.legend=Object.assign({},p.legend);
      p.legend.labels=Object.assign({},p.legend.labels,{color:tinta,usePointStyle:true,pointStyleWidth:16,boxHeight:7,padding:18,
        font:{family:SANS,size:12}});
    }
    p.tooltip=Object.assign({},p.tooltip,{backgroundColor:'rgba(12,12,14,.94)',borderColor:'rgba(197,160,89,.45)',borderWidth:1,
      cornerRadius:2,padding:{x:14,y:12},caretSize:5,caretPadding:8,titleColor:OURO,titleFont:{family:SERIF,size:15,weight:'500'},
      titleMarginBottom:8,bodyColor:'#E9E6DF',bodyFont:{family:SANS,size:12},bodySpacing:6,boxPadding:6,usePointStyle:true,displayColors:true});
  }

  // ---- traço de cada série ----
  function series(ch){
    const tipoG=ch.config.type, sup=claro(ch)?'#FBFAF7':'#121214';
    const dss=(ch.config.data&&ch.config.data.datasets)||[];
    dss.forEach((d,i)=>{
      if(d.__luxo) return; d.__luxo=true;
      const tipo=d.type||tipoG, cor=Array.isArray(d.borderColor)?null:d.borderColor;
      if(tipo==='line'){
        const principal=ehOuro(cor);
        d.borderWidth=principal?2.4:(d.borderDash?1.4:1.6);
        d.cubicInterpolationMode='monotone'; d.borderCapStyle='round'; d.borderJoinStyle='round';
        // pontos: anel fino na cor da série (só onde o gráfico já mostrava ponto); ao passar o mouse, acende
        const r=typeof d.pointRadius==='number'?d.pointRadius:0;
        d.pointRadius=r>0?Math.min(r,3):0; d.pointBorderWidth=1.5; d.pointBackgroundColor=sup; d.pointBorderColor=cor;
        d.pointHoverRadius=5; d.pointHoverBorderWidth=2; d.pointHoverBackgroundColor=cor; d.pointHoverBorderColor=sup;
        d.pointStyle='circle';
        // brilho champagne descendo da série principal (só se o gráfico não tinha preenchimento próprio)
        if(principal&&!d.fill&&solida(cor)){ d.fill='start'; d.backgroundColor=ctx=>degrade(ctx.chart,cor,.20,0); }
        else if(!d.fill&&solida(cor)) d.backgroundColor=cor;   // legenda usa a cor sólida
      } else if(tipo==='bar'){
        const base=d.backgroundColor, deitado=(ch.config.options||{}).indexAxis==='y';
        const sc=(ch.config.options||{}).scales||{}, empilhado=Object.values(sc).some(s=>s&&s.stacked);
        // lista de cores (uma por barra): Chart.js não aceita função dentro da lista, então vira uma função só
        const corDe=Array.isArray(base)?(i=>base[i%base.length]):(()=>base);
        if(solida(corDe(0))) d.backgroundColor=ctx=>{ const c=corDe(ctx.dataIndex||0); return solida(c)?degrade(ctx.chart,c,.95,.42,deitado):c; };
        if(solida(corDe(0))) d.hoverBackgroundColor=ctx=>corDe(ctx.dataIndex||0);
        d.borderSkipped='start';
        // empilhada: respiro fino da cor do fundo entre os pedaços, sem cantos arredondados no meio
        if(empilhado){ d.borderWidth=deitado?{right:2}:{top:2}; d.borderColor=sup; d.borderRadius=0; }
        else { d.borderWidth=0; d.borderRadius=2; }
        if(d.maxBarThickness==null) d.maxBarThickness=30;
        if(d.categoryPercentage==null) d.categoryPercentage=.68;
        if(d.barPercentage==null) d.barPercentage=.84;
        // legenda e dica com a cor sólida (o degradê é só no desenho)
        if(solida(corDe(0))){ d.pointStyle='rectRounded'; d.__cor=corDe(0); }
      }
    });
  }

  Chart.register({
    id:'luxo',
    beforeInit(ch){ try{ tema(ch); }catch(e){ console.warn('tema gráfico',e); } },
    beforeUpdate(ch){ try{ series(ch); }catch(e){ console.warn('séries gráfico',e); } },
    // legenda das barras: quadradinho na cor sólida, não no degradê
    afterInit(ch){ const lg=ch.options.plugins&&ch.options.plugins.legend; if(!lg||!lg.labels) return;
      const gen=lg.labels.generateLabels||Chart.defaults.plugins.legend.labels.generateLabels;
      lg.labels.generateLabels=c=>gen(c).map(it=>{ const d=c.data.datasets[it.datasetIndex]; if(!d) return it;
        if(d.__cor){ it.fillStyle=d.__cor; it.strokeStyle=d.__cor; it.lineWidth=0; }
        else if((d.type||c.config.type)==='line'){ it.pointStyle='line'; it.strokeStyle=d.borderColor; it.lineWidth=d.borderWidth>2?2.6:2; it.fillStyle=d.borderColor; }
        return it; }); }
  });
})();
