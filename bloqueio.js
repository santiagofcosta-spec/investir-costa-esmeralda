/* Bloqueio de links antigos (03/12/2026, decisão do Santiago).
   Quem chega com ?origem=<parceiro> que não esteja em PERMITIDAS (ex.: o botão antigo no site de uma imobiliária)
   vê só uma página neutra, sem acesso ao simulador nem ao resto do site. Vale para a aba inteira (sessionStorage),
   mesmo navegando entre páginas ou recarregando. Carregado no <head> de index, vitrine e manual, antes de tudo. */
(function(){
  var PERMITIDAS={};   // parceiros futuros: PERMITIDAS={nome:true}
  var q=new URLSearchParams(location.search), o=q.get('origem'), bloq=false;
  try{ bloq=sessionStorage.getItem('origemBloq')==='1'; }catch(e){}
  if(o&&!Object.prototype.hasOwnProperty.call(PERMITIDAS,o)){ bloq=true; try{ sessionStorage.setItem('origemBloq','1'); }catch(e){} }
  if(!bloq) return;
  window.ORIGEM_BLOQUEADA=true;
  var es=q.get('lang')==='es'||/^es/i.test(navigator.language||'');
  document.write('<style>html,body{overflow:hidden!important;background:#111214!important}body>*:not(#paginaNeutra){display:none!important}</style>');
  function mostrar(){
    var d=document.createElement('div'); d.id='paginaNeutra';
    d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:#111214;color:#F4F2EC;font-family:system-ui,sans-serif;text-align:center';
    d.innerHTML='<div style="max-width:480px"><h1 style="font-family:Georgia,serif;font-weight:500;font-size:clamp(24px,5vw,34px);margin:0 0 14px">'+
      (es?'Página no disponible':'Página indisponível')+'</h1><p style="color:#B8B4A9;line-height:1.6;margin:0">'+
      (es?'Este enlace ya no está activo.':'Este link não está mais ativo.')+'</p></div>';
    document.body.appendChild(d);
    document.title=es?'Página no disponible':'Página indisponível';
  }
  if(document.body) mostrar(); else document.addEventListener('DOMContentLoaded',mostrar);
})();
