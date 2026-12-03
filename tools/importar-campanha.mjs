// Gera tools/data/campanha.mjs a partir dos arquivos de "A Guerra dos Dignos"
// no cofre Obsidian. (Até a v0.13 a campanha do módulo era "A Guerra do
// Esmaecer", que o cofre apagou e substituiu por esta.)
//
// POR QUE ISTO EXISTE: campanha.mjs sempre disse "GERADO a partir dos arquivos
// Markdown do cofre", mas o gerador nunca existiu — a conversão foi feita uma
// vez, à mão. Resultado: quando a campanha mudava, a única saída era editar 1,4
// MB de HTML escapado (a renomeação "Eco Antimágico" -> "Silêncio Arcano" foi
// feita com sed, torcendo para não pegar nada demais).
//
// Uso:  npm run importar-campanha   e depois  npm run build
//
// O QUE ELE FAZ ALÉM DE CONVERTER:
//
//   • quebra em uma JournalEntry POR ARCO, dentro de uma pasta. Antes era uma
//     entrada só, de 1,4 MB: abrir qualquer página carregava a campanha inteira.
//
//   • resolve os [[wikilinks]] do cofre. Eles já são as referências cruzadas que
//     você escreveu — [[A17_A_Ancora]] vira link para aquela página, [[Umbra
//     Pávida]] vira link para a ficha no bestiário. No módulo antigo viravam
//     texto morto.
//
//   • liga a PRIMEIRA menção de cada criatura em cada página. O texto cita 82
//     das 111 criaturas dos compêndios; clicar no nome abre a ficha, e dá para
//     arrastar dela para o mapa sem sair da cena.
//
//   • troca cada bloco ```od2-monstro``` por um resumo + link para o ator. A
//     ficha completa já é um Actor do bestiário desde a importação de ameaças —
//     repetir o bloco inteiro na página era manter a mesma estatística em dois
//     lugares, que é como elas passam a divergir.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

import { makeId } from "./lib.mjs";
import { ameacas } from "./data/ameacas.mjs";
import { grupos as gruposBestiario } from "./data/bestiario.mjs";

const COMPENDIO = path.join(
  os.homedir(), "Documents", "Ekhoria", "10 Ekhoria", "Compendio",
);
const CAMPANHA = "A Guerra dos Dignos";
const COFRE = path.join(COMPENDIO, "Campanhas", CAMPANHA);
const COFRE_LORE = path.join(COMPENDIO, "Ekhoria_Livro_Lore");
const RAIZ = path.dirname(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")));
const SAIDA = path.join(RAIZ, "tools", "data", "campanha.mjs");

const PACK = "ekhoria-campanha";
const PACK_BESTIARIO = "ekhoria-bestiario";

// ── Arcos ───────────────────────────────────────────────────────────────────
// A ordem aqui é a ordem de jogo, e vira a ordem das entradas no compêndio.
//
// A Guerra dos Dignos não tem subpasta por arco, como tinha o Esmaecer: os
// doze arquivos moram na mesma pasta. O arco sai de uma lista explícita, e a
// ordem dentro do arco também — a ordem alfabética poria a A7 (o clímax do
// Arco 2) antes das três Frentes que levam até ela.
const ARCOS = [
  { chave: "raiz", titulo: `${CAMPANHA} — Fundação`,
    arquivos: ["00_Biblia", "02_Batalhas_em_Massa"] },
  { chave: "Arco 1", titulo: `${CAMPANHA} — Arco 1: A Lista`,
    arquivos: ["01_Arco_1_A_Lista", "A1_O_Porto_Fechado", "A2_As_Dividas", "A3_A_Noite_dos_Barcos"] },
  { chave: "Arco 2", titulo: `${CAMPANHA} — Arco 2: A Rede Rasgada`,
    arquivos: ["03_Arco_2_A_Rede_Rasgada", "A4_O_Congresso_das_Asas", "Frente_Breonia",
      "Frente_A_Passagem", "Frente_A_Cratera", "A7_A_Batalha_do_Marco"] },
];
const ARCO_DO_ARQUIVO = new Map(ARCOS.flatMap((a) => a.arquivos.map((f, i) => [f, { arco: a.chave, ordem: i }])));

// ── Conversão de Markdown ───────────────────────────────────────────────────
//
// Mora em markdown.mjs desde que o importador do Livro de Lore passou a
// precisar do mesmo conversor. `avisos` é do módulo: as queixas sobre a fonte
// saem de dentro da conversão, e quem importa só as imprime no fim.
import { esc, inline, paraHtml, desprotege, reiniciaProtegidos, avisos } from "./markdown.mjs";

// ── Leitura do cofre ────────────────────────────────────────────────────────

function arquivos() {
  const achados = [];
  (function anda(dir, arco) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) anda(p, e.name);
      else if (e.name.endsWith(".md")) {
        const lugar = ARCO_DO_ARQUIVO.get(path.basename(e.name, ".md"));
        // Arquivo novo no cofre e ainda fora da lista ARCOS: não some calado.
        if (!lugar) { avisos.push(`${e.name}: fora da lista ARCOS — não importado.`); continue; }
        achados.push({ caminho: p, arquivo: e.name, ...lugar });
      }
    }
  })(COFRE, null);
  return achados.sort((a, b) => a.ordem - b.ordem);
}

