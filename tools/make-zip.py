#!/usr/bin/env python3
"""Gera o ekhoria.zip de distribuição a partir de ekhoria-module/.

Usa zipfile (zip padrão, separadores '/', sem data descriptors) — compatível
com o extrator do Foundry (unzipper). NÃO usar `tar` do Windows: o bsdtar/GNU
tar ignora a extensão .zip e gera um tar disfarçado, que o Foundry rejeita
com FILE_ENDED.

Uso: python tools/make-zip.py   (a partir da raiz do repositório)
"""
import json
import os
import re
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "ekhoria-module")
OUT = os.path.join(ROOT, "ekhoria.zip")

# Conteúdo do módulo, com os arquivos na raiz do zip (layout que o Foundry espera).
# Pasta nova no módulo PRECISA entrar aqui: senão o arquivo existe no
# repositório e nunca chega ao servidor.
ITEMS = ["ekhoria.js", "habilidades.js", "cartao-compacto.js", "ekhoria.css", "tema.css", "module.json", "lang", "packs", "assets", "fonts"]


REPO = "Maicon-Lara/ekhoria-foundryvtt"
RAW = f"https://raw.githubusercontent.com/{REPO}/main"
MANIFEST = f"{RAW}/ekhoria-module/module.json"
DOWNLOAD = f"{RAW}/ekhoria.zip"


def confere_urls():
    """Garante que manifest e download apontam para o branch, nao para o release.

    O servidor onde o modulo roda nao consegue buscar anexo de release: a URL
    releases/latest/download atravessa tres hosts e termina em
    release-assets.githubusercontent.com, que da "fetch failed" la. raw
    funciona (o outro modulo atualiza por ele), entao a entrega vive no branch.

    Com o download apontando para um arquivo fixo, `version` e `download`
    deixam de ser dois campos que precisam concordar — some a classe de bug que
    fez o v0.7.3 servir o pacote do v0.6.8.
    """
    caminho = os.path.join(SRC, "module.json")
    with open(caminho, encoding="utf-8") as f:
        bruto = f.read()
    manifesto = json.loads(bruto)
    texto = bruto

    for campo, esperado in (("manifest", MANIFEST), ("download", DOWNLOAD)):
        if manifesto.get(campo) != esperado:
            print(f"  {campo} corrigido -> .../{esperado.split('/main/')[-1]}")
            texto = re.sub(
                r'("' + campo + r'"\s*:\s*)"[^"]*"',
                lambda m, e=esperado: m.group(1) + '"' + e + '"',
                texto,
                count=1,
            )
    if texto != bruto:
        with open(caminho, "w", encoding="utf-8", newline="\n") as f:
            f.write(texto)
    return manifesto["version"]


# Do LevelDB só vai o que o Foundry lê. O LOCK é o cadeado do processo que
# compilou: empacotado, chega à mesa como "lock already held" na primeira
# abertura do compêndio. O LOG é o diário da compilação. (Mesma lição do
# Space Dragon.)
EXCLUIR_NOS_PACKS = {"LOCK", "LOG"}

# Imports relativos entre os .js do módulo. O servidor da mesa fica atrás de um
# CDN que guarda .js por horas: sem versão na URL, o ekhoria.js novo pode
# importar o habilidades.js velho do cache, e a mistura quebra sem aviso. A
# versão entra só no zip; o repositório continua com o import limpo.
IMPORT_RELATIVO = re.compile(r'''((?:from|import)\s*\(?\s*["'])(\./[\w./-]+\.js)(["'])''')


def versiona_imports(texto, versao):
    return IMPORT_RELATIVO.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={versao}{m.group(3)}", texto)


# A ENTRADA e o CSS também ficam horas no cache (0.20.0). Com só os imports
# versionados, o ekhoria.js velho do cache importava os arquivos velhos, e a
# mesa precisava de Ctrl + Shift + R a cada versão. Como no Space Dragon
# (tools/empacotar.py, 1.50.1): no zip, o manifesto aponta para
# ekhoria-<versão>.js, que só importa ekhoria.js?v=<versão>, e para cópias do
# CSS com a versão no nome (na mesma pasta: os url() relativos seguem valendo).
# A página /game não fica em cache e lista o que está no manifesto, então o
# nome novo obriga o navegador a buscar tudo de novo.
#
# Os nomes base vêm daqui, não do module.json: na CI o manifesto versionado é
# gravado de volta no repositório (e é o que o raw da main entrega), então o
# module.json da main aponta para os nomes da última versão.
ENTRADA = "ekhoria.js"
ESTILOS = ["ekhoria.css", "tema.css"]


def entrada_versionada(versao):
    return f"ekhoria-{versao}.js"


def estilo_versionado(nome, versao):
    base, ext = os.path.splitext(nome)
    return f"{base}-{versao}{ext}"


def manifesto_do_zip(manifesto):
    m = dict(manifesto)
    v = m["version"]
    m["esmodules"] = [entrada_versionada(v)]
    m["styles"] = [estilo_versionado(e, v) for e in ESTILOS]
    return m


def main():
    versao = confere_urls()
    print(f"  empacotando v{versao}")
    if os.path.exists(OUT):
        os.remove(OUT)
    versionados = 0
    with open(os.path.join(SRC, "module.json"), encoding="utf-8") as f:
        do_zip = manifesto_do_zip(json.load(f))
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for item in ITEMS:
            path = os.path.join(SRC, item)
            if item == "module.json":
                z.writestr(item, json.dumps(do_zip, ensure_ascii=False, indent=2) + "\n")
            elif os.path.isfile(path):
                if item.endswith(".js"):
                    with open(path, encoding="utf-8") as f:
                        original = f.read()
                    novo = versiona_imports(original, versao)
                    versionados += len(IMPORT_RELATIVO.findall(original))
                    z.writestr(item, novo)
                else:
                    z.write(path, item)
            else:
                for dirpath, _, files in os.walk(path):
                    for f in files:
                        if f in EXCLUIR_NOS_PACKS and item == "packs":
                            continue
                        full = os.path.join(dirpath, f)
                        arc = os.path.relpath(full, SRC).replace(os.sep, "/")
                        z.write(full, arc)
        for estilo in ESTILOS:
            z.write(os.path.join(SRC, estilo), estilo_versionado(estilo, versao))
        z.writestr(entrada_versionada(versao),
                   f"// Entrada da {versao}: o nome muda a cada versão para furar o cache do navegador.\n"
                   f'import "./{ENTRADA}?v={versao}";\n')

    # Na CI, o module.json que volta para a main (e que o raw entrega) é o
    # mesmo do zip.
    if os.environ.get("CI") == "true":
        with open(os.path.join(SRC, "module.json"), "w", encoding="utf-8", newline="\n") as f:
            f.write(json.dumps(do_zip, ensure_ascii=False, indent=2) + "\n")
        print(f"  CI: module.json aponta para {entrada_versionada(versao)}")

    # Sanidade: precisa ser um zip válido.
    with zipfile.ZipFile(OUT) as z:
        nomes = z.namelist()
        assert z.testzip() is None, "zip corrompido"
        assert not any("\\" in n for n in nomes), "separador inválido"
        assert not any(n.rsplit("/", 1)[-1] in EXCLUIR_NOS_PACKS for n in nomes if n.startswith("packs/")), \
            "LOCK/LOG de pack no zip"
        for campo in ("esmodules", "styles"):
            for e in do_zip[campo]:
                assert e in nomes, f"{campo} declarado e ausente do zip: {e}"
        print(f"  OK ekhoria.zip: {len(nomes)} entradas, {versionados} import(s) com ?v={versao}")


if __name__ == "__main__":
    main()
