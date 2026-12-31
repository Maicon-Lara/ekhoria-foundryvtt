/**
 * O cartão de ataque do Qualidade de Vida, mais limpo (Tema Livro, 0.19.0).
 *
 * Trazido do Space Dragon (module/cartao-compacto.js, 1.63), onde a mesa já
 * aprovou: o cartão do QDV repete e empilha — o cabeçalho diz "Ataque: Erro",
 * o título "Ataque com X", a linha seguinte "Erro" de novo, e vêm cinco
 * rótulos (Atacante, Alvo, D20, Total, Fórmula), sendo que o atacante é o
 * próprio autor da mensagem.
 *
 * No lugar do topo, no estilo do cartão do Tormenta 20: a arma com a imagem
 * dela; o alvo numa linha discreta; a seção (Ataque ou Dano) com o fio de
 * ouro; a fórmula numa pílula; o TOTAL grande numa barra, com Acerto/Erro na
 * cor do tema; e o que sobra (d20 natural, alcance…) numa linha miúda.
 * Crítico, falha crítica e botões ficam como estão, embaixo.
 *
 * Só na EXIBIÇÃO, e só com o Tema Livro ligado: a mensagem gravada não muda
 * (o QDV e o desfazer continuam lendo o HTML original). Os textos do topo são
 * os que o QDV já gravou, com escape, e o Foundry os exibe do mesmo jeito; só
 * o caminho da imagem, que vem do item, é escapado aqui.
 */

const CLASSE_TEMA = "ekhoria-tema-completo";
const temaLigado = () => globalThis.document?.body?.classList?.contains(CLASSE_TEMA) ?? false;

const TITULO = /<div class="od2ca-title">\s*([^<]*?)\s+com\s+<strong>([\s\S]*?)<\/strong>\s*<\/div>/;
const RESULTADO = /<div class="(od2ca-hit|od2ca-miss)?">([^<]*)<\/div>/;
const LISTA = /<dl>([\s\S]*?)<\/dl>/;
const PAR = /<dt>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g;

const attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const limpo = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const chave = (s) => limpo(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Lê o topo do cartão do QDV. Devolve null se não for "Ataque com" ou "Dano com". */
export function lerCartao(html) {
  const s = String(html ?? "");
  // Só o topo: o crítico vem depois, num bloco próprio com outra <dl>.
  const topo = s.split('<div class="od2ca-critical">')[0];
  const t = TITULO.exec(topo);
  if (!t) return null;
  const tipo = chave(t[1]);
  if (tipo !== "ataque" && tipo !== "dano") return null;
  const lista = LISTA.exec(topo);
  if (!lista) return null;
  const linhas = [...lista[1].matchAll(PAR)].map((m) => [limpo(m[1]), limpo(m[2])]);
  const pega = (...nomes) => {
    const i = linhas.findIndex(([r]) => nomes.includes(chave(r)));
    return i < 0 ? null : linhas.splice(i, 1)[0][1];
  };
  pega("atacante");
  const alvo = pega("alvo");
  const formula = pega("formula", "fórmula");
  const total = tipo === "ataque" ? pega("total") : pega("dano");
  const depoisDoTitulo = topo.slice(t.index + t[0].length);
  const r = tipo === "ataque" ? RESULTADO.exec(depoisDoTitulo) : null;
  const resultado = r ? { texto: limpo(r[2]), tom: r[1] === "od2ca-hit" ? "acerto" : r[1] === "od2ca-miss" ? "erro" : null } : null;
  return { tipo, secao: limpo(t[1]), item: t[2], alvo, formula, total, resultado, extras: linhas };
}

/** O HTML do topo novo. `img` é a imagem da arma, se achada. */
export function montarCartao(c, img = null) {
  const res = c.resultado?.tom ? c.resultado : null;
  const extras = c.extras.map(([r, v]) => `<li><span class="ekt-cc-rotulo">${r}</span> ${v}</li>`).join("");
  return `<div class="ekt-cc">` +
    `<div class="ekt-cc-item">${img ? `<img src="${attr(img)}" alt="">` : ""}<span class="ekt-cc-nome">${c.item}</span></div>` +
    (c.alvo ? `<div class="ekt-cc-alvo"><span class="ekt-cc-rotulo">Alvo</span> ${c.alvo}</div>` : "") +
    `<div class="ekt-cc-secao">${c.secao}</div>` +
    (c.formula ? `<div class="ekt-cc-formula">${c.formula}</div>` : "") +
    `<div class="ekt-cc-total${res ? ` ekt-cc-${res.tom}` : ""}">` +
    `<span class="ekt-cc-valor">${c.total ?? "–"}</span>` +
    (res ? `<span class="ekt-cc-res">${res.texto}</span>` : "") +
    `</div>` +
    (extras ? `<ul class="ekt-cc-extras">${extras}</ul>` : "") +
    `</div>`;
}

/** A imagem da arma: o item de mesmo nome no ator que falou. */
function imagemDaArma(msg, nome) {
  try {
    const ator = globalThis.ChatMessage?.getSpeakerActor?.(msg?.speaker);
    return ator?.items?.getName?.(nome)?.img ?? null;
  } catch {
    return null;
  }
}

/** Troca o topo do cartão no HTML já desenhado. Devolve true se trocou. */
export function compactar(msg, html) {
  const card = html?.querySelector?.(".od2ca-card");
  if (!card || card.querySelector(".ekt-cc")) return false;
  const c = lerCartao(card.innerHTML);
  if (!c) return false;
  const nome = card.querySelector(":scope > .od2ca-title strong")?.textContent ?? "";
  for (const el of card.querySelectorAll(":scope > .od2ca-title, :scope > .od2ca-hit, :scope > .od2ca-miss, :scope > dl")) el.remove();
  // a linha "Rolagem de ataque" (sem alvo) é uma <div> sem classe
  for (const el of card.querySelectorAll(":scope > div:not([class])")) if (el.textContent.trim() === c.resultado?.texto) el.remove();
  card.insertAdjacentHTML("afterbegin", montarCartao(c, imagemDaArma(msg, nome)));
  html.classList?.add?.("ekt-cc-msg");
  return true;
}

/**
 * O cartão de magia do sistema (div.spell) mostra Alcance, Duração e JP no
 * cabeçalho; se a descrição começar repetindo essas linhas, elas saem da
 * exibição — só quando o valor já está no cabeçalho.
 */
const ROTULOS_REPETIDOS = /^(Círculo|Alcance|Duração|JP)\s*:/i;
export function limparMagia(html) {
  const magia = html?.querySelector?.(".spell");
  const desc = magia?.querySelector?.(".spell-description");
  if (!desc) return 0;
  const norm = (s) => String(s).replace(/\s+/g, " ").trim().toLowerCase();
  const cab = norm([...magia.children].filter((c) => c !== desc).map((c) => c.textContent).join(" "));
  let n = 0;
  for (const p of [...desc.children]) {
    if (p.tagName !== "P") break;
    const t = norm(p.textContent);
    if (!ROTULOS_REPETIDOS.test(t)) break;
    const valores = t.split("·").map((x) => x.split(":").slice(1).join(":").trim()).filter(Boolean);
    if (!valores.length || !valores.every((v) => cab.includes(v))) break;
    p.remove();
    n += 1;
  }
  return n;
}

/** Redesenha as últimas mensagens do chat (ao ligar ou desligar o tema). */
export function redesenharChat(quantas = 60) {
  const log = globalThis.ui?.chat;
  const msgs = globalThis.game?.messages?.contents ?? [];
  if (typeof log?.updateMessage !== "function") return;
  for (const m of msgs.slice(-quantas)) {
    try { log.updateMessage(m); } catch { /* mensagem fora do log: ignora */ }
  }
}

export function ligarCartaoCompacto() {
  globalThis.Hooks?.on?.("renderChatMessageHTML", (msg, html) => {
    if (!temaLigado()) return;
    try { compactar(msg, html); } catch (e) { console.error("Ekhoria | cartão compacto", e); }
    try { limparMagia(html); } catch (e) { console.error("Ekhoria | cartão de magia", e); }
  });
}