// Frontmatter fora, título do `title:` ou do primeiro "# ".
//
// O `\r` do CRLF sai aqui, antes de qualquer regex. Em JS o `\r` é terminador
// de linha, então o `.` de `(.*)$` NÃO o casa: uma linha "  - item\r" não era
// reconhecida como item de lista, o parser devolvia sem consumir nada e o laço
// externo a reoferecia para sempre. Pelo mesmo motivo o frontmatter escapava do
// `/^---\n/` e as tags do YAML viravam conteúdo da página.
function corpoETitulo(texto, arquivo) {
  let t = texto.replace(/\r\n?/g, "\n");
  let titulo = null;
  const fm = t.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fm) {
    const m = fm[1].match(/^title:\s*"?([^"\n]+)"?\s*$/m);
    if (m) titulo = m[1].trim();
    t = t.slice(fm[0].length);
  }
  if (!titulo) {
    const h1 = t.match(/^#\s+(.+)$/m);
    titulo = h1 ? h1[1].trim() : path.basename(arquivo, ".md");
  }
  // Callout do Obsidian ("> [!canon] Pode mudar com o CANON"): o conversor não
  // conhece a sintaxe e mostraria "[!canon]" cru. O título vira negrito no
  // topo da citação, que é o que o callout é visualmente.
  t = t.replace(/^(\s*>\s*)\[!([\w-]+)\][+-]?[ \t]*(.*)$/gm, (_, pre, tipo, tit) =>
    `${pre}**${(tit || tipo).trim()}**`);
  return { corpo: t, titulo };
}

// ── Índice de criaturas e de páginas, para os links ─────────────────────────

// Mesmas sementes do build (buildBestiarioDocs): monster:<pasta>:<nome>.
function indiceCriaturas() {
  const idx = new Map();
  const registra = (grupo) => {
    for (const m of grupo.monstros || []) {
      const id = makeId(`monster:${grupo.folder}:${m.nome}`);
      idx.set(m.nome, `Compendium.ekhoria.${PACK_BESTIARIO}.Actor.${id}`);
    }
  };
  gruposBestiario.forEach(registra);
  ameacas.forEach(registra);
  return idx;
}

const normaliza = (s) =>
  String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

// ── Montagem ────────────────────────────────────────────────────────────────

const CRIATURAS = indiceCriaturas();
const CRIATURA_POR_CHAVE = new Map([...CRIATURAS].map(([n, u]) => [normaliza(n), { nome: n, uuid: u }]));

const docs = arquivos().map((f) => {
  const { corpo, titulo } = corpoETitulo(fs.readFileSync(f.caminho, "utf8"), f.arquivo);
  return { ...f, corpo, titulo, base: path.basename(f.arquivo, ".md") };
});

