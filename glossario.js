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
    'IR': {nome:L('Imposto de Renda','Impuesto a la Renta (Brasil)'), fonte:'Receita Federal',
      oque:L('Imposto federal sobre ganhos: rendimento de aplicação, aluguel e lucro na venda de imóvel.','Impuesto federal sobre ganancias: rendimiento de inversiones, alquiler y ganancia en la venta de un inmueble.'),
      pratica:L('O simulador desconta o IR do CDB (15% a 22,5% conforme o prazo), do aluguel e do lucro na venda do imóvel.','El simulador descuenta el IR del CDB (15% a 22,5% según el plazo), del alquiler y de la ganancia en la venta del inmueble.')},
    'CDB': {nome:L('Certificado de Depósito Bancário','Certificado de Depósito Bancario'), fonte:L('bancos','bancos'),
      oque:L('Aplicação de renda fixa: você empresta dinheiro ao banco e recebe juros, normalmente um % do CDI.','Inversión de renta fija: usted le presta dinero al banco y recibe intereses, normalmente un % del CDI.'),
      pratica:L('É a comparação do site: o mesmo dinheiro no CDB, já sem IR, contra o imóvel.','Es la comparación del sitio: el mismo dinero en un CDB, ya sin IR, frente al inmueble.')},
    'CET': {nome:L('Custo Efetivo Total','Costo Efectivo Total'), fonte:L('banco do financiamento','banco de la financiación'),
      oque:L('O custo real do financiamento ao ano: juros mais tarifas, seguros e impostos.','El costo real de la financiación por año: intereses más tarifas, seguros e impuestos.'),
      pratica:L('Use o CET da proposta do banco, não só a taxa de juros anunciada.','Use el CET de la propuesta del banco, no solo la tasa de interés anunciada.')},
    'SAC': {nome:L('Sistema de Amortização Constante','Sistema de Amortización Constante'), fonte:L('financiamento','financiación'),
      oque:L('Forma de pagar o financiamento em que a parcela começa mais alta e cai todo mês. No Price, as parcelas são iguais.','Forma de pagar la financiación en la que la cuota empieza más alta y baja cada mes. En el sistema Price, las cuotas son iguales.'),
      pratica:L('No SAC paga-se menos juros no total; no Price a parcela inicial é menor.','En el SAC se pagan menos intereses en total; en el Price la cuota inicial es menor.')},
    'TR': {nome:L('Taxa Referencial','Tasa Referencial'), fonte:'Banco Central',
      oque:L('Taxa calculada pelo Banco Central que corrige a poupança e alguns financiamentos.','Tasa calculada por el Banco Central que actualiza la caja de ahorro (poupança) y algunas financiaciones.'),
      pratica:L('Entra na conta da poupança, junto com os 0,5% ao mês.','Entra en la cuenta de la poupança, junto con el 0,5% mensual.')},
    'PF': {nome:L('Pessoa Física','Persona Física'), fonte:L('conceito','concepto'),
      oque:L('O imóvel no nome da própria pessoa, e não de uma empresa.','El inmueble a nombre de la propia persona, y no de una empresa.'),
      pratica:L('A aba compara ter o imóvel como pessoa física ou dentro de uma holding.','La pestaña compara tener el inmueble como persona física o dentro de una holding.')},
    'LC': {nome:L('Lei Complementar','Ley Complementaria'), fonte:L('legislação federal','legislación federal'),
      oque:L('Tipo de lei federal usado para regras de impostos, entre outras.','Tipo de ley federal usada para reglas de impuestos, entre otras.'),
      pratica:L('Ex.: LC 214/2025 é a lei da reforma tributária.','Ej.: la LC 214/2025 es la ley de la reforma tributaria.')},
    'IPTU': {nome:L('Imposto Predial e Territorial Urbano','Impuesto Predial y Territorial Urbano'), fonte:L('prefeitura','municipalidad'),
      oque:L('Imposto municipal anual pago por quem é dono do imóvel.','Impuesto municipal anual que paga el dueño del inmueble.'),
      pratica:L('Entra nas despesas do proprietário no simulador.','Entra en los gastos del propietario en el simulador.')},
    'IRPJ': {nome:L('Imposto de Renda da Pessoa Jurídica','Impuesto a la Renta de la Persona Jurídica'), fonte:'Receita Federal',
      oque:L('Imposto de renda pago por empresas, como uma holding.','Impuesto a la renta que pagan las empresas, como una holding.'),
      pratica:L('No lucro presumido, incide sobre 32% do aluguel recebido.','En el lucro presumido, se aplica sobre el 32% del alquiler recibido.')},
    'CSLL': {nome:L('Contribuição Social sobre o Lucro Líquido','Contribución Social sobre la Ganancia Neta'), fonte:'Receita Federal',
      oque:L('Tributo federal sobre o lucro das empresas, cobrado junto com o IRPJ.','Tributo federal sobre la ganancia de las empresas, cobrado junto con el IRPJ.'),
      pratica:L('Faz parte da conta do aluguel recebido pela holding.','Forma parte de la cuenta del alquiler recibido por la holding.')},
    'PIS/COFINS': {nome:L('Programa de Integração Social / Contribuição para o Financiamento da Seguridade Social','Programa de Integración Social / Contribución para el Financiamiento de la Seguridad Social'), fonte:'Receita Federal',
      oque:L('Dois tributos federais sobre a receita das empresas.','Dos tributos federales sobre los ingresos de las empresas.'),
      pratica:L('Na holding, somam 3,65% do aluguel; a reforma tributária vai substituí-los pela CBS.','En la holding, suman 3,65% del alquiler; la reforma tributaria los reemplazará por la CBS.')},
    'IBS/CBS': {nome:L('Imposto sobre Bens e Serviços / Contribuição sobre Bens e Serviços','Impuesto sobre Bienes y Servicios / Contribución sobre Bienes y Servicios'), fonte:'LC 214/2025',
      oque:L('Os novos tributos da reforma tributária, que substituem aos poucos PIS, COFINS, ICMS e ISS a partir de 2027.','Los nuevos tributos de la reforma tributaria, que reemplazan de a poco a PIS, COFINS, ICMS e ISS desde 2027.'),
      pratica:L('Podem incidir sobre aluguel; o simulador deixa incluir ou não.','Pueden aplicarse sobre el alquiler; el simulador permite incluirlos o no.')},
    'a.a.': {nome:L('Ao ano','Al año'), fonte:L('abreviação','abreviatura'),
      oque:L('Indica que a taxa é anual.','Indica que la tasa es anual.'),
      pratica:L('Ex.: 5,42% a.a. = 5,42% por ano.','Ej.: 5,42% a.a. = 5,42% por año.')},
    'pav.': {nome:L('Pavimentos','Pisos'), fonte:L('abreviação','abreviatura'),
      oque:L('Número de andares do prédio.','Número de pisos del edificio.'),
      pratica:L('Nos padrões do CUB: prédio de 8 ou de 16 pavimentos.','En los estándares del CUB: edificio de 8 o de 16 pisos.')},
    'Qtd.': {nome:L('Quantidade','Cantidad'), fonte:L('abreviação','abreviatura'),
      oque:L('Quantas vezes a parcela se repete.','Cuántas veces se repite la cuota.'),
      pratica:L('Ex.: 36 parcelas mensais.','Ej.: 36 cuotas mensuales.')},
    'ha': {nome:L('Hectare','Hectárea'), fonte:L('unidade de área','unidad de superficie'),
      oque:L('Medida de área rural: 1 hectare = 10.000 m².','Medida de superficie rural: 1 hectárea = 10.000 m².'),
      pratica:L('Usada para o tamanho da lavoura ou da fazenda.','Se usa para el tamaño del cultivo o del campo.')},
    'Padrão CUB': {nome:L('Código do padrão de obra do CUB','Código del estándar de obra del CUB'), fonte:'Sinduscon / NBR 12.721',
      oque:L('R = residencial; o número é a quantidade de pavimentos (1, 8 ou 16); N = padrão normal, A = alto padrão.','R = residencial; el número es la cantidad de pisos (1, 8 o 16); N = estándar normal, A = alto estándar.'),
      pratica:L('Ex.: R8-A = prédio de 8 pavimentos, alto padrão.','Ej.: R8-A = edificio de 8 pisos, alto estándar.')},
    'FOB': {nome:'Free On Board', fonte:L('comércio de grãos','comercio de granos'),
      oque:L('O comprador busca a soja na fazenda e paga o frete.','El comprador retira la soja en el campo y paga el flete.'),
      pratica:L('Preço FOB costuma ser menor que o CIF, porque o frete fica com o comprador.','El precio FOB suele ser menor que el CIF, porque el flete corre por cuenta del comprador.')},
    'CIF': {nome:'Cost, Insurance and Freight', fonte:L('comércio de grãos','comercio de granos'),
      oque:L('O produtor entrega a soja no armazém ou porto do comprador.','El productor entrega la soja en el depósito o puerto del comprador.'),
      pratica:L('No CIF o frete é do produtor: desconte-o para comparar com o FOB.','En el CIF el flete es del productor: descuéntelo para comparar con el FOB.')},
    'Fethab': {nome:L('Fundo Estadual de Transporte e Habitação (MT)','Fondo Estatal de Transporte y Vivienda (MT)'), fonte:'SEFAZ-MT',
      oque:L('Contribuição de Mato Grosso cobrada sobre a soja vendida.','Contribución de Mato Grosso cobrada sobre la soja vendida.'),
      pratica:L('Sai do preço da saca em MT; calculada sobre a UPF/MT.','Se descuenta del precio de la bolsa en MT; se calcula sobre la UPF/MT.')},
    'Funrural': {nome:L('Contribuição previdenciária do produtor rural','Contribución previsional del productor rural'), fonte:'LC 224/2025',
      oque:L('Contribuição sobre a receita da venda da produção rural.','Contribución sobre el ingreso por la venta de la producción rural.'),
      pratica:L('Descontada da venda da soja, junto com o Senar.','Se descuenta de la venta de la soja, junto con el Senar.')},
    'Senar': {nome:L('Serviço Nacional de Aprendizagem Rural','Servicio Nacional de Aprendizaje Rural'), fonte:L('contribuição rural','contribución rural'),
      oque:L('Pequena contribuição sobre a venda rural que financia cursos para o campo.','Pequeña contribución sobre la venta rural que financia cursos para el campo.'),
      pratica:L('Cobrada junto com o Funrural.','Se cobra junto con el Funrural.')},
    'UPF/MT': {nome:L('Unidade Padrão Fiscal de Mato Grosso','Unidad Patrón Fiscal de Mato Grosso'), fonte:'SEFAZ-MT',
      oque:L('Valor de referência que Mato Grosso usa para calcular taxas.','Valor de referencia que Mato Grosso usa para calcular tasas.'),
      pratica:L('O Fethab é um % da UPF/MT por tonelada de soja.','El Fethab es un % de la UPF/MT por tonelada de soja.')},
    'SEFAZ': {nome:L('Secretaria de Estado de Fazenda','Secretaría de Hacienda del Estado'), fonte:L('governo estadual','gobierno estatal'),
      oque:L('Órgão do estado que cuida dos impostos estaduais.','Órgano del estado que se ocupa de los impuestos estatales.'),
      pratica:L('Publica o valor da UPF/MT.','Publica el valor de la UPF/MT.')},
    'IBGE': {nome:L('Instituto Brasileiro de Geografia e Estatística','Instituto Brasileño de Geografía y Estadística'), fonte:L('governo federal','gobierno federal'),
      oque:L('Órgão oficial de estatística do Brasil: censo, população, inflação (IPCA) e mapas.','Órgano oficial de estadística de Brasil: censo, población, inflación (IPCA) y mapas.'),
      pratica:L('Os números de população das cidades vêm do IBGE.','Los números de población de las ciudades vienen del IBGE.')},
    'Sinduscon': {nome:L('Sindicato da Indústria da Construção Civil','Sindicato de la Industria de la Construcción'), fonte:L('entidade do setor','entidad del sector'),
      oque:L('Entidade das construtoras que calcula o CUB todo mês.','Entidad de las constructoras que calcula el CUB cada mes.'),
      pratica:L('O CUB/SC do site é o do Sinduscon da Grande Florianópolis.','El CUB/SC del sitio es el del Sinduscon de la Gran Florianópolis.')},
    'SGS': {nome:L('Sistema Gerenciador de Séries Temporais','Sistema Gestor de Series Temporales'), fonte:'Banco Central',
      oque:L('Base de dados pública do Banco Central com Selic, CDI, inflação e outros índices.','Base de datos pública del Banco Central con Selic, CDI, inflación y otros índices.'),
      pratica:L('O número ao lado (ex.: SGS 20772) é o código da série usada.','El número al lado (ej.: SGS 20772) es el código de la serie usada.')},
    'SICONFI': {nome:L('Sistema de Informações Contábeis e Fiscais do Setor Público','Sistema de Información Contable y Fiscal del Sector Público'), fonte:'Tesouro Nacional',
      oque:L('Onde as prefeituras declaram ao Tesouro Nacional o que arrecadam.','Donde los municipios declaran al Tesoro Nacional lo que recaudan.'),
      pratica:L('Daí vem o ITBI arrecadado por Porto Belo, dado oficial e não de anúncio.','De ahí viene el ITBI recaudado por Porto Belo, dato oficial y no de avisos.')},
    'DWV': {nome:L('Plataforma DWV','Plataforma DWV'), fonte:L('mercado imobiliário','mercado inmobiliario'),
      oque:L('Plataforma usada por construtoras e imobiliárias para vender imóveis novos.','Plataforma usada por constructoras e inmobiliarias para vender inmuebles nuevos.'),
      pratica:L('Os números de m² e vendas de Porto Belo são dela, divulgados pela imprensa.','Los números de m² y ventas de Porto Belo son de ella, divulgados por la prensa.')},
    'NSC': {nome:'NSC Total', fonte:L('imprensa','prensa'),
      oque:L('Grupo de comunicação de Santa Catarina (jornal e TV).','Grupo de comunicación de Santa Catarina (diario y TV).'),
      pratica:L('Uma das fontes que publicaram os números da DWV.','Una de las fuentes que publicaron los números de la DWV.')},
    'MTur': {nome:L('Ministério do Turismo','Ministerio de Turismo de Brasil'), fonte:L('governo federal','gobierno federal'),
      oque:L('Ministério do governo federal responsável pelo turismo.','Ministerio del gobierno federal responsable del turismo.'),
      pratica:L('Algumas fotos do site são do banco de imagens dele, de domínio público.','Algunas fotos del sitio son de su banco de imágenes, de dominio público.')},
    'LEED': {nome:'Leadership in Energy and Environmental Design', fonte:'U.S. Green Building Council',
      oque:L('Certificação internacional de construção sustentável.','Certificación internacional de construcción sustentable.'),
      pratica:L('Selo que o projeto busca por economia de água, energia e materiais.','Sello que el proyecto busca por ahorro de agua, energía y materiales.')},
    'JTA': {nome:'JTA Empreendimentos', fonte:L('incorporadora','desarrolladora'),
      oque:L('Empresa responsável pelo bairro planejado Porto Belo Lagos.','Empresa responsable del barrio planificado Porto Belo Lagos.'),
      pratica:L('É dentro desse bairro que fica o complexo esportivo da família Neymar.','Es dentro de ese barrio que está el complejo deportivo de la familia Neymar.')},
    'BR-101': {nome:L('Rodovia federal BR-101','Ruta federal BR-101'), fonte:'DNIT',
      oque:L('Principal estrada do litoral brasileiro, que liga Porto Belo, Itapema e Balneário Camboriú.','Principal ruta del litoral brasileño, que une Porto Belo, Itapema y Balneário Camboriú.'),
      pratica:L('Estar perto dela facilita o acesso ao aeroporto de Navegantes e a Florianópolis.','Estar cerca de ella facilita el acceso al aeropuerto de Navegantes y a Florianópolis.')},
    'BC': {nome:L('Balneário Camboriú','Balneário Camboriú'), fonte:L('abreviação','abreviatura'),
      oque:L('Cidade vizinha de Itapema, a mais cara do litoral de SC.','Ciudad vecina de Itapema, la más cara del litoral de SC.'),
      pratica:L('Serve de referência de preço para a região.','Sirve de referencia de precio para la región.')},
    'PB': {nome:L('Porto Belo','Porto Belo'), fonte:L('abreviação','abreviatura'),
      oque:L('Cidade da Costa Esmeralda, vizinha de Itapema.','Ciudad de la Costa Esmeralda, vecina de Itapema.'),
      pratica:L('"Média PB + Itapema" junta as duas cidades na mesma conta.','"Promedio PB + Itapema" junta las dos ciudades en la misma cuenta.')},
    'CRECI': {nome:L('Conselho Regional de Corretores de Imóveis','Consejo Regional de Corredores Inmobiliarios'), fonte:'COFECI/CRECI',
      oque:L('Registro obrigatório de quem intermedeia a venda de imóveis no Brasil.','Registro obligatorio de quien intermedia la venta de inmuebles en Brasil.'),
      pratica:L('Confira o número do CRECI de quem atende você.','Verifique el número de CRECI de quien lo atiende.')},
    'CC BY': {nome:'Creative Commons', fonte:'creativecommons.org',
      oque:L('Licença de uso de fotos: pode usar dando crédito ao autor (SA = compartilhar pela mesma licença).','Licencia de uso de fotos: se puede usar dando crédito al autor (SA = compartir con la misma licencia).'),
      pratica:L('Por isso cada foto traz o nome do fotógrafo.','Por eso cada foto lleva el nombre del fotógrafo.')},
    'Cap rate': {nome:L('Taxa de capitalização','Tasa de capitalización'), fonte:L('cálculo do simulador','cálculo del simulador'),
      oque:L('Aluguel líquido de um ano dividido pelo valor do imóvel.','Alquiler neto de un año dividido por el valor del inmueble.'),
      pratica:L('Mostra quanto o imóvel rende só com aluguel, já sem vacância, administração e despesas.','Muestra cuánto rinde el inmueble solo con alquiler, ya sin vacancia, administración y gastos.')},
    'Yield': {nome:L('Rendimento bruto do aluguel','Rendimiento bruto del alquiler'), fonte:L('cálculo do simulador','cálculo del simulador'),
      oque:L('Aluguel de um ano, antes de despesas, dividido pelo valor do imóvel.','Alquiler de un año, antes de gastos, dividido por el valor del inmueble.'),
      pratica:L('É sempre maior que o cap rate, que já desconta os custos.','Siempre es mayor que el cap rate, que ya descuenta los costos.')},
    'hedge': {nome:L('Proteção','Cobertura'), fonte:L('conceito','concepto'),
      oque:L('Investimento que protege o patrimônio contra uma perda (inflação, câmbio, preço).','Inversión que protege el patrimonio contra una pérdida (inflación, tipo de cambio, precio).'),
      pratica:L('Aqui: imóvel como reserva de valor para quem vende soja.','Aquí: el inmueble como reserva de valor para quien vende soja.')},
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
  // siglas dos estados (tabelas da soja, "Cidade/UF", "Lei SC")
  const UF = {AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins'};
  for(const [k,n] of Object.entries(UF)) GLOSS['UF:'+k] = {nome:n, fonte:'IBGE', rotulo:k,
    oque:L(`Sigla do estado de ${n}.`,`Sigla del estado de ${n} (Brasil).`),
    pratica:L('Nas tabelas e nomes de cidade, indica o estado.','En las tablas y nombres de ciudad, indica el estado.')};
  const UFS = Object.keys(UF).join('|');
  // apelidos -> chave
  const ALIAS = {'CUB':'CUB/SC','cub':'CUB/SC','SELIC':'Selic','Fipezap':'FipeZap','FIPEZAP':'FipeZap','Holding':'holding','custo de oportunidade':'Custo de oportunidade','Custo de Oportunidade':'Custo de oportunidade','saca de 60 kg':'Saca 60 kg','saca 60 kg':'Saca 60 kg','Saca 60kg':'Saca 60 kg','saca 60kg':'Saca 60 kg','sc':'Saca 60 kg','FipeZAP':'FipeZap','Cant.':'Qtd.','CC BY-SA':'CC BY','Cap Rate':'Cap rate','cap rate':'Cap rate','Hedge':'hedge','SINDUSCON':'Sinduscon','A.A.':'a.a.'};
  const chave = t => GLOSS[t] ? t : ALIAS[t] || (/^R(1|8|16)-[NA]$/.test(t) ? 'Padrão CUB' : null) || (UF[t] ? 'UF:'+t : null);
  // ordem importa: termos compostos primeiro (CUB/SC antes de SC, UPF/MT antes de MT)
  const RX = new RegExp('(CUB\\/SC|IGP-M|IVG-R|UPF\\/MT|PIS\\/COFINS|IBS\\/CBS|BR-101|CC BY(?:-SA)?|FipeZAP|FipeZap|Fipezap|Custo de [Oo]portunidade|custo de oportunidade|[Ss]aca (?:de )?60 ?kg|[Cc]ap [Rr]ate'
    + '|\\b(?:CUB|IPCA|CDI|CDB|Selic|SELIC|INCC|PTAX|VGV|ROI|TIR|ITBI|ITCMD|IPTU|IRPJ|CSLL|CET|SAC|IR|TR|PF|LC|FOB|CIF|IBGE|SGS|SICONFI|SEFAZ|DWV|NSC|MTur|LEED|JTA|CRECI|Fethab|Funrural|Senar|Sinduscon|SINDUSCON|Focus|Copom|Yield|[Hh]olding|[Hh]edge|R(?:1|8|16)-[NA])\\b'
    + '|\\ba\\.a\\.|\\bA\\.A\\.|\\bpav\\.|\\bQtd\\.|\\bCant\\.|(?<=\\/)sc\\b|(?<=\\d )ha\\b|\\bBC\\b|PB(?= \\+ Itapema)'
    + '|\\b(?:SC|MT)\\b|(?<=[\\/-])(?:' + UFS + ')\\b|(?<=\\b(?:Lei|Ley) )(?:' + UFS + ')\\b|^(?:' + UFS + ')$)', 'g');
  // conjunto (antes era texto: 'P' casava com SCRIPT/PRE e todo parágrafo ficava sem glossário)
  const PULA = new Set('SCRIPT,STYLE,NOSCRIPT,TEXTAREA,INPUT,SELECT,OPTION,BUTTON,A,CANVAS,SVG,TITLE,ABBR,CODE,PRE,H1'.split(','));
  const PULA_SEL = '.glo-pop,#glo-drawer,.glo-btn,#aprModo,[contenteditable],.no-glo,nav,.tabs,.nav4,#bloqueio';

  // 12/12/2026: menos "ver significado". Cada termo ganha o botão só na 1ª vez em cada bloco (seção, painel, cartão),
  // e siglas de estado (SC, MT...), unidades (sc, ha, a.a.) e créditos não ganham botão (continuam na legenda do Glossário).
  const SEM_BOTAO = new Set(['Saca 60 kg','a.a.','Qtd.','pav.','CC BY','BR-101','ha']);
  const bloco = el => el.closest('section,.panel,.sfc-cena,article,.proj-agro,.kpis,.tres-col,.gav-item,.pp') || document.body;
  // olha o que já está na página (o bloco pode ser redesenhado: aí o botão volta na 1ª ocorrência nova)
  const marcadosAgora = new Map();
  function jaTem(el, k){ const b = bloco(el); let st = marcadosAgora.get(b);
    if(!st){ st = new Set([...b.querySelectorAll('abbr.glo')].map(x => x.dataset.g)); marcadosAgora.set(b, st); }
    if(st.has(k)) return true; st.add(k); return false; }
  function marcar(raiz){
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {acceptNode(n){
      const p = n.parentElement; if(!p || !n.nodeValue || n.nodeValue.length < 2) return NodeFilter.FILTER_REJECT;
      if(PULA.has(p.tagName) || p.closest(PULA_SEL) || p.closest('a,button,select,abbr,svg')) return NodeFilter.FILTER_REJECT;
      RX.lastIndex = 0; return RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }});
    const nos = []; while(w.nextNode()) nos.push(w.currentNode);
    marcadosAgora.clear();
    for(const n of nos){
      const s = n.nodeValue, frag = document.createDocumentFragment(); let i = 0; RX.lastIndex = 0; let m;
      while((m = RX.exec(s))){
        // "PB" só é Porto Belo em "PB + Itapema"; sozinho (tabela da soja) é a Paraíba
        const k = (m[0] === 'PB' && !s.startsWith(' + Itapema', m.index + 2)) ? 'UF:PB' : chave(m[0].replace(/^saca (?:de )?60 ?kg$/i,'Saca 60 kg').replace(/^custo de oportunidade$/i,'Custo de oportunidade'));
        if(!k || k.startsWith('UF:') || SEM_BOTAO.has(k) || m[0] === 'sc' || jaTem(n.parentElement, k)) continue;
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
    pop.innerHTML = `<div class="glo-k">${g.rotulo || el.dataset.g}</div><div class="glo-n">${g.nome}</div><p>${g.oque}</p><p class="glo-p"><b>${L('Na prática','En la práctica')}:</b> ${g.pratica}</p><div class="glo-f">${L('Fonte','Fuente')}: ${g.fonte}</div>`;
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
        <dl>${Object.entries(GLOSS).map(([k,g])=>`<div class="glo-it" data-t="${((g.rotulo||k)+' '+g.nome).toLowerCase()}"><dt>${g.rotulo||k} <span>${g.nome}</span></dt><dd>${g.oque}<br><b>${L('Na prática','En la práctica')}:</b> ${g.pratica}<em>${L('Fonte','Fuente')}: ${g.fonte}</em></dd></div>`).join('')}</dl>`;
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
      // no máximo a cada 300 ms, mesmo com animação mudando o texto sem parar (antes a espera podia não acabar)
      if(t) return; t = setTimeout(() => { t = null; ocupado = true; try{ marcar(document.body); } finally { setTimeout(()=>{ ocupado = false; }, 0); } }, 300);
    }).observe(document.body, {childList:true, subtree:true});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(iniciar, 400)); else setTimeout(iniciar, 400);
})();
