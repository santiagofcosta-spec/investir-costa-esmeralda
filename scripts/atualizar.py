"""Atualiza dados/dados.json e dados/dados.js com Banco Central, FipeZap e CUB/SC.

Roda sozinho pelo GitHub Actions (.github/workflows/atualizar.yml).
Cada fonte é independente: se uma falhar, as outras seguem e o dado antigo é mantido.
Uso local:  python scripts/atualizar.py
"""
import datetime as dt
import io
import json
import re
import sys
import unicodedata
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ARQ_JSON = RAIZ / "dados" / "dados.json"
ARQ_JS = RAIZ / "dados" / "dados.js"
ARQ_REFS = RAIZ / "dados" / "referencias.json"
ARQ_REFS_JS = RAIZ / "dados" / "referencias.js"
UA = {"User-Agent": "Mozilla/5.0 (atualizador-calculadora)"}
HOJE = dt.date.today()
log = []



def nome_cidade(n):
    """12/12/2026: o Grão Direto escreve "Lambari d Oeste"; o nome oficial é "Lambari D'Oeste"."""
    if not n:
        return n
    n = re.sub(r"\b[dD] (?=[A-ZÁÉÍÓÚÂÊÔ])", "D'", n)
    # cada palavra com maiúscula, menos de/da/do/das/dos/e ("Nova Monte verde" -> "Nova Monte Verde")
    return re.sub(r"(^|\s)([a-zà-ú])([a-zà-ú]*)", lambda m: m.group(0) if (m.group(2) + m.group(3)) in ("de", "da", "do", "das", "dos", "e") else m.group(1) + m.group(2).upper() + m.group(3), n)

def baixar(url, timeout=60, tentativas=3):
    """Baixa sem cache. Repete em 304 (cache de proxy) e erros 5xx/rede."""
    import time
    import urllib.error
    cab = {**UA, "Cache-Control": "no-cache", "Pragma": "no-cache"}
    for i in range(tentativas):
        sep = "&" if "?" in url else "?"
        req = urllib.request.Request(f"{url}{sep}_={int(time.time() * 1000)}" if "bcb.gov.br" in url else url, headers=cab)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                corpo = r.read()
                if corpo[:2] == bytes([0x1F, 0x8B]):  # resposta compactada (gzip)
                    import gzip
                    corpo = gzip.decompress(corpo)
                return corpo
        except urllib.error.HTTPError as e:
            bloqueio = e.code == 403 and "graodireto" in url  # Grão Direto bloqueia por alguns minutos quando vê pedidos demais
            if (e.code not in (304, 429, 500, 502, 503, 504) and not bloqueio) or i == tentativas - 1:
                raise
            if bloqueio or e.code == 429:
                time.sleep(90 * (i + 1))
                continue
        except urllib.error.URLError:
            if i == tentativas - 1:
                raise
        time.sleep(3 * (i + 1))


def num_br(s):
    return float(s.replace(".", "").replace(",", ".").replace("%", "").replace("+", ""))


def sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()


# ---------------------------------------------------------------- Boletim Focus (expectativa do mercado, Banco Central)
FOCUS_URL = ("https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais"
             "?$top=40&$orderby=Data%20desc&$format=json&$select=Indicador,Data,DataReferencia,Mediana,numeroRespondentes"
             "&$filter=(Indicador%20eq%20'Selic'%20or%20Indicador%20eq%20'IPCA')%20and%20baseCalculo%20eq%200")


def atualizar_focus(d):
    """Mediana do mercado para a Selic e o IPCA de fim de ano (este ano e os próximos), da última pesquisa Focus.
    Só informativo nos cenários: nenhuma conta do site muda por causa disso."""
    linhas = json.loads(baixar(FOCUS_URL, timeout=40))["value"]
    if not linhas:
        raise RuntimeError("Focus sem dados")
    ultima = max(l["Data"] for l in linhas)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(ultima)):
        raise RuntimeError(f"Focus: data fora do formato: {ultima!r}")
    out = {"data": ultima, "fonte": "Boletim Focus · Banco Central (mediana do mercado)", "selic": {}, "ipca": {}}
    for l in linhas:
        if l["Data"] != ultima:
            continue
        ano, v = str(l["DataReferencia"]), float(l["Mediana"])
        if not ano.isdigit() or int(ano) < HOJE.year:
            continue
        chave = "selic" if l["Indicador"] == "Selic" else "ipca"
        lim = (2, 30) if chave == "selic" else (-2, 20)   # trava contra número absurdo
        if not lim[0] <= v <= lim[1]:
            raise RuntimeError(f"Focus {chave} {ano} fora da faixa: {v}")
        out[chave][ano] = round(v, 2)
    if len(out["selic"]) < 2:
        raise RuntimeError("Focus: menos de 2 anos de Selic")
    d["focus"] = out
    log.append(f"Focus: pesquisa de {ultima} · Selic " + " · ".join(f"{a}: {v}%" for a, v in sorted(out['selic'].items())))