// Uma entrada por arco, na ordem de jogo.
const entradas = ARCOS.map((a) => ({
  titulo: a.titulo,
  paginas: docs.filter((d) => d.arco === a.chave),
})).filter((e) => e.paginas.length);

// Onde cada arquivo virou página — para os [[wikilinks]] entre aventuras.
const PAGINA_POR_ARQUIVO = new Map();
for (const entrada of entradas) {
  const idEntrada = makeId(`journal:${entrada.titulo}`);
  entrada.paginas.forEach((p, i) => {
    const idPagina = makeId(`journal-page:${entrada.titulo}:${p.titulo}:${i}`);
    PAGINA_POR_ARQUIVO.set(normaliza(p.base), {
      titulo: p.titulo,
      uuid: `Compendium.ekhoria.${PACK}.JournalEntry.${idEntrada}.JournalEntryPage.${idPagina}`,
    });
  });
}

const uuidLink = (uuid, rotulo) => `@UUID[${uuid}]{${rotulo}}`;

const contagem = {
  wikiPagina: 0, wikiCriatura: 0, wikiSolto: 0, mencoes: 0, blocos: 0,
  refPagina: 0, refLore: 0, refDescartada: 0,
};

function contextoDe(pagina) {
  // Cada página liga a PRIMEIRA menção de cada criatura. Ligar as 34 de "Irmã
  // Nell" encheria a cena de azul sem ajudar ninguém a clicar mais rápido.
  const jaLigada = new Set();

  return {
    wikilink(alvo, rotulo) {
      const chave = normaliza(alvo);
      const pag = PAGINA_POR_ARQUIVO.get(chave);
      if (pag && chave !== normaliza(pagina.base)) {
        contagem.wikiPagina++;
        return uuidLink(pag.uuid, rotulo === alvo ? pag.titulo : rotulo);
      }
      const cri = CRIATURA_POR_CHAVE.get(chave);
      if (cri) {
        contagem.wikiCriatura++;
        jaLigada.add(chave);
        return uuidLink(cri.uuid, rotulo === alvo ? cri.nome : rotulo);
      }
      // Capítulo do Livro de Lore ([[17_agora|…]]): nome em itálico, pelo
      // mesmo motivo das refs em crase (ver resolveRefsDeArquivo).
      if (TITULO_LORE.has(chave)) {
        contagem.refLore++;
        return `<em>${esc(rotulo === alvo ? TITULO_LORE.get(chave) : rotulo)}</em>`;
      }
      contagem.wikiSolto++;
      avisos.push(`${pagina.base}: wikilink [[${alvo}]] sem destino no módulo — virou negrito.`);
      return `<strong>${esc(rotulo)}</strong>`;
    },

    // O bloco vira resumo + link: a ficha inteira já é um Actor do bestiário.
    blocoMonstro(yaml) {
      contagem.blocos++;
      const nome = (yaml.match(/^nome:\s*"?([^"\n]+)"?\s*$/m) || [])[1]?.trim();
      const campo = (c) => (yaml.match(new RegExp(`^${c}:\\s*"?([^"\\n]+)"?\\s*$`, "m")) || [])[1]?.trim();
      const stats = ["dv", "pv", "ca", "jp", "moral", "xp"]
        .map((c) => [c.toUpperCase(), campo(c)])
        .filter(([, v]) => v)
        .map(([k, v]) => `<strong>${k}</strong> ${esc(v)}`)
        .join(" &middot; ");
      const cri = nome && CRIATURA_POR_CHAVE.get(normaliza(nome));
      if (!cri) {
        // Sem ator correspondente, o bloco fica como estava — melhor um bloco
        // feio na página do que uma criatura que some da aventura.
        return `<blockquote><p><strong>${esc(nome || "Criatura")}</strong></p><p>${stats}</p></blockquote>`;
      }
      jaLigada.add(normaliza(nome));
      return `<blockquote class="ekhoria-ficha">\n<p>${uuidLink(cri.uuid, cri.nome)}</p>\n${stats ? `<p>${stats}</p>\n` : ""}<p><em>Ficha completa no compêndio <strong>Ekhoria: Bestiário</strong> — clique no nome para abrir, ou arraste para o mapa.</em></p>\n</blockquote>`;
    },

    jaLigada,
  };
}

