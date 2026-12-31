// Gera tools/data/lore-worldbuilding.mjs a partir de
// "Compendio/Worldbuilding (expansão)" do cofre.
//
// POR QUE ISTO EXISTE: o lore-worldbuilding.mjs dizia "GERADO", mas o gerador
// nunca foi versionado. Quando o cofre reescreveu Idiomas e Cosmologia (16/12),
// não havia como sincronizar sem colar HTML à mão. Este script fecha o buraco,
// no mesmo molde do importar-lore.mjs.
//
// Uso:  npm run importar-worldbuilding   e depois  npm run build
//
// As páginas entram no journal antigo de Lore (ver build.mjs), depois das
// páginas extras. Os [[wikilinks]] entre documentos de expansão viram links de
// conteúdo para a página; os que apontam para fora viram texto simples.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

import { esc, paraHtml, desprotege, reiniciaProtegidos, avisos } from "./markdown.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const COFRE = path.join(
  os.homedir(), "Documents", "Ekhoria", "10 Ekhoria", "Compendio",
  "Worldbuilding (expansão)",
);
const SAIDA = path.join(AQUI, "data", "lore-worldbuilding.mjs");

// Ordem fixa: é a ordem que as mesas já conhecem no journal. Um arquivo novo
// no cofre entra no fim, em ordem alfabética, e é avisado.
const ORDEM = [
  "Biomas e Clima de Ekhoria",
  "Economia de Ekhoria",
  "Idiomas de Ekhoria",
  "Planos e Cosmologia de Ekhoria",
  "Autokthons - Material e Vulnerabilidades",
];

// Título da página no Foundry: "Expansão — <tema>", sem o "de Ekhoria".
const TITULO = {
  "Autokthons - Material e Vulnerabilidades": "Expansão — Autokthons: Material e Vulnerabilidades",
};
const tituloDe = (base) =>
  TITULO[base] || `Expansão — ${base.replace(/\s+de Ekhoria$/, "")}`;

const noCofre = fs.readdirSync(COFRE).filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));
const novos = noCofre.filter((b) => !ORDEM.includes(b)).sort();
const faltando = ORDEM.filter((b) => !noCofre.includes(b));
const bases = [...ORDEM.filter((b) => noCofre.includes(b)), ...novos];

const normaliza = (s) =>
  String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
const PAGINA = new Map(bases.map((b) => [normaliza(b), tituloDe(b)]));

// Frontmatter YAML e o "# Título — *rascunho de expansão*": o título já vai
// no nome da página, repeti-lo como H1 duplicaria o cabeçalho.
const limpa = (s) => s
  .replace(/^---\n[\s\S]*?\n---\n/, "")
  .replace(/^\s*#\s+.+\n/, "");

let internos = 0;
const soltos = new Map();
const ctx = {
  wikilink(alvo, rotulo) {
    const destino = PAGINA.get(normaliza(alvo.split("#")[0]));
    if (destino) {
      internos++;
      return `<a class="content-link" data-type="JournalEntryPage" data-page="${esc(destino)}">${esc(rotulo)}</a>`;
    }
    soltos.set(alvo, (soltos.get(alvo) || 0) + 1);
    return esc(rotulo);
  },
};

const paginas = bases.map((b) => {
  const md = fs.readFileSync(path.join(COFRE, `${b}.md`), "utf8").replace(/\r\n?/g, "\n");
  reiniciaProtegidos();
  return { title: tituloDe(b), content: desprotege(paraHtml(limpa(md), ctx)).trim() };
});

const cabecalho = `// Páginas de expansão de worldbuilding, anexadas ao Journal de Lore de Ekhoria.
// GERADO — não editar à mão. Rode \`npm run importar-worldbuilding\` e depois
// \`npm run build\`. A fonte é Compendio/Worldbuilding (expansão).

export const worldbuildingPages = ${JSON.stringify(paginas, null, 2)};
`;
fs.writeFileSync(SAIDA, cabecalho, "utf8");

console.log(`  ${paginas.length} páginas -> tools/data/lore-worldbuilding.mjs`);
for (const p of paginas) console.log(`     ${p.title}`);
console.log(`\n  links: ${internos} entre páginas de expansão`);
if (soltos.size) {
  console.log(`         ${[...soltos.values()].reduce((a, b) => a + b, 0)} sem destino (viraram texto):`);
  for (const [alvo, n] of soltos) console.log(`            ${alvo}${n > 1 ? ` (${n}×)` : ""}`);
}
if (novos.length) console.log(`\n  ⚠ arquivo(s) novo(s) no cofre, no fim do journal: ${novos.join(", ")}`);
if (faltando.length) console.log(`\n  ⚠ sumiram do cofre (página removida do módulo): ${faltando.join(", ")}`);
if (avisos.length) {
  console.log(`\n  ${avisos.length} aviso(s) sobre a fonte no cofre:`);
  for (const a of [...new Set(avisos)]) console.log(`     ${a}`);
}
