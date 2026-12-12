/* Vitrine em espanhol (12/12/2026): com ?lang=es, os textos da tela (fixos e os que o código monta) passam por este
   dicionário. Só troca o texto que aparece: não muda cálculo, ID, dado nem link. Para incluir uma frase nova,
   acrescente em EXA (frase inteira) ou em PAL (pedaço que se repete dentro de frases montadas). */
(function(){
  if(new URLSearchParams(location.search).get('lang')!=='es') return;
  document.documentElement.lang='es';
  const EXA={
    'Vitrine':'Vitrina','Carregando…':'Cargando…',
    'Vista panorâmica por andar: escolha a altura e arraste para olhar em volta':'Vista panorámica por piso: elija la altura y arrastre para mirar alrededor',
    'Vista panorâmica por andar':'Vista panorámica por piso',
    'Ou vá direto ao andar:':'O vaya directo al piso:','Escolha…':'Elija…',
    'Fachada com os andares clicáveis':'Fachada con los pisos seleccionables',
    'Andar com unidade disponível':'Piso con unidad disponible','Andar selecionado':'Piso seleccionado',
    'Toque no pódio para ver o lazer':'Toque el podio para ver las áreas comunes',
    'Lazer e convivência':'Áreas comunes y convivencia','O lazer':'Las áreas comunes','Lazer':'Áreas comunes',
    'O entorno':'El entorno','A região em transformação':'La región en transformación',
    'Obras de terceiros ao redor das torres, cada uma com a situação atual e a fonte. Não fazem parte do empreendimento nem dependem da incorporadora.':'Obras de terceros alrededor de las torres, cada una con su situación actual y la fuente. No forman parte del emprendimiento ni dependen de la desarrolladora.',
    'Acompanhamento de obra':'Seguimiento de obra','A obra, mês a mês':'La obra, mes a mes','Toque numa foto para ampliar.':'Toque una foto para ampliarla.',
    '⟷ arraste para olhar em volta · ▲ ▼ para subir e descer':'⟷ arrastre para mirar alrededor · ▲ ▼ para subir y bajar',
    '⟷ arraste para olhar em volta':'⟷ arrastre para mirar alrededor',
    'Sair do elevador':'Salir de la vista panorámica','Sair da vista':'Salir de la vista','topo':'arriba','ANDAR':'PISO','Andar':'Piso','andar':'piso',
    'Subir um andar':'Subir un piso','Descer um andar':'Bajar un piso',
    'Garagem náutica e atracadouro':'Guardería náutica y amarradero','Vida náutica':'Vida náutica',
    'Fechar':'Cerrar','Foto anterior':'Foto anterior','Próxima foto':'Foto siguiente','Ambiente anterior':'Ambiente anterior','Próximo ambiente':'Ambiente siguiente','Ambiente':'Ambiente',
    'Escolha o seu andar':'Elija su piso','As duas torres':'Las dos torres','← Todas as torres':'← Todas las torres',
    'Toque num andar da fachada. Os marcados em verde têm unidade disponível.':'Toque un piso de la fachada. Los marcados en verde tienen unidad disponible.',
    'Escolha a unidade e veja a planta, a metragem e as suítes.':'Elija la unidad y vea el plano, los metros y las suites.',
    'Compare as condições de pagamento e peça o preço: a mensagem chega direto no WhatsApp do Santiago.':'Compare las condiciones de pago y pida el precio: el mensaje llega directo al WhatsApp de Santiago.',
    'Disponível':'Disponible','Indisponível':'No disponible',
    'Toque nos pontos dourados para ver cada ambiente':'Toque los puntos dorados para ver cada ambiente',
    'Toque nos pontos dourados para ver cada cômodo · toque na planta para ampliar':'Toque los puntos dorados para ver cada ambiente · toque el plano para ampliarlo',
    '▶ Tour guiado':'▶ Recorrido guiado','❚❚ Pausar tour':'❚❚ Pausar recorrido','◆ Vídeo do pavimento':'◆ Video del piso',
    '◐ Ver panorama 180°':'◐ Ver panorama de 180°','◑ Ver andar a andar':'◑ Ver piso por piso',
    'Pavimento Lazer':'Piso de áreas comunes','Piscina de borda infinita':'Piscina de borde infinito','Piscina infantil':'Piscina infantil',
    'Spa e saunas':'Spa y saunas','Academia':'Gimnasio','Espaço gourmet':'Espacio gourmet','Jardim e pet place':'Jardín y pet place','Raia de 25 m':'Carril de 25 m',
    'Varanda gourmet':'Balcón gourmet','Estar e jantar':'Living y comedor','Cozinha':'Cocina','Lavanderia':'Lavadero','Lavabo':'Toilette',
    'Suíte master':'Suite principal','Suíte 2':'Suite 2','Suíte 3':'Suite 3','Suíte 4':'Suite 4','Área de serviço':'Área de servicio','Escritório':'Escritorio',
    'A vista':'La vista','Condições de pagamento':'Condiciones de pago','Percentuais sobre o valor de tabela da unidade.':'Porcentajes sobre el valor de lista de la unidad.',
    'Tabela':'Lista','Parcelado':'En cuotas','Linear':'Lineal','Sem reforços':'Sin refuerzos','Agro':'Agro','Semestrais (safra)':'Semestrales (cosecha)',
    'Entrada':'Anticipo','Entrada no ato':'Anticipo a la firma','Mensais':'Mensuales','Semestrais':'Semestrales','Reforços anuais':'Refuerzos anuales','Anuais':'Anuales',
    '1 pagamento':'1 pago','Na entrega das chaves':'A la entrega de llaves','Chaves':'Llaves','Desconto de':'Descuento de',
    'sobre o valor de tabela: você paga':'sobre el valor de lista: usted paga','do valor. Os percentuais acima são sobre o valor já com desconto.':'del valor. Los porcentajes de arriba son sobre el valor ya con descuento.',
    '· Entrada maior':'· Anticipo mayor','Condomínio estimado:':'Expensas estimadas:','m² privativos':'m² privados','suítes':'suites','vagas':'cocheras',
    'Solicitar o preço desta unidade':'Solicitar el precio de esta unidad','A mensagem já vai pronta com a unidade e a condição escolhida.':'El mensaje ya va listo con la unidad y la condición elegida.',
    '⇄ Comparar':'⇄ Comparar','♡ Favoritar':'♡ Guardar como favorita','♥ Favorita':'♥ Favorita','Tirar dos favoritos':'Quitar de favoritas',
    'Suas favoritas':'Sus favoritas','Guardadas só neste aparelho.':'Guardadas solo en este dispositivo.','Ver':'Ver','Nenhuma unidade favorita.':'Ninguna unidad favorita.',
    'Me avise se mudar a tabela ou houver condição especial':'Avíseme si cambia la lista o hay una condición especial',
    'A mensagem vai para o WhatsApp de Santiago com a sua lista; ele acompanha as tabelas da incorporadora e avisa você por lá.':'El mensaje va al WhatsApp de Santiago con su lista; él sigue las listas de la desarrolladora y le avisa por ahí.',
    'Panorama 180° da vista':'Panorama de 180° de la vista','Panorama: arraste para os lados':'Panorama: arrastre hacia los lados',
    'Incorporadora Exemplo (fictícia)':'Desarrolladora de ejemplo (ficticia)',
    'Exemplo fictício: duas torres de frente para o mar do Balneário Perequê — a Torre Mar, de frente para o oceano, e a Torre Ilha, voltada para a Ilha de Porto Belo.':'Ejemplo ficticio: dos torres frente al mar del Balneário Perequê — la Torre Mar, frente al océano, y la Torre Ilha, orientada hacia la Isla de Porto Belo.',
    'Balneário Perequê · Porto Belo/SC · empreendimento fictício de exemplo · Previsão de entrega: dez/2030 (exemplo)':'Balneário Perequê · Porto Belo/SC · emprendimiento ficticio de ejemplo · Entrega prevista: dic/2030 (ejemplo)',
    '2.400 m² de lazer de frente para o mar':'2.400 m² de áreas comunes frente al mar','2.400 m² de lazer de frente para o mar (exemplo)':'2.400 m² de áreas comunes frente al mar (ejemplo)',
    '2.400 m² de lazer de frente para o mar: piscina de borda infinita com raia de 25 m, piscina infantil, spa com saunas, academia com vista para a ilha, espaço gourmet e jardim com pet place. (Exemplo fictício.)':'2.400 m² de áreas comunes frente al mar: piscina de borde infinito con carril de 25 m, piscina infantil, spa con saunas, gimnasio con vista a la isla, espacio gourmet y jardín con pet place. (Ejemplo ficticio.)',
    'Piscina de borda infinita, spa, academia e espaço gourmet (exemplo)':'Piscina de borde infinito, spa, gimnasio y espacio gourmet (ejemplo)',
    'Correção pelo CUB-SC até a entrega das chaves; depois, IPCA + 1% ao mês sobre o saldo (condição fictícia de exemplo).':'Actualización por el CUB-SC hasta la entrega de llaves; después, IPCA + 1% mensual sobre el saldo (condición ficticia de ejemplo).',
    'Estimativa fictícia de exemplo: R$ 6,20 por m² de área total.':'Estimación ficticia de ejemplo: R$ 6,20 por m² de superficie total.',
    'Fotos da região (domínio público) · arraste para olhar em volta':'Fotos de la región (dominio público) · arrastre para mirar alrededor',
    'Fotos da região em domínio público, recortadas por altura · ilustração de exemplo':'Fotos de la región en dominio público, recortadas por altura · ilustración de ejemplo',
    'Vista ilustrativa na altura deste andar.':'Vista ilustrativa a la altura de este piso.','Vista ilustrativa com foto da região na altura deste andar.':'Vista ilustrativa con foto de la región a la altura de este piso.',
    'Vista ilustrativa':'Vista ilustrativa','Vista ilustrativa com foto da região':'Vista ilustrativa con foto de la región','Ilustração de exemplo':'Ilustración de ejemplo','Imagem ilustrativa':'Imagen ilustrativa',
    'Vista da cobertura':'Vista del penthouse','Planta ilustrativa de exemplo.':'Plano ilustrativo de ejemplo.','Ilustrações de exemplo.':'Ilustraciones de ejemplo.','Planta e imagens ilustrativas.':'Plano e imágenes ilustrativas.',
    'Implantação e imagens ilustrativas de um empreendimento fictício de exemplo.':'Implantación e imágenes ilustrativas de un emprendimiento ficticio de ejemplo.',
    'Disponibilidade conforme a tabela da incorporadora de 01/12/2026, sujeita a alteração sem aviso. Imagens ilustrativas. Condições em percentual, de referência; preço, correção e condições finais são confirmados na proposta.':'Disponibilidad según la lista de la desarrolladora del 01/12/2026, sujeta a cambios sin aviso. Imágenes ilustrativas. Condiciones en porcentaje, de referencia; precio, actualización y condiciones finales se confirman en la propuesta.',
    'Três suítes voltadas para a Ilha de Porto Belo e o pôr do sol, com varanda gourmet.':'Tres suites orientadas hacia la Isla de Porto Belo y el atardecer, con balcón gourmet.',
    'Torre Ilha · Voltada para a Ilha de Porto Belo e o pôr do sol':'Torre Ilha · Orientada hacia la Isla de Porto Belo y el atardecer',
    'Torre Mar · De frente para o oceano':'Torre Mar · Frente al océano',
    'Exemplo fictício · como a vitrine funciona':'Ejemplo ficticio · cómo funciona la vitrina',
    'O Aurelia não existe: é um exemplo para mostrar como a vitrine funciona. Torres, unidades, entrega em dez/2030, condições e imagens são ilustrativos. Os empreendimentos reais entram aqui em breve, depois de autorizados pelas incorporadoras.':'Aurelia no existe: es un ejemplo para mostrar cómo funciona la vitrina. Torres, unidades, entrega en dic/2030, condiciones e imágenes son ilustrativos. Los emprendimientos reales llegarán aquí pronto, después de que las desarrolladoras los autoricen.',
    'Condição escolhida:':'Condición elegida:','Preço':'Precio','✓ Na comparação':'✓ En la comparación','Voltada para a Ilha de Porto Belo e o pôr do sol':'Orientada hacia la Isla de Porto Belo y el atardecer',
    'De frente para o oceano':'Frente al océano',
    'Idioma e site':'Idioma y sitio',
    'Voltar para o site':'Volver al sitio','← Voltar para o site':'← Volver al sitio','Comparativo':'Comparativo','Comparar duas unidades':'Comparar dos unidades',
  };
  // pedaços que se repetem dentro das frases montadas pelo código (ordem importa: do mais longo ao mais curto)
  const PAL=[
    [/Subir no elevador panorâmico com a vista d[ao] /g,'Ver la vista panorámica de '],[/Ver a vista panorâmica d[ao] /g,'Ver la vista panorámica de '],
    [/Vista ilustrativa com foto da região na altura do (\d+)º andar \(a mais próxima do (\d+)º\)/g,'Vista ilustrativa con foto de la región a la altura del piso $1 (la más cercana al piso $2)'],
    [/Vista ilustrativa do (\d+)º andar, a mais próxima \(há panoramas em algumas alturas\)\./g,'Vista ilustrativa del piso $1, la más cercana (hay panoramas en algunas alturas).'],
    [/Vista ilustrativa do (\d+)º andar, a mais próxima\./g,'Vista ilustrativa del piso $1, la más cercana.'],
    [/(.+) na altura deste andar\./g,'$1 a la altura de este piso.'],
    [/Vista ilustrativa da janela d[ao] /g,'Vista ilustrativa desde la ventana de '],
    [/Ver as unidades do (\d+)º/g,'Ver las unidades del piso $1'],[/Ver a (\S+)$/g,'Ver la $1'],
    [/(\d+) residências disponíveis/g,'$1 residencias disponibles'],[/(\d+) residência disponível/g,'$1 residencia disponible'],
    [/(\d+) unidades disponíveis/g,'$1 unidades disponibles'],[/(\d+) unidade disponível/g,'$1 unidad disponible'],[/sem unidade disponível/g,'sin unidad disponible'],
    [/(\d+) disponíveis/g,'$1 disponibles'],[/(\d+) disponível/g,'$1 disponible'],[/disponíveis/g,'disponibles'],[/\bindisponível/g,'no disponible'],
    [/Coberturas (\d+)º\/(\d+)º/g,'Penthouses pisos $1/$2'],[/\bCobertura\b/g,'Penthouse'],
    [/(\d+)º andar/g,'piso $1'],[/(\d+)º/g,'$1.º'],
    [/\bResidência\b/g,'Residencia'],[/\bResidências\b/g,'Residencias'],[/\bsuítes\b/g,'suites'],[/\bsuíte\b/g,'suite'],
    [/Unidade (\d+)/g,'Unidad $1'],[/ de (\d+)$/g,' de $1'],[/ por mês/g,' por mes'],[/Favoritos \(/g,'Favoritas ('],[/\bCampanha\b/g,'Campaña'],
    [/Disponibilidade conforme a tabela da incorporadora de (\S+), sujeita a alteração sem aviso\. Imagens ilustrativas\. Condições em percentual, de referência; preço, correção e condições finais são confirmados na proposta\./g,'Disponibilidad según la lista de la desarrolladora del $1, sujeta a cambios sin aviso. Imágenes ilustrativas. Condiciones en porcentaje, de referencia; precio, actualización y condiciones finales se confirman en la propuesta.'],
    [/^Vídeo ilustrativo · /g,'Video ilustrativo · '],[/▶ Vídeo ilustrativo desta planta/g,'▶ Video ilustrativo de este plano'],[/Planta (Residência|Residencia) /g,'Plano Residencia '],
    [/ de entrada\b/g,' de anticipo'],
    [/Vista ilustrativa com foto da região do piso (\d+), a mais próxima\./g,'Vista ilustrativa con foto de la región del piso $1, la más cercana.'],
    [/^Para mudar a condição, feche, escolha outra em "Condições de pagamento" e abra o comparativo de novo\. Condomínio: estimativa; vista: (.+) na altura do andar\.$/g,'Para cambiar la condición, cierre, elija otra en "Condiciones de pago" y abra el comparativo de nuevo. Expensas: estimación; vista: $1 a la altura del piso.'],
    [/^Pavimento Lazer · /g,'Piso de áreas comunes · '],[/^(← )?piso (\d+)/g,'$1Piso $2'],
    [/vista ilustrativa com foto da região/g,'vista ilustrativa con foto de la región'],[/\/mês/g,'/mes'],
  ];
  const cache=new Map();
  function tr(s){
    if(!s) return s; const t=s.replace(/\s+/g,' ').trim(); if(!t) return s;
    let r=cache.get(t);
    if(r===undefined){ r=EXA[t]; if(r===undefined){ r=t; for(const [a,b] of PAL) r=r.replace(a,b); } cache.set(t,r); }
    if(r===t) return s;
    const ini=s.match(/^\s*/)[0], fim=s.match(/\s*$/)[0]; return ini+r+fim;
  }
  const ATR=['aria-label','alt','title','placeholder'];
  let ocupado=false;
  function passar(raiz){
    ocupado=true;
    try{
      const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);
      while(w.nextNode()){ const n=w.currentNode, p=n.parentElement; if(!p||p.closest('script,style,[data-sem-traducao]')) continue; const v=tr(n.nodeValue); if(v!==n.nodeValue) n.nodeValue=v; }
      const els=raiz.querySelectorAll?[...(raiz.matches&&raiz.matches('[aria-label],[alt],[title],[placeholder]')?[raiz]:[]),...raiz.querySelectorAll('[aria-label],[alt],[title],[placeholder]')]:[];
      for(const e of els) for(const a of ATR){ const v=e.getAttribute(a); if(v){ const x=tr(v); if(x!==v) e.setAttribute(a,x); } }
      if(document.title) document.title=tr(document.title);
    }finally{ ocupado=false; }
  }
  // 12/12/2026: traduz na hora (antes da tela pintar), só o pedaço que mudou: sem piscar português e leve na vista panorâmica
  function umTexto(n){ const p=n.parentElement; if(!p||p.closest('script,style,[data-sem-traducao]')) return; const v=tr(n.nodeValue); if(v!==n.nodeValue) n.nodeValue=v; }
  function umAtributo(e,a){ const v=e.getAttribute(a); if(v){ const x=tr(v); if(x!==v) e.setAttribute(a,x); } }
  const obs=new MutationObserver(recs=>{
    if(ocupado) return; ocupado=true;
    try{
      for(const r of recs){
        if(r.type==='characterData') umTexto(r.target);
        else if(r.type==='attributes') umAtributo(r.target,r.attributeName);
        else for(const n of r.addedNodes){
          if(n.nodeType===3) umTexto(n);
          else if(n.nodeType===1){ ocupado=false; passar(n); ocupado=true; }
        }
      }
      if(document.title){ const x=tr(document.title); if(x!==document.title) document.title=x; }
    }finally{ obs.takeRecords(); ocupado=false; }
  });
  function iniciar(){ passar(document.body); obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATR}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',iniciar); else iniciar();
  window.vitrineTr=tr;
})();