// Segunda passada: liga a PRIMEIRA menção solta de cada criatura.
//
// Uma alternância só, montada uma vez, com os nomes longos primeiro — é o que
// faz "Inquisidor-Comandante Vare Ostrim" ganhar de "Inquisidor Lunar" no mesmo
// ponto do texto. A primeira versão varria o HTML inteiro uma vez por criatura
// (111 varreduras por página, sobre 60 KB) e não terminava.
const NOMES_ORDENADOS = [...CRIATURAS.keys()].sort((a, b) => b.length - a.length);
const LETRA = "\\w\\u00c0-\\u024f";
const RE_NOMES = new RegExp(
  `(?<![${LETRA}])(${NOMES_ORDENADOS
    .map((n) => esc(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})(?![${LETRA}])`,
  "g",
);
// Fatia o HTML em marcação e texto: só o texto pode receber link, senão o nome
// dentro de um atributo ou de um @UUID já montado viraria link aninhado.
const RE_FATIAS = /(<[^>]*>|@UUID\[[^\]]*\]\{[^}]*\})|([^<@]+|[<@])/g;

function ligaMencoes(html, ctx) {
  return html.replace(RE_FATIAS, (trecho, markup, texto) => {
    if (markup || !texto) return trecho;
    return texto.replace(RE_NOMES, (achado) => {
      const chave = normaliza(achado);
      if (ctx.jaLigada.has(chave)) return achado;
      const uuid = CRIATURAS.get(achado);
      if (!uuid) return achado;
      ctx.jaLigada.add(chave);
      contagem.mencoes++;
      return uuidLink(uuid, achado);
    });
  });
}

