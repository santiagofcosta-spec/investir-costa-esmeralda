"""Etapa 8: atualiza o status das unidades da vitrine (dados/vitrine-<id>.json) a partir do banco.

Lê a função pública "vitrine" do Supabase (só status, nunca preço) com a URL do projeto e a chave PUBLICÁVEL
(as mesmas que vão no site; nada secreto). Só mexe no campo "status" das unidades com o mesmo código.
Sem --gravar, só mostra o que mudaria.

Uso:
  python scripts/vitrine_banco.py --url https://abcd.supabase.co --chave sb_publishable_... aurelia [--gravar]
"""
import argparse, json, re, sys, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PARA_SITE = {"disponivel": "disponivel", "reservada": "reservado", "vendida": "vendido"}


def buscar(url: str, chave: str, emp: str) -> dict:
    req = urllib.request.Request(f"{url}/rest/v1/rpc/vitrine", data=json.dumps({"p_emp": emp}).encode(), method="POST",
                                 headers={"apikey": chave, "Authorization": f"Bearer {chave}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8")) or {}


def aplicar(vitrine: dict, banco: dict) -> list[tuple[str, str, str]]:
    status = {u["id"].upper(): PARA_SITE.get(u["status"]) for u in banco.get("unidades", [])}
    mudancas = []
    for u in vitrine.get("unidades", []):
        novo = status.get(str(u.get("id", "")).upper())
        if novo and u.get("status") != novo:
            mudancas.append((u["id"], u.get("status"), novo))
            u["status"] = novo
    return mudancas


def main() -> int:
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--url", required=True); a.add_argument("--chave", required=True)
    a.add_argument("empreendimentos", nargs="+"); a.add_argument("--gravar", action="store_true")
    o = a.parse_args()
    if not re.fullmatch(r"https://[a-z0-9-]+\.supabase\.co", o.url.rstrip("/")):
        sys.exit("URL do projeto inválida (https://<código>.supabase.co)")
    if not o.chave.startswith("sb_publishable_"):
        sys.exit("Use a chave PUBLICÁVEL (sb_publishable_...). Nunca a secreta.")
    for emp in o.empreendimentos:
        if not re.fullmatch(r"[a-z0-9-]{1,40}", emp):
            print(f"{emp}: nome inválido"); continue
        arq = RAIZ / "dados" / f"vitrine-{emp}.json"
        if not arq.exists():
            print(f"{emp}: sem {arq.name}"); continue
        banco = buscar(o.url.rstrip("/"), o.chave, emp)
        if not banco.get("unidades"):
            print(f"{emp}: o banco não tem unidades deste empreendimento"); continue
        if not banco.get("selo_valido"):
            print(f"{emp}: tabela do banco vencida (conferida em {banco.get('conferido_em')}); nada alterado"); continue
        vit = json.loads(arq.read_text(encoding="utf-8"))
        mud = aplicar(vit, banco)
        for uid, de, para in mud:
            print(f"  {uid}: {de} -> {para}")
        print(f"{emp}: {len(mud)} mudança(s){'' if o.gravar or not mud else ' (rode com --gravar para salvar)'}")
        if o.gravar and mud:
            vit["tabela"] = banco.get("conferido_em", vit.get("tabela"))
            arq.write_text(json.dumps(vit, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
