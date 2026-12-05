/* CONFIGURAÇÃO DO RASTREIO E DO BANCO DE LEADS. Edite só aqui.
   Deixe '' (vazio) para manter DESLIGADO. Nada é carregado nem enviado enquanto estiver vazio.

   Etapa 1 · medição de anúncios
   - metaPixel: o número do Pixel, no Gerenciador de Eventos da Meta (só números, ex.: '123456789012345').
   - googleTag: o ID do Google Analytics 4 ou do Google Ads (ex.: 'G-ABC123XYZ' ou 'AW-123456789').
   Mesmo ligado, o Pixel só carrega depois que o visitante aceita o aviso de cookies (LGPD).
   Os eventos nunca levam nome, WhatsApp, e-mail, faixa de valor, perfil nem nome de campanha:
   só o tipo do evento, a fonte (meta/google) e a praça.

   Etapa 2 · gravar o lead antes do WhatsApp (Supabase)
   - apiLeads: endereço da função "leads" (ex.: 'https://abcdefgh.supabase.co/functions/v1/leads').
   - chavePublica: a chave PUBLICÁVEL do projeto (começa com 'sb_publishable_'). Nunca a secreta.
   Com os dois preenchidos, o formulário grava o lead (só com a autorização marcada) e abre o WhatsApp como hoje.
   Se o servidor falhar, o visitante não percebe: o WhatsApp abre do mesmo jeito. */
window.RASTREIO_CONFIG = {
  metaPixel: '',
  googleTag: '',
  apiLeads: '',
  chavePublica: ''
};
