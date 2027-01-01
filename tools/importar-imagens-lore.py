#!/usr/bin/env python3
"""Copia as artes do Livro de Lore do cofre para ekhoria-module/assets/lore/.

POR QUE ISTO EXISTE: o livro do cofre embute 26 artes (![[arkadia_panorama.png]])
que nunca chegaram ao módulo. Em PNG elas somam ~90 MB, e o zip é baixado do
raw do GitHub pela mesa: grande demais. Aqui elas viram WebP em tamanho de
tela (retratos 640 px de largura, panoramas 1280 px), alguns MB no total.

Só as artes que o livro cita: o cofre tem outras (classes, etc.) que não
estão no Livro de Lore. O SVG do mapa vai como está.

Uso:  python tools/importar-imagens-lore.py   e depois   npm run importar-lore
Precisa do Pillow (pip install pillow) só na máquina que importa.
"""
import os
import re
import shutil
import sys

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COMPENDIO = os.path.join(os.path.expanduser("~"), "Documents", "Ekhoria", "10 Ekhoria", "Compendio")
LIVRO = os.path.join(COMPENDIO, "Ekhoria_Livro_Lore")
SAIDA = os.path.join(RAIZ, "ekhoria-module", "assets", "lore")

EMBED = re.compile(r"!\[\[([^\]|]+\.(?:png|jpe?g|webp|gif|svg))(?:\|[^\]]*)?\]\]", re.I)
LARGURA_RETRATO = 640
LARGURA_PANORAMA = 1280
QUALIDADE = 80


def citadas():
    nomes = set()
    for f in sorted(os.listdir(LIVRO)):
        if f.endswith(".md"):
            with open(os.path.join(LIVRO, f), encoding="utf-8") as h:
                nomes.update(EMBED.findall(h.read()))
    return sorted(nomes)


def acha(nome):
    for pasta, _, arquivos in os.walk(COMPENDIO):
        if ".trash" in pasta:
            continue
        if nome in arquivos:
            return os.path.join(pasta, nome)
    return None


def saida_de(nome):
    base, ext = os.path.splitext(nome)
    return nome if ext.lower() == ".svg" else base + ".webp"


def main():
    os.makedirs(SAIDA, exist_ok=True)
    faltam, total = [], 0
    for nome in citadas():
        origem = acha(nome)
        if not origem:
            faltam.append(nome)
            continue
        destino = os.path.join(SAIDA, saida_de(nome))
        if nome.lower().endswith(".svg"):
            shutil.copyfile(origem, destino)
        else:
            im = Image.open(origem)
            im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
            alvo = LARGURA_PANORAMA if im.width > im.height else LARGURA_RETRATO
            if im.width > alvo:
                im = im.resize((alvo, round(im.height * alvo / im.width)), Image.LANCZOS)
            im.save(destino, "WEBP", quality=QUALIDADE, method=6)
        kb = os.path.getsize(destino) // 1024
        total += kb
        print(f"  {saida_de(nome):34} {kb:5} KB")
    print(f"\n  {total // 1024} MB em assets/lore/")
    if faltam:
        print("  NÃO ACHADAS no cofre: " + ", ".join(faltam))
        sys.exit(1)


if __name__ == "__main__":
    main()