// ── Referências a arquivos do cofre ─────────────────────────────────────────
//
// O texto do cofre cita arquivos em crase: `02_nacoes.md`, `10_segredos.md:31`,
// `01_Ordem_de_Batalha.md`. No Obsidian isso é navegação — clica e abre. No
// Foundry vira <code> com o nome de um arquivo que o leitor não tem, e que ele
// não faz ideia de onde procurar. Eram 38 dessas espalhadas pelos cinco arcos.
//
// Não são [[wikilinks]], então passaram inteiras pelo conversor: para ele, crase
// é código, e código se preserva. Só que aqui a crase não marcava código —
// marcava um caminho.
//
// O número de linha (`:31`) some sempre. Ele endereça uma linha de um arquivo
// que não acompanha o módulo, e envelhece na primeira edição do cofre.
const TITULO_LORE = (() => {
  const m = new Map();
  if (!fs.existsSync(COFRE_LORE)) return m;
  for (const f of fs.readdirSync(COFRE_LORE)) {
    if (!f.endsWith(".md") || f === "index.md") continue;
    const md = fs.readFileSync(path.join(COFRE_LORE, f), "utf8").replace(/\r\n?/g, "\n");
    const h1 = md.match(/^#\s+(.+)$/m);
    if (h1) m.set(normaliza(path.basename(f, ".md")), h1[1].trim());
  }
  return m;
})();

const semExtensao = (ref) => normaliza(path.basename(ref.trim(), ".md"));

const REF_ARQUIVO = /<code>([^<>]*?\.md)(?::\d+)?<\/code>/g;

function resolveRefsDeArquivo(html, pagina) {
  return html
    .replace(REF_ARQUIVO, (todo, ref) => {
      const chave = semExtensao(ref);

      const pag = PAGINA_POR_ARQUIVO.get(chave);
      if (pag && chave !== normaliza(pagina.base)) {
        contagem.refPagina++;
        return uuidLink(pag.uuid, pag.titulo);
      }
      // A própria página: o leitor já está nela.
      if (pag) {
        contagem.refDescartada++;
        return "";
      }

      // Capítulo do Livro de Lore. Fica como nome, não como link: os ids das
      // páginas do pack de lore são cunhados pelo build, e forjá-los aqui
      // criaria uma segunda definição da mesma coisa — que é exatamente como
      // manifest e download passaram a discordar no v0.7.3.
      const cap = TITULO_LORE.get(chave);
      if (cap) {
        contagem.refLore++;
        return `<em>${esc(cap)}</em>`;
      }

      // Sem destino conhecido. Melhor não dizer nada do que mandar o leitor
      // procurar um arquivo — mas avisa, porque referência que some calada é
      // como o conteúdo desaparece sem ninguém notar.
      contagem.refDescartada++;
      avisos.push(`${pagina.base}: referência a "${ref}" sem destino no módulo — removida.`);
      return "";
    })
    // Sobra de referência removida: " (…)" que ficou vazio, ou vírgula solta.
    .replace(/\s*\(\s*(?:,\s*)*\)/g, "")
    .replace(/\(\s*,\s*/g, "(");
}

// ── Escrita ─────────────────────────────────────────────────────────────────

const saida = entradas.map((entrada) => ({
  title: entrada.titulo,
  pages: entrada.paginas.map((p) => {
    reiniciaProtegidos();
    const ctx = contextoDe(p);
    const t0 = Date.now();
    let html = desprotege(paraHtml(p.corpo, ctx));
    const t1 = Date.now();
    html = ligaMencoes(html, ctx);
    // Depois de ligaMencoes: as referências resolvidas viram @UUID, e passar
    // @UUID recém-criado pelo varredor de nomes convidaria link dentro de link.
    html = resolveRefsDeArquivo(html, p);
    const t2 = Date.now();
    if (process.env.PERF) console.error(`   ${p.base.padEnd(34)} html ${t1 - t0}ms  links ${t2 - t1}ms`);
    return { title: p.titulo, content: html };
  }),
}));

const cabecalho = `// Journal da campanha "${CAMPANHA}" (Ekhoria / Old Dragon 2).
//
// GERADO — não editar à mão. Rode \`npm run importar-campanha\` e depois
// \`npm run build\`. A fonte é o cofre Obsidian, em
// Compendio/Campanhas/${CAMPANHA}.
//
// Uma entrada por arco; os [[wikilinks]] do cofre e a primeira menção de cada
// criatura viram @UUID clicáveis. Ver tools/importar-campanha.mjs.

export const campanhaJournais = ${JSON.stringify(saida, null, 2)};
`;

fs.writeFileSync(SAIDA, cabecalho, "utf8");

const totalPaginas = saida.reduce((s, e) => s + e.pages.length, 0);
const kb = Math.round(saida.reduce((s, e) => s + e.pages.reduce((t, p) => t + p.content.length, 0) / 1024, 0));
console.log(`  ${saida.length} entradas, ${totalPaginas} páginas, ${kb} KB de HTML -> tools/data/campanha.mjs`);
for (const e of saida) {
  const k = Math.round(e.pages.reduce((t, p) => t + p.content.length, 0) / 1024);
  console.log(`     ${e.title.padEnd(46)} ${String(e.pages.length).padStart(2)} págs  ${String(k).padStart(4)} KB`);
}
console.log(`\n  links: ${contagem.wikiPagina} wikilinks para páginas, ${contagem.wikiCriatura} para criaturas,`);
console.log(`         ${contagem.mencoes} menções soltas ligadas, ${contagem.blocos} blocos od2-monstro resumidos`);
if (contagem.wikiSolto) console.log(`         ${contagem.wikiSolto} wikilinks sem destino (viraram negrito)`);
console.log(`  refs a arquivo do cofre: ${contagem.refPagina} viraram link, ${contagem.refLore} viraram nome de capítulo,`);
console.log(`         ${contagem.refDescartada} removidas`);
if (avisos.length) {
  console.log(`
  ${avisos.length} aviso(s) sobre a fonte no cofre:`);
  for (const a of [...new Set(avisos)]) console.log(`     ${a}`);
}