# ---------------------------------------------------------------- Banco Central
def atualizar_bcb(d):
    series = {"selic": 4189, "cdi": 4391, "ipca": 433, "igpm": 189, "incc": 192, "ivgr": 21340, "usd": 3698}
    inicio = "2016-01"
    brutos = {}
    for nome, cod in series.items():
        url = f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{cod}/dados?formato=json&dataInicial=01/01/2016"
        brutos[nome] = {}
        for r in json.loads(baixar(url)):
            dd, mm, aa = r["data"].split("/")
            brutos[nome][f"{aa}-{mm}"] = float(r["valor"])
    # mês corrente ainda incompleto no CDI/Selic: descarta
    atual = f"{HOJE.year}-{HOJE.month:02d}"
    for k in ("cdi", "selic"):
        brutos[k].pop(atual, None)
    fim = max(max(v) for v in brutos.values())
    meses, (a, m) = [], (2016, 1)
    while f"{a}-{m:02d}" <= fim:
        meses.append(f"{a}-{m:02d}")
        m += 1
        if m > 12:
            a, m = a + 1, 1
    def ultimo(cod):
        # "ultimos/1" às vezes volta 304 vazio no BCB; pega 5 e escolhe a data mais recente
        rs = json.loads(baixar(f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{cod}/dados/ultimos/5?formato=json"))
        return float(max(rs, key=lambda r: r["data"][6:] + r["data"][3:5] + r["data"][:2])["valor"])
    poup = [float(r["valor"]) for r in json.loads(baixar("https://api.bcb.gov.br/dados/serie/bcdata.sgs.195/dados/ultimos/20?formato=json"))]
    d["bcb"] = {
        "start": inicio,
        "series": {k: [v.get(mm) for mm in meses] for k, v in brutos.items()},
        "poup_m": sum(poup) / len(poup),
        "selicMeta": ultimo(432),
        "cdiAA": ultimo(4389),
    }
    log.append(f"Banco Central: ok até {fim}, Selic {d['bcb']['selicMeta']}%")


# ---------------------------------------------------------------- FipeZap
CIDADES = {"itapema": "Itapema SC", "bc": "Balneário Camboriú SC", "floripa": "Florianópolis SC"}
PCT = r"([+-]?\s?\d+,\d+%|0,00%)"


def ler_fipezap(texto):
    """Linhas: 'Itapema SC -0,71% -0,41% +2,50% +3,48% 15.232' = mês, mês anterior, no ano, 12 meses, R$/m²."""
    out = {}
    linhas = texto.splitlines()
    alvos = dict(CIDADES)
    for chave, rotulo in alvos.items():
        rx = re.compile(r"^" + re.escape(rotulo) + r"\s+" + r"\s+".join([PCT] * 4) + r"\s+(\d{1,2}\.\d{3})\s*$")
        for ln in linhas:
            m = rx.match(ln.strip())
            if m:
                g = [x.replace(" ", "") for x in m.groups()]
                out[chave] = [int(g[4].replace(".", "")), num_br(g[2]), num_br(g[3])]
                break
    rx = re.compile(r"^Índice FipeZAP\+?\s+" + r"\s+".join([PCT] * 4) + r"\s+(\d{1,2}\.\d{3})\s*$")
    for ln in linhas:
        m = rx.match(ln.strip())
        if m:
            g = [x.replace(" ", "") for x in m.groups()]
            out["brasil"] = [int(g[4].replace(".", "")), num_br(g[2]), num_br(g[3])]
            break
    return out


def atualizar_fipezap(d):
    from pypdf import PdfReader
    fz = d["fipezap"]
    ref = HOJE.replace(day=1)
    for _ in range(4):
        ref = (ref - dt.timedelta(days=1)).replace(day=1) if _ else ref
        chave = f"{ref.year}-{ref.month:02d}"
        if chave <= fz["ultimo"]["mes"]:
            break
        pdf = None
        for suf in ("residencial-venda", "residencial-venda-pub", "residencial-venda-publico"):
            try:
                b = baixar(f"https://downloads.fipe.org.br/indices/fipezap/fipezap-{ref.year}{ref.month:02d}-{suf}.pdf")
                if b[:4] == b"%PDF":
                    pdf = b
                    break
            except Exception:
                pass
        if not pdf:
            continue
        texto = "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(pdf)).pages)
        valores = ler_fipezap(texto)
        if "itapema" not in valores:
            log.append(f"FipeZap {chave}: PDF baixado mas Itapema não encontrada, mantendo dado antigo")
            return
        novo = {"mes": chave, **valores}
        fz["ultimo"] = novo
        if ref.month == 12 and not any(p["mes"] == chave for p in fz["pontos"]):
            fz["pontos"].append(novo)
        log.append(f"FipeZap {chave}: " + ", ".join(f"{k} {v[0]}" for k, v in valores.items()))
        return
    log.append(f"FipeZap: nada novo (último {fz['ultimo']['mes']})")


# ---------------------------------------------------------------- CUB/SC
MESES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]


def atualizar_cub(d):
    html = baixar("https://sinduscon-fpolis.org.br/").decode("utf-8", "ignore")
    txt = sem_acento(re.sub(r"<[^>]+>", " ", html))
    txt = " ".join(txt.split())
    # a série usa o MÊS DE USO como chave (ex.: "2026-12" = dados de nov/2026, para ser usado em dez/2026)
    # formato atual da página inicial (desde ~nov/2026): "para ser usado em: dezembro/2026 ... residencial medio r$3.195,36"
    m = re.search(r"para ser usado em:? ([a-z]+)/(\d{4}).{0,400}?residencial medio r\$ ?(\d\.\d{3},\d{2})", txt.lower())
    if m and m.group(1) in MESES:
        valor, mes, ano = num_br(m.group(3)), MESES.index(m.group(1)) + 1, int(m.group(2))
        v12 = None
    else:   # formato antigo das notícias: "residencial médio de Santa Catarina chega a R$ X em <mês>"
        m = re.search(r"residencial medio de santa catarina (?:chega a|fica em|e de|atinge|alcanca|sobe para|cai para) r\$ ?(\d\.\d{3},\d{2}) em ([a-z]+)", txt)
        if not m or m.group(2) not in MESES:
            raise RuntimeError("texto do CUB médio não encontrado no site do Sinduscon (o formato da página mudou?)")
        valor, mes = num_br(m.group(1)), MESES.index(m.group(2)) + 1
        ano = HOJE.year if mes <= HOJE.month + 1 else HOJE.year - 1
        v12 = re.search(r"(\d+,\d+)% em 12 meses", txt[m.start() - 300 : m.end() + 400])
    chave = f"{ano}-{mes:02d}"
    serie = dict(map(tuple, d["cub"]["serie"]))
    ant = serie.get(max(k for k in serie if k < chave)) if any(k < chave for k in serie) else None
    if not 1500 < valor < 9000 or (ant and abs(valor / ant - 1) > 0.05):
        raise RuntimeError(f"CUB médio {chave} R$ {valor:.2f} fora do esperado (anterior R$ {ant}); mantendo dado antigo")
    serie[chave] = valor
    d["cub"]["serie"] = [[k, serie[k]] for k in sorted(serie)]
    if chave == max(serie):
        a, mm = divmod(ano * 12 + mes - 1 - 12, 12)
        k12 = f"{a}-{mm + 1:02d}"
        if v12:
            d["cub"]["v12m"] = num_br(v12.group(1))
        elif k12 in serie:
            d["cub"]["v12m"] = round((valor / serie[k12] - 1) * 100, 2)
    log.append(f"CUB {chave}: R$ {valor:.2f} (12 meses: {d['cub']['v12m']}%)")


# CUB/SC por padrão (R1/R8/R16, normal e alto): PDF oficial "Tabela do CUB/m²" do Sinduscon Grande Florianópolis,
# gerado pelo portal nacional da CBIC (cub.org.br). O mês pedido é o mês de USO (ex.: tabela de uso em nov/2026 =
# dados de out/2026). Tenta o mês de uso seguinte e o atual; grava só se os números passarem na conferência.
# O portal só existe em http (sem https, testado 03/12/2026): por isso o robô só aceita resposta do próprio
# cub.org.br e confere mês, layout, faixa de valores e variação contra a tabela anterior antes de gravar.
CUB_CBIC = "http://www.cub.org.br/cub-m2-estadual/SC/"
CUB_DESCR = {"R1-N": "Casa térrea, padrão normal", "R8-N": "Prédio 8 pav., padrão normal", "R16-N": "Prédio 16 pav., padrão normal",
             "R1-A": "Casa, alto padrão", "R8-A": "Prédio 8 pav., alto padrão", "R16-A": "Prédio 16 pav., alto padrão"}
# ordem dos 11 valores residenciais no PDF (três colunas: baixo | normal | alto, lidas linha a linha)
CUB_ORDEM = ["R1-B", "R1-N", "R1-A", "PP4-B", "PP4-N", "R8-A", "R8-B", "R8-N", "R16-A", "PIS", "R16-N"]
CUB_ROT = ["R-1", "R-1", "R-1", "PP-4", "PP-4", "R-8", "R-8", "R-8", "R-16", "PIS", "R-16"]


def cub_pdf(mes_uso):
    import http.cookiejar
    import urllib.parse
    from pypdf import PdfReader
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    op.addheaders = list(UA.items())
    r = op.open(CUB_CBIC, timeout=60)
    if urllib.parse.urlsplit(r.geturl()).hostname != "www.cub.org.br":
        raise RuntimeError(f"CUB: resposta veio de outro endereço ({r.geturl()})")
    html = r.read().decode("utf-8", "ignore")
    tok = re.search(r"name='csrfmiddlewaretoken' value='([^']+)'", html).group(1)
    form = {"csrfmiddlewaretoken": tok, "uf": "SC", "sinduscon": "26", "relatorio": "tabela-cub-m2", "ano": str(mes_uso.year),
            "ano_i": str(mes_uso.year), "ano_f": str(mes_uso.year), "mes": str(mes_uso.month),
            "desoneracao": "sem-desoneracao", "variacao": "com-variacao", "cimento": "", "projeto": ""}
    req = urllib.request.Request(CUB_CBIC, data=urllib.parse.urlencode(form).encode(), headers={"Referer": CUB_CBIC})
    r = op.open(req, timeout=90)
    if urllib.parse.urlsplit(r.geturl()).hostname != "www.cub.org.br":
        raise RuntimeError(f"CUB: resposta veio de outro endereço ({r.geturl()})")
    pdf = r.read()
    if pdf[:5] != b"%PDF-":
        return None
    return "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(pdf)).pages)


def ler_cub_padroes(txt, mes_uso):
    """devolve (ref, {codigo: valor}) ou None se o PDF não for do mês pedido ou os números não fizerem sentido."""
    t = sem_acento(txt).lower()
    m = re.search(r"dados de ([a-z]+)/(\d{4}), para ser usado em ([a-z]+)/(\d{4})", t)
    if not m or m.group(3) not in MESES or (int(m.group(4)), MESES.index(m.group(3)) + 1) != (mes_uso.year, mes_uso.month):
        return None
    res = txt[txt.upper().find("RESIDENCIA"):]
    pares = re.findall(r"([A-Z][A-Z0-9-]*[0-9A-Z])\s*\n\s*(\d\.\d{3},\d{2})", res)[:len(CUB_ORDEM)]
    if [c for c, _ in pares] != CUB_ROT:
        raise RuntimeError(f"layout do PDF do CUB mudou: {[c for c, _ in pares]}")
    v = {cod: num_br(val) for cod, (_, val) in zip(CUB_ORDEM, pares)}
    if not all(1500 < v[k] < 9000 for k in CUB_DESCR) or not all(v[f"{x}-A"] > v[f"{x}-N"] for x in ("R1", "R8", "R16")):
        raise RuntimeError(f"valores do CUB fora do esperado: {v}")
    mes_d = m.group(1)
    return f"{mes_d}/{m.group(2)} (uso {m.group(3)[:3]}/{m.group(4)})".replace("marco", "março"), v


def atualizar_cub_padroes(d):
    atual = d["cub"].get("padroes", {})
    seguinte = (HOJE.replace(day=1) + dt.timedelta(days=32)).replace(day=1)
    for mes_uso in (seguinte, HOJE.replace(day=1)):
        txt = cub_pdf(mes_uso)
        lido = txt and ler_cub_padroes(txt, mes_uso)
        if not lido:
            continue
        ref, v = lido
        if ref == atual.get("ref"):
            log.append(f"CUB por padrão: nada novo ({ref})"); return
        antigos = {k: x for k, _, x in atual.get("itens", [])}
        fora = [k for k in CUB_DESCR if k in antigos and abs(v[k] / antigos[k] - 1) > 0.10]
        if fora:   # o CUB anda menos de 1% ao mês: salto grande = erro de leitura ou resposta adulterada
            raise RuntimeError(f"CUB por padrão {ref}: variação acima de 10% em {fora}; mantendo {atual.get('ref')}")
        d["cub"]["padroes"] = {"ref": ref, "uso": mes_uso.strftime("%Y-%m"), "fonte": "Sinduscon Grande Florianópolis (via CBIC)",
                               "itens": [[k, CUB_DESCR[k], v[k]] for k in CUB_DESCR]}
        log.append(f"CUB por padrão {ref}: R8-A R$ {v['R8-A']:.2f}, R16-A R$ {v['R16-A']:.2f}")
        return
    log.append(f"CUB por padrão: tabela nova ainda não saiu, mantendo {atual.get('ref')}")


# ---------------------------------------------------------------- Soja (Grão Direto)
GD = "https://www.graodireto.com.br"


def gd_dados(caminho):
    """Lê os dados estruturados (__NEXT_DATA__) de uma página pública do Grão Direto."""
    html = baixar(GD + caminho).decode("utf-8", "ignore")
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        raise RuntimeError(f"dados não encontrados em {caminho}")
    return json.loads(m.group(1))["props"]["pageProps"]


UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"]


def slug_gd(nome):
    s = "".join(c for c in unicodedata.normalize("NFD", nome) if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def municipios_ibge():
    """Todos os municípios com UF e mesorregião (IBGE), em formato compacto: {uf: [[nome, idx_meso], ...]}."""
    dados = json.loads(baixar("https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado", timeout=120))
    mesos, por_uf = [], {}
    for m in dados:
        meso = m["mesorregiao-nome"]
        if meso not in mesos:
            mesos.append(meso)
        por_uf.setdefault(m["UF-sigla"], []).append([m["municipio-nome"], mesos.index(meso)])
    for uf in por_uf:
        por_uf[uf].sort(key=lambda x: slug_gd(x[0]))
    return {"mesos": mesos, "uf": por_uf}


CIDADES_SOJA = [  # (uf, slug) fixas, sempre consultadas e mostradas primeiro
    ("mt", "comodoro"), ("mt", "campos-de-julio"), ("mt", "sapezal"), ("mt", "campo-novo-do-parecis"),
    ("mt", "diamantino"), ("mt", "nova-mutum"), ("mt", "lucas-do-rio-verde"), ("mt", "sorriso"), ("mt", "sinop"),
    ("mt", "querencia"), ("mt", "primavera-do-leste"), ("mt", "rondonopolis"),
    ("ro", "vilhena"), ("ro", "cerejeiras"), ("ro", "cabixi"), ("ro", "chupinguaia"), ("ro", "corumbiara"),
]
# Além das fixas, o robô acompanha toda cidade onde já viu comprador com oferta (soja["acompanhar"]).
# A lista começou com uma varredura dos 5.571 municípios e cresce sozinha: cada página de cidade do
# Grão Direto mostra também ofertas das cidades vizinhas, e toda cidade nova que aparece entra na lista.
# Cidade sem nenhuma oferta local há mais de DIAS_SEM_OFERTA dias sai da lista (os dados guardados ficam).
DIAS_SEM_OFERTA = 120
# Varredura aos poucos do Brasil todo: dados/soja_sementes.json tem 1 município por microrregião (estados
# agrícolas) ou mesorregião (demais). Cada rodada visita SEMENTES_POR_RODADA delas, em rodízio; o que aparecer
# com comprador entra em soja["acompanhar"] e passa a ser consultado todo dia.
ARQ_SEMENTES = RAIZ / "dados" / "soja_sementes.json"
SEMENTES_POR_RODADA = 20


def gd_ofertas(pp):
    """Ofertas de compra (preço que os compradores pagam), disponível e entrega futura."""
    out = []
    for grupo in pp.get("offers", {}).get("purchase", {}).get("data", []):
        for o in grupo.get("offers", []):
            if not o.get("price"):
                continue
            cf = o.get("offerPriceWithFreight")
            out.append({
                "cidade": nome_cidade(o.get("cityName")), "uf": o.get("state"), "preco": round(float(o["price"]), 2),
                "comFrete": round(float(cf), 2) if cf else None,
                "entrega": o.get("futureModalityDate") or None, "fob": bool(o.get("priceReferenceIsFob", 1)),
                "atualizado": (o.get("updatedAt") or "")[:16],
            })
    return out


def atualizar_ultimas(c, dia):
    """Última oferta vista por mês de entrega. Se há ofertas no ar para o mês, guarda a melhor delas;
    se não há, mantém a última registrada (que saiu do Grão Direto)."""
    ult = c.setdefault("ultimas", {})
    hoje = {}
    for o in c.get("ofertas", []):
        k = o["entrega"][:7] if o.get("entrega") else "disp"
        if k not in hoje or o["preco"] > hoje[k]["preco"]:
            hoje[k] = {"preco": o["preco"], "cidade": o["cidade"], "uf": o["uf"], "fob": o["fob"], "visto": dia}
    ult.update(hoje)
    mes = dia[:7]
    for k in [k for k in ult if k != "disp" and k < mes]:  # entrega já passou
        del ult[k]


def atualizar_soja(d):
    import time
    s = d.setdefault("soja", {})
    hoje = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None) - dt.timedelta(hours=3)  # horário de Brasília
    dia = hoje.strftime("%Y-%m-%d")
    pp = gd_dados("/precos/soja/")
    regioes = [{"nome": r["description"], "valor": r["value"], "var": r.get("variation"), "data": r.get("updatedAt"),
                "pontos": r.get("chartPoints") or []}
               for r in pp["tableData"]["physicalMarket"] if (r.get("name") or "").lower() == "soja"]
    if len(regioes) < 5:
        raise RuntimeError("tabela de regiões veio incompleta")
    s["regioes"] = regioes
    cidades = s.setdefault("cidades", {})
    # migra o formato antigo (só Comodoro e Vilhena)
    if "comodoro" in s and isinstance(s["comodoro"], dict) and "serie" in s["comodoro"]:
        cidades.setdefault("comodoro", {})["serie"] = s.pop("comodoro")["serie"]
    if "vilhena" in s and isinstance(s["vilhena"], dict) and "historico" in s["vilhena"]:
        cidades.setdefault("vilhena", {})["historico"] = s.pop("vilhena")["historico"]
    acomp = s.setdefault("acompanhar", {})  # "uf|slug": último dia com oferta local
    fixas = {f"{uf}|{slug}" for uf, slug in CIDADES_SOJA}
    limite = (hoje - dt.timedelta(days=DIAS_SEM_OFERTA)).strftime("%Y-%m-%d")
    for k in [k for k, v in acomp.items() if v < limite and k not in fixas]:
        del acomp[k]
    fila = list(CIDADES_SOJA) + sorted(tuple(k.split("|")) for k in acomp if k not in fixas)
    vistos = set(fixas) | set(acomp)
    ok, novas, falhas = 0, 0, 0
    while fila:
        uf, slug = fila.pop(0)
        if falhas >= 3:  # bloqueado mesmo depois das pausas: para aqui e mantém os dados de ontem das demais
            log.append(f"Soja: Grão Direto bloqueou; {len(fila) + 1} cidades ficaram com os dados anteriores")
            break
        try:
            pc = gd_dados(f"/ofertas/soja/{uf}/{slug}/")
            falhas = 0
        except Exception as e:  # uma cidade fora do ar não derruba as outras
            log.append(f"Soja {slug}: {e}")
            falhas += getattr(e, "code", None) != 404
            if getattr(e, "code", None) == 404 and f"{uf}|{slug}" not in fixas:
                acomp.pop(f"{uf}|{slug}", None)  # página não existe com esse nome
            continue
        # fixas mantêm a chave antiga (só o nome); as demais levam a UF, pois há nomes repetidos entre estados
        c = cidades.setdefault(slug if f"{uf}|{slug}" in fixas else f"{uf}-{slug}", {})
        c["nome"], c["uf"] = nome_cidade(pc["city"]["name"]), pc["city"]["state"]
        serie = dict(map(tuple, c.get("serie", [])))
        for q in pc.get("formattedQuotationIntraDayValues") or []:
            v = re.search(r"(\d+[.,]\d+)", q["value"].replace(".", "").replace(",", "."))
            dd, mm, aa = q["createdAt"].split("/")
            if v:
                serie[f"{aa}-{mm}-{dd}"] = float(v.group(1))
            m = re.search(r"\(([^)]+)\)", q.get("region") or "")
            if m:
                c["regiao"] = m.group(1)
        c["serie"] = [[k, serie[k]] for k in sorted(serie)][-600:]
        c["ofertas"] = gd_ofertas(pc)
        atualizar_ultimas(c, dia)
        locais = [o["preco"] for o in c["ofertas"] if o["cidade"] == c["nome"]]
        hist = {h[0]: h for h in c.get("historico", [])}
        if locais:
            hist[dia] = [dia, min(locais), round(sum(locais) / len(locais), 2), max(locais), len(locais)]
        c["historico"] = [hist[k] for k in sorted(hist)][-600:]
        fixa = [x[1] for x in CIDADES_SOJA]
        c["slug"], c["ordem"] = slug, fixa.index(slug) if slug in fixa else 99
        if locais:
            acomp[f"{uf}|{slug}"] = dia
        for o in c["ofertas"]:  # cidade vizinha com comprador que ainda não está na lista
            if not (o.get("cidade") and o.get("uf")):
                continue
            k = f"{o['uf'].lower()}|{slug_gd(o['cidade'])}"
            if k not in vistos:
                vistos.add(k)
                acomp[k] = dia
                fila.append(tuple(k.split("|")))
                novas += 1
        ok += 1
        time.sleep(4)  # educação com o site (pedidos rápidos demais levam bloqueio 403)
    if ok == 0:
        raise RuntimeError("nenhuma cidade carregou")
    # Brasil todo: página de cada estado traz cotações de regiões e de cidades
    estados = s.setdefault("estados", {})
    hc = s.setdefault("historicoCidades", {})
    ne = 0
    for uf in UFS:
        try:
            pe = gd_dados(f"/ofertas/soja/{uf.lower()}/")
        except Exception as e:
            log.append(f"Soja estado {uf}: {e}")
            continue
        ap = pe.get("averagePrices") or {}
        def lista(chave):
            out = []
            for r in (ap.get(chave) or {}).get("prices") or []:
                out.append({"nome": r.get("locationName"), "preco": round(float(r["price"]), 2), "var": r.get("variation"),
                            "data": (r.get("date") or "")[:10], "tipo": r.get("productName")})
            return out
        estados[uf] = {"nome": (pe.get("templateValues") or {}).get("state") or uf, "regioes": lista("regions"), "cidades": lista("cities")}
        for c in estados[uf]["cidades"]:
            k = f"{uf}|{c['nome']}"
            h = dict(map(tuple, hc.get(k, [])))
            if c["data"]:
                h[c["data"]] = c["preco"]
            hc[k] = [[x, h[x]] for x in sorted(h)][-180:]
        ne += 1
        time.sleep(4)
    # varredura em rodízio (por último: se o Grão Direto bloquear aqui, o resto já foi salvo)
    try:
        sementes = json.loads(ARQ_SEMENTES.read_text(encoding="utf-8"))
    except Exception:
        sementes = []
    if sementes:
        vz = s.setdefault("varredura", {"pos": 0, "voltas": 0})
        visitadas, achou, falhas = 0, 0, 0
        while visitadas < SEMENTES_POR_RODADA and falhas < 2:
            uf, slug = sementes[vz["pos"] % len(sementes)]
            vz["pos"] += 1
            if vz["pos"] % len(sementes) == 0:
                vz["voltas"] += 1
            visitadas += 1
            if f"{uf}|{slug}" in vistos:
                continue
            try:
                pc = gd_dados(f"/ofertas/soja/{uf}/{slug}/")
                falhas = 0
            except Exception as e:
                falhas += getattr(e, "code", None) != 404
                continue
            for o in gd_ofertas(pc):
                if o.get("cidade") and o.get("uf"):
                    k = f"{o['uf'].lower()}|{slug_gd(o['cidade'])}"
                    if k not in vistos:
                        vistos.add(k)
                        acomp[k] = dia
                        achou += 1
            time.sleep(4)
        vz["pos"] %= len(sementes)
        vz["dia"] = dia
        log.append(f"Soja varredura: {visitadas} regiões visitadas, {achou} cidades novas com comprador (posição {vz['pos']}/{len(sementes)}, voltas completas {vz['voltas']})")
    # lista de municípios (IBGE) com mesorregião; renovada uma vez por mês
    mun = s.get("municipios")
    if not mun or mun.get("mes") != hoje.strftime("%Y-%m"):
        try:
            s["municipios"] = municipios_ibge()
            s["municipios"]["mes"] = hoje.strftime("%Y-%m")
        except Exception as e:
            log.append(f"Municípios IBGE: {e}")
    log.append(f"Soja Brasil: {ne}/27 estados, {sum(len(v['cidades']) for v in estados.values())} cidades com cotação")
    s["atualizado"] = hoje.strftime("%Y-%m-%d %H:%M")
    s["fonte"] = "Grão Direto (graodireto.com.br)"
    log.append(f"Soja: {ok} cidades com ofertas consultadas ({novas} novas), {len(regioes)} regiões")


# ---------------------------------------------------------------- principal
# ---------------------------------------------------------------- Cepea (soja Paranaguá)
def atualizar_cepea(refs):
    """Indicador da Soja Cepea/Esalq - Paranaguá: pega a linha mais recente da tabela pública."""
    html = baixar("https://www.cepea.org.br/br/indicador/soja.aspx").decode("utf-8", "replace")
    i = html.find('id="imagenet-indicador1"')
    if i < 0:
        raise ValueError("tabela do indicador Paranaguá não encontrada")
    m = re.search(r"<td>(\d{2}/\d{2}/\d{4})</td>\s*<td>([\d.,]+)</td>", html[i:i + 4000])
    if not m:
        raise ValueError("linha do indicador não reconhecida")
    data, valor = m.group(1), num_br(m.group(2))
    if not 50 < valor < 500:
        raise ValueError(f"valor fora do esperado: {valor}")
    h = refs["soja"]["hoje"]
    if h.get("data") != data or h.get("v") != valor:
        log.append(f"Cepea Paranaguá: R$ {valor:.2f} em {data}")
    h.update({"data": data, "v": valor, "txt": f"Indicador Cepea/Esalq Paranaguá, {data}", "atualizado": HOJE.isoformat()})


# ---------------------------------------------------------------- ITBI Porto Belo (Tesouro Nacional / SICONFI)
def itbi_ano(ente, ano):
    """ITBI arrecadado (receita bruta realizada) no ano, pela Declaração de Contas Anuais (DCA, Anexo I-C).
    Pega só a conta principal de impostos (1.1.1.2.08 até 2017, 1.1.1.8.01.4 de 2018 a 2021, 1.1.1.2.53 desde 2022);
    a linha de multas e juros (1.9...) fica de fora. None se o ano ainda não foi entregue."""
    url = f"https://apidatalake.tesouro.gov.br/ords/siconfi/tt/dca?an_exercicio={ano}&no_anexo=DCA-Anexo%20I-C&id_ente={ente}"
    itens = json.loads(baixar(url).decode("utf-8")).get("items", [])
    achados = [x for x in itens if x["cod_conta"].startswith("RO1.1.1.") and "Inter Vivos" in x["conta"]
               and "Multa" not in x["conta"] and x["coluna"] == "Receitas Brutas Realizadas"]
    if not achados:
        return None
    return round(float(min(achados, key=lambda x: len(x["cod_conta"]))["valor"]), 2)  # a conta-mãe, não as subcontas


def atualizar_itbi(refs):
    r = refs["itbiPortoBelo"]
    serie = {a: v for a, v in r["serie"]}
    for ano in range(max(serie) + 1, HOJE.year):  # anos fechados ainda não carregados
        v = itbi_ano(r["ente"], ano)
        if v is None:
            continue  # a prefeitura entrega a DCA até 30/04 do ano seguinte
        if not 1e6 < v < 1e9:
            raise ValueError(f"ITBI {ano} fora do esperado: {v}")
        serie[ano] = v
        log.append(f"ITBI Porto Belo {ano}: R$ {v:,.2f}")
    r["serie"] = [[a, serie[a]] for a in sorted(serie)]
    r["atualizado"] = HOJE.isoformat()


def main():
    # --so-soja: só a soja (roda no PC do Santiago, porque o Grão Direto recusa os servidores do GitHub)
    so_soja = "--so-soja" in sys.argv
    d = json.loads(ARQ_JSON.read_text(encoding="utf-8"))
    antes = json.dumps(d, sort_keys=True)
    fontes = (("Soja", atualizar_soja),) if so_soja else (
        ("Banco Central", atualizar_bcb), ("FipeZap", atualizar_fipezap), ("CUB", atualizar_cub), ("CUB por padrão", atualizar_cub_padroes), ("Focus", atualizar_focus), ("Soja", atualizar_soja))
    for nome, fn in fontes:
        try:
            fn(d)
        except Exception as e:  # uma fonte fora do ar não derruba as outras
            if nome == "Banco Central":
                log.append(f"Banco Central: sem resposta deste servidor ({e}). Sem problema: o site busca o Banco Central direto no navegador; dados de reserva mantidos.")
            else:
                log.append(f"{nome}: ERRO {type(e).__name__}: {e}")
    if json.dumps(d, sort_keys=True) != antes:
        d["atualizado"] = HOJE.isoformat()
    if so_soja:
        ARQ_JSON.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        ARQ_JS.write_text("window.DADOS = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
        print("\n".join(log))
        return 0
    refs = json.loads(ARQ_REFS.read_text(encoding="utf-8"))
    try:
        atualizar_cepea(refs)
    except Exception as e:
        log.append(f"Cepea: ERRO {type(e).__name__}: {e}")
    try:
        atualizar_itbi(refs)
    except Exception as e:
        log.append(f"ITBI: ERRO {type(e).__name__}: {e}")
    ARQ_REFS.write_text(json.dumps(refs, ensure_ascii=False, indent=1), encoding="utf-8")
    ARQ_REFS_JS.write_text("window.REFS_DADOS = " + json.dumps(refs, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    ARQ_JSON.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    ARQ_JS.write_text("window.DADOS = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("\n".join(log))
    gravar_erros()
    return 0


def gravar_erros():
    """Fontes que falharam nesta rodada: alertas.py lê e abre um aviso no GitHub (que manda e-mail)."""
    erros = [l for l in log if ": ERRO " in l]
    (RAIZ / "estado").mkdir(exist_ok=True)
    (RAIZ / "estado" / "erros-robo.json").write_text(json.dumps(erros, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
