/**
 * Ekhoria — automação das habilidades de classe.
 *
 * O Old Dragon 2 guarda as habilidades de classe como texto com caixinhas de
 * uso: marcar a caixa posta "Usou habilidade X" no chat e para por aí. Não rola
 * nada, não mostra o texto e nunca zera — o jogador desmarca à mão todo dia.
 *
 * Este arquivo acrescenta três coisas, sem mexer no sistema:
 *
 *   game.ekhoria.usar(ator)     escolhe um poder, gasta o que ele custa (uso
 *                               diário, Eco do pool ou espaço de magia) e posta
 *                               o card com as rolagens.
 *   game.ekhoria.novoDia()      zera os usos de habilidades e magias, encerra
 *                               os efeitos temporários e reajusta os usos que
 *                               dependem de atributo.
 *   game.ekhoria.sincronizar(a) só o reajuste: usos por atributo, dano dos
 *                               Punhos do Pugilista, o Cristal de Centelha e as
 *                               Cargas de Arcanita do Lito-arcanista e os
 *                               efeitos gravados no QDV (imunidades, Fúria
 *                               dos Ancestrais, Cristal de Centelha da Arma).
 *
 * POR QUE NÃO NA FICHA: a ficha do OD2 é appv1 e deve migrar. Toda a lógica
 * mora aqui e é chamada por macro; os botões no cabeçalho da ficha são só um
 * atalho, e se um dia sumirem as macros continuam funcionando.
 *
 * AS REGRAS ESTÃO NA TABELA `PODERES`, uma entrada por poder, com o texto do
 * livro resumido. Mudou a regra no livro? É ali que se corrige.
 */

const MOD = "ekhoria";

// ─────────────────────────────────────────────
//  UTILITÁRIOS
// ─────────────────────────────────────────────

// "Eco Vurk (Iniciado)" e "eco vurk" são o mesmo poder: o parêntese é rótulo.
const norm = (s) => String(s ?? "")
  .normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
  .replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ").trim();

const esc = (s) => foundry.utils.escapeHTML?.(String(s ?? "")) ?? String(s ?? "");
const sinal = (n) => (n >= 0 ? `+${n}` : `${n}`);

function contexto(actor) {
  const sys = actor.system ?? {};
  const nivel = Number(sys.level) || 1;
  const mod = (atr) => Number(sys[`mod_${atr}`]) || 0;
  const classe = actor.items.find((i) => i.type === "class");
  const tem = (nome) => !!itemDe(actor, nome);
  return {
    actor, nivel, mod, tem,
    classe: classe?.name ?? "",
    // Águia-Cadáver: "o dano de todo Eco que cause dano aumenta em +1 por dado".
    aguia: nivel >= 3 && tem("Águia-Cadáver"),
  };
}

function itemDe(actor, nome) {
  const alvo = norm(nome);
  return actor.items.find((i) =>
    ["class_ability", "race_ability"].includes(i.type) && norm(i.name) === alvo);
}

// +1 por dado em cada termo XdY da fórmula (Ecos Amplificados).
function maisPorDado(formula) {
  let dados = 0;
  for (const m of formula.matchAll(/(\d*)d\d+/g)) dados += Number(m[1] || 1);
  return dados ? `${formula} + ${dados}` : formula;
}

// Círculo de uma magia para a tradição do conjurador. As magias do OD2 trazem o
// círculo por tradição ("arcane": "3", "divine": "null"), e o `circle` genérico
// nem sempre bate com ele.
function circuloDaMagia(magia, tradicao) {
  const s = magia.system ?? {};
  for (const campo of [tradicao, "circle", "arcane", "divine"]) {
    const n = parseInt(s[campo], 10);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

const TRADICAO = {
  "lito arcanista": "arcane", "vociferante de arcanita": "arcane",
  "guardiao da centelha": "arcane", "astromante": "arcane",
  "relicario vivo": "divine", "custodio solar": "divine",
  "inquisidor lunar": "divine", "guardiao da pira": "divine",
};

// Magias memorizadas com espaço livre, do círculo mínimo para cima.
function espacosLivres(actor, minimo, tradicao) {
  const lista = [];
  for (const m of actor.items.filter((i) => i.type === "spell")) {
    const f = m.getFlag("olddragon2e", "spell") ?? {};
    const slots = Number(f.slots) || 0;
    if (!f.memorized || slots < 1) continue;
    const usados = Object.values(f["daily-uses"] ?? {}).filter(Boolean).length;
    if (usados >= slots) continue;
    const c = circuloDaMagia(m, tradicao);
    if (c >= minimo) lista.push({ magia: m, circulo: c, livres: slots - usados });
  }
  return lista.sort((a, b) => a.circulo - b.circulo || a.magia.name.localeCompare(b.magia.name));
}

async function gastarEspaco(magia) {
  const f = magia.getFlag("olddragon2e", "spell") ?? {};
  const slots = Number(f.slots) || 0;
  const usos = foundry.utils.duplicate(f["daily-uses"] ?? {});
  for (let i = 1; i <= slots; i++) {
    if (!usos[i]) {
      usos[i] = true;
      await magia.update({ "flags.olddragon2e.spell.daily-uses": usos });
      return true;
    }
  }
  return false;
}

// Usos diários no formato da própria ficha: a caixa i marcada é
// flags.olddragon2e.daily-uses[i] = true. Gastar aqui é o mesmo que o jogador
// marcar a próxima caixa, e a ficha mostra o resultado sem saber de nós.
function usosDe(item, nivel) {
  const max = item.type === "class_ability"
    ? Number(item.system.daily_uses?.[nivel]) || 0
    : Number(item.system.daily_uses) || 0;
  const marcados = item.getFlag("olddragon2e", "daily-uses") ?? {};
  const usados = Object.entries(marcados).filter(([i, v]) => v && Number(i) <= max).length;
  return { max, usados, livres: Math.max(0, max - usados) };
}

async function gastarUso(item, nivel) {
  const { max } = usosDe(item, nivel);
  const marcados = foundry.utils.duplicate(item.getFlag("olddragon2e", "daily-uses") ?? {});
  for (let i = 1; i <= max; i++) {
    if (!marcados[i]) {
      marcados[i] = true;
      await item.update({ "flags.olddragon2e.daily-uses": marcados });
      return true;
    }
  }
  return false;
}

// ─────────────────────────────────────────────
//  OS PODERES
// ─────────────────────────────────────────────
//
// Campos de cada entrada:
//   nome     nome do item na ficha (é por ele que o poder aparece na lista)
//   rotulo   o que aparece na lista, se diferente do nome
//   escola   para Ecos de Escola: [nome do item da Escola, nível mínimo]
//   gasto    "uso" (caixa do próprio item), "eco" (pool dos Ecos de Mutação),
//            "nenhum"; e `magia: { minimo }` para sacrificar um espaço
//   opcoes   escolha única antes de rolar: [{ valor, rotulo, nivel? }]
//   rolar(ctx, escolha) → { texto, rolagens: [{ rotulo, formula }], moral, buff, ca }
//
// O texto é o lembrete de mesa, não o livro inteiro: a descrição completa
// continua no item, a um clique.

const MOLDE_MORAL = (rotuloAlvo, alvo, consequencia) => ({ rotuloAlvo, alvo, consequencia });

const PODERES = [
  // ── Ecos do Marcado ─────────────────────────────────────────────────────
  {
    nome: "Eco Vurk", gasto: "eco",
    opcoes: [
      { valor: "fogo", rotulo: "Mãos Flamejantes" },
      { valor: "luz", rotulo: "Luz" },
    ],
    rolar: (ctx, e) => e === "luz"
      ? { texto: "Como <em>Luz</em>: objeto tocado brilha como tocha (raio 6 m) por 12 turnos. Nos olhos de um alvo a até 3 m + 1,5 m/nível: JPS ou cego pela duração." }
      : {
        texto: "Como <em>Mãos Flamejantes</em>: leque de fogo de 3 m + 1 m por nível, atinge todos na área. JPD reduz à metade.",
        rolagens: [{ rotulo: "Dano de fogo", formula: `1d3 + ${Math.min(20, 2 * ctx.nivel)}`, eco: true }],
      },
  },
  {
    nome: "Eco Grahl", gasto: "eco",
    rolar: (ctx) => ({
      texto: "Como <em>Sono</em>, alcance 72 m, mas os alvos não dormem: caem tontos, vomitando, sem agir pela duração, e são atacados como indefesos. Sem JP. Afeta primeiro os de menos DV; DV que sobram se perdem.",
      rolagens: [
        { rotulo: "DV afetados", formula: `(1d4 + 1) * ${Math.max(1, Math.ceil(ctx.nivel / 5))}` },
        { rotulo: "Duração (turnos)", formula: "4d4" },
      ],
    }),
  },
  {
    nome: "Eco Bhek", gasto: "eco",
    rolar: () => ({
      texto: "+2 na CA. Enquanto durar, não pode correr nem recuar: só andar e atacar.",
      rolagens: [{ rotulo: "Rodadas", formula: "1d4 + 1", duracao: true }],
      ca: { valor: 2 },
    }),
  },
  {
    nome: "Eco Sorv", gasto: "eco",
    rolar: () => ({
      texto: "Como <em>Flecha Ácida</em>: exige ataque à distância (45 m). JPD reduz à metade. <strong>Regressivo:</strong> nas rodadas seguintes causa 1 a menos por rodada, até zerar.",
      rolagens: [{ rotulo: "Dano ácido", formula: "1d4", eco: true }],
    }),
  },
  {
    nome: "Eco Klaum", gasto: "eco",
    rolar: () => ({
      texto: "Como <em>Velocidade</em>, só no próprio Marcado, por 3 turnos: deslocamento ×2, ataques dele Fáceis, ataques contra ele Difíceis, +1 ataque por rodada. Ao terminar, fica fatigado por 1 turno (−2 em tudo).",
    }),
  },
  {
    nome: "Eco Ghorr", gasto: "eco",
    rolar: (ctx) => ({
      texto: "Como <em>Bola de Fogo</em> centrada no próprio Marcado, raio de 6 m. Os outros fazem JPD para metade. <strong>O Marcado sofre metade do dano, sem JP.</strong>",
      rolagens: [{ rotulo: "Dano de fogo", formula: `${Math.min(10, ctx.nivel)}d6`, eco: true, metadeEmSi: true }],
    }),
  },
  {
    nome: "Eco Ulnn", gasto: "eco",
    rolar: () => ({ texto: "Como <em>Metamorfosear-se</em>, só em criaturas que o Marcado já consumiu (até o dobro dos DV dele), por 6 turnos + 1/nível. Mantém DV, PV e JP; ganha ataques físicos e movimentos, não habilidades especiais. Não libera outros Ecos enquanto transformado." }),
  },
  // Ecos de Escola: o item é a Escola, e o Eco vem com o nível.
  {
    nome: "Eco Rhoz", escola: ["Verme Escarlate", 3], gasto: "eco",
    rolar: () => ({
      texto: "A lâmina fica vermelha: ataques com espadas curtas, longas ou bastardas causam +1d6 de fogo. <strong>Sai junto do golpe.</strong>",
      rolagens: [{ rotulo: "Rodadas", formula: "1d4 + 1", duracao: true }],
      buff: { rotulo: "Rhoz: +1d6 de fogo", formula: "1d6", eco: true },
    }),
  },
  {
    nome: "Eco Draum", escola: ["Verme Escarlate", 6], gasto: "eco",
    rolar: () => ({ texto: "Onda de pressão: os alvos fazem <strong>JPD</strong> ou ficam derrubados e atordoados por 1 rodada. Pode substituir um ataque." }),
  },
  {
    nome: "Eco Skorn", escola: ["Águia-Cadáver", 3], gasto: "eco",
    rolar: () => ({ texto: "Barreira somática, como <em>Escudo Arcano</em>, por 2 turnos: vale como armadura +4 na CA (sem efeito se a CA já for 14 ou mais) e absorve todo o dano de <em>Mísseis Mágicos</em>." }),
  },
  {
    nome: "Eco Ygth", escola: ["Águia-Cadáver", 6], gasto: "eco",
    rolar: () => ({ texto: "Como <em>Teia</em>, mas somático: área de 3 × 3 × 6 m a até 3 m, por 48 turnos. JPD ou fica ancorado (não sai do lugar, mas age normalmente); soltar-se exige teste de Força Difícil. Criaturas mágicas e mortos-vivos com 3 DV ou menos falham automaticamente na JPD." }),
  },
  {
    nome: "Eco Residual", escola: ["Águia-Cadáver", 10], gasto: "eco",
    rolar: () => ({
      texto: "Grito sônico-necrótico em cone de 6 m. <strong>JPC</strong> ou aturdido por 1 rodada.",
      rolagens: [{ rotulo: "Dano", formula: "2d6", eco: true }],
    }),
  },
  {
    nome: "Fluxo de Mutação", escola: ["Águia-Cadáver", 10], gasto: "nenhum",
    rolar: () => ({ texto: "Um turno de descanso concentrado, sem atacar nem se mover: recupera todos os usos de Ecos.", recuperaEcos: true }),
  },
  {
    nome: "Eco Mhul", escola: ["Couraçado", 3], gasto: "eco",
    rolar: () => ({ texto: "Por 1 turno, todo teste para ouvi-lo, farejá-lo ou rastreá-lo é <strong>Muito Difícil (−5)</strong>. Quem caça pelo faro o perde." }),
  },
  {
    nome: "Eco Vresk", escola: ["Couraçado", 6], gasto: "eco",
    rolar: () => ({
      texto: "<strong>Reação</strong> a um ataque que o acertou: reduz o dano desse golpe.",
      rolagens: [{ rotulo: "Dano reduzido", formula: "1d8 + 2" }],
    }),
  },
  {
    nome: "Eco Orgh", escola: ["Fera-Abissal", 3], gasto: "eco",
    rolar: () => ({
      texto: "PV temporários por 1 turno. Não se acumulam com outro Orgh.",
      rolagens: [{ rotulo: "PV temporários", formula: "1d8 + 2" }],
    }),
  },
  {
    nome: "Eco Brakk", escola: ["Fera-Abissal", 6], gasto: "eco",
    rolar: () => ({
      texto: "Esporos num raio de 3 m centrado no Marcado. Quem estiver dentro faz <strong>JPC</strong> ou sofre o dano e fica cego.",
      rolagens: [
        { rotulo: "Dano", formula: "1d6", eco: true },
        { rotulo: "Cegueira (rodadas)", formula: "1d4" },
      ],
    }),
  },

  // ── Testes de Moral (Custódio, Relicário, Inquisidor) ───────────────────
  {
    nome: "Pulso de Estabilidade", gasto: "uso",
    rolar: (ctx) => ({
      texto: "Criaturas <strong>caóticas</strong> a até 18 m. Quem passa fica imune até o próximo amanhecer.",
      moral: {
        bonus: ctx.nivel,
        ...MOLDE_MORAL("caóticas", (a) => a.system?.alignment === "caotico", (dv, dupla) =>
          dupla && dv <= ctx.nivel ? "desintegrada"
            : dv <= Math.floor(ctx.nivel / 2) ? "vira pó" : "foge por 1 turno"),
      },
    }),
  },
  {
    nome: "Consagrar os Esquecidos", gasto: "uso",
    rolar: (ctx) => ({
      texto: "Mortos-vivos a até 18 m, no fim da rodada. Quem passa fica imune até o Relicário subir de nível.",
      moral: {
        bonus: ctx.nivel + (ctx.nivel >= 10 ? 2 : ctx.nivel >= 3 ? 1 : 0),
        ...MOLDE_MORAL("mortos-vivos", (a) => a.system?.concept === "Morto-Vivo", (dv, dupla) =>
          dupla && dv <= ctx.nivel ? "controle total até o amanhecer"
            : dv <= Math.floor(ctx.nivel / 2) ? "obedece ordens simples por 1d6 rodadas"
              : "falha, mas recusa a autoridade"),
      },
    }),
  },
  {
    nome: "Julgamento de Morthan", gasto: "uso",
    rolar: (ctx) => ({
      texto: "Mortos-vivos num raio de 18 m (já com o Ajuste Fácil, +2).",
      moral: {
        bonus: ctx.nivel + 2,
        ...MOLDE_MORAL("mortos-vivos", (a) => a.system?.concept === "Morto-Vivo", (dv, dupla) =>
          dupla && dv <= ctx.nivel ? "destruído"
            : dv <= Math.floor(ctx.nivel / 2) ? "destruído" : "foge"),
      },
    }),
  },

  // ── Dano direto ─────────────────────────────────────────────────────────
  {
    nome: "Oferenda Reliquial", gasto: "nenhum",
    opcoes: [
      { valor: "1", rotulo: "Causar Ferimentos de 1º círculo (1d8)" },
      { valor: "3", rotulo: "3º círculo (2d8)", nivel: 6 },
      { valor: "5", rotulo: "5º círculo (3d8)", nivel: 10 },
    ],
    magia: { minimo: (e) => Number(e) || 1 },
    rolar: (_ctx, e) => ({
      texto: "Toque. Mortos-vivos, inclusive o próprio Relicário, são <strong>curados</strong> em vez de sofrer dano.",
      rolagens: [{ rotulo: "Dano (ou cura em morto-vivo)", formula: e === "5" ? "3d8" : e === "3" ? "2d8" : "1d8" }],
    }),
  },
  {
    nome: "Veredicto do Relicário", gasto: "uso",
    rolar: () => ({
      texto: "Um alvo a até 9 m faz <strong>JPC Difícil (−2)</strong> contra Morte. Falha: vivos sofrem o dano, mortos-vivos viram pó. Sucesso: metade do dano ou escapa da destruição.",
      rolagens: [{ rotulo: "Dano mágico", formula: "3d8" }],
    }),
  },
  {
    nome: "Veredicto Lunar", gasto: "uso",
    rolar: () => ({
      texto: "Um alvo a até 9 m faz <strong>JPC Difícil (−2)</strong>. Falha: mortos-vivos são destruídos; caóticos ou necromantes sofrem o dano (neutros e ordeiros, metade). Sucesso: metade do dano ou evita a destruição.",
      rolagens: [{ rotulo: "Dano mágico", formula: "3d8" }],
    }),
  },
  {
    nome: "Última Chama", gasto: "uso",
    opcoes: [
      { valor: "clarao", rotulo: "Clarão (4d8, ou 6d8 em abominações e mortos-vivos)" },
      { valor: "sacrificio", rotulo: "Sacrifício Final" },
    ],
    rolar: (_ctx, e) => e === "sacrificio"
      ? {
        texto: "Ao chegar a 0 PV não cai: fica de pé, consciente e em chamas. Depois cai e morre, ou é estabilizado.",
        rolagens: [{ rotulo: "Rodadas de pé", formula: "1d4" }],
      }
      : {
        texto: "Raio de 9 m. JPD reduz à metade.",
        rolagens: [
          { rotulo: "Dano de fogo", formula: "4d8" },
          { rotulo: "Contra abominações e mortos-vivos", formula: "6d8" },
        ],
      },
  },
  {
    nome: "Pólvora Arcana", gasto: "uso",
    opcoes: [
      { valor: "frag", rotulo: "Fragmentação" },
      { valor: "fumaca", rotulo: "Fumaça" },
      { valor: "clarao", rotulo: "Clarão" },
    ],
    rolar: (ctx, e) => {
      if (e === "fumaca") {
        return {
          texto: "Cobertura total num raio de 6 m.",
          rolagens: [{ rotulo: "Rodadas", formula: "1d4" }],
        };
      }
      if (e === "clarao") return { texto: "Alvos a até 3 m fazem <strong>JPD</strong> (o efeito da falha está na habilidade)." };
      const extra = [4, 7, 10].filter((n) => ctx.nivel >= n).length;
      return {
        texto: `Raio de ${ctx.tem("Carga Direcionada") && ctx.nivel >= 6 ? 6 : 3} m. JPD reduz à metade.`,
        rolagens: [{ rotulo: "Dano", formula: `${2 + extra}d6` }],
      };
    },
  },
  {
    nome: "Estopim Mestre", gasto: "uso",
    rolar: () => ({
      texto: "Raio de 9 m, JPD reduz à metade. Rompe barreiras e dispositivos mágicos como <em>Dissipar Magia</em> (nível 10). Ou detona até 3 cargas preparadas de uma vez.",
      rolagens: [{ rotulo: "Dano", formula: "10d6" }],
    }),
  },

  // ── Sacrifício de espaço de magia ───────────────────────────────────────
  {
    nome: "Pulso de Arcanita", gasto: "nenhum",
    elemento: true,
    magia: { minimo: () => 1 },
    rolar: (ctx, _e, extra) => {
      const c = extra.circulo;
      const dados = c >= 5 ? 3 : c >= 3 ? 2 : 1;
      return {
        texto: `Punhos ou arma encantados com <strong>${extra.elemento}</strong> por ${ctx.nivel} turno(s). <strong>Foco Arcano:</strong> usa Inteligência (${sinal(ctx.mod("inteligencia"))}) no ataque com eles. <strong>Concentração Marcial:</strong> se sofrer dano, faz JPC ou o efeito se dissipa.`,
        buff: { rotulo: `Pulso de Arcanita: +${dados}d8 de ${extra.elemento}`, formula: `${dados}d8` },
        guardarElemento: extra.elemento,
      };
    },
  },
  {
    nome: "Geometria Dérmica", gasto: "nenhum",
    magia: { minimo: () => 3 },
    opcoes: [
      { valor: "enrijecer", rotulo: "Enrijecer (Escudo Arcano)" },
      { valor: "geotermica", rotulo: "Geotérmica (Proteção contra Temperatura)" },
    ],
    rolar: (_ctx, e) => ({
      texto: e === "geotermica"
        ? "As placas realinham: ativa <em>Proteção contra Temperatura</em>."
        : "As placas realinham: ativa <em>Escudo Arcano</em>.",
    }),
  },
  {
    nome: "Refração Rúnica", gasto: "nenhum",
    magia: { minimo: () => 5 },
    rolar: (ctx) => ({
      texto: "Barreira de luz sólida: todos os ataques contra o Lito-arcanista são <strong>Difíceis</strong>.",
      rolagens: [{ rotulo: "Duração (turnos)", formula: `1d4 + ${ctx.nivel}` }],
    }),
  },
  {
    nome: "Ruptura do Núcleo", gasto: "nenhum",
    magia: { minimo: () => 5 },
    rolar: (ctx) => {
      const el = ctx.actor.getFlag(MOD, "elemento") || "o elemento sintonizado no Pulso de Arcanita";
      return {
        texto: `Raio de 6 m centrado no Lito-arcanista. Dano de <strong>${esc(el)}</strong>.`,
        rolagens: [{ rotulo: "Dano elemental", formula: "10d6" }],
      };
    },
  },
  {
    nome: "Grito Dissonante", gasto: "nenhum",
    magia: { minimo: () => 1 },
    rolar: (_ctx, _e, extra) => ({
      texto: "Cone de 6 m, JPD reduz o dano à metade. Os alvos ficam ensurdecidos (conjuradores têm 50% de falhar magias verbais).",
      rolagens: [
        { rotulo: `Dano (${extra.circulo}º círculo)`, formula: `${extra.circulo}d6` },
        { rotulo: "Surdez (rodadas)", formula: "1d4" },
      ],
    }),
  },
  {
    nome: "Fogo que Não Cede", gasto: "nenhum",
    magia: { minimo: () => 1 },
    rolar: (ctx) => ({
      texto: `A arma (sua ou de um aliado tocado) arde por ${ctx.nivel} turno(s).`,
      buff: { rotulo: "Fogo que Não Cede: +1d6 de fogo (+2d6 em abominação ou morto-vivo)", formula: "1d6" },
    }),
  },
  {
    nome: "Misericórdia do Limiar", gasto: "nenhum",
    magia: { minimo: () => 1 },
    rolar: (ctx) => ({
      texto: ctx.nivel >= 6
        ? "Conjura na hora <em>Invisibilidade contra Mortos-Vivos</em> (1º) ou <em>Proteção ao Plano Negativo</em> (3º, sacrificando 3º ou mais)."
        : "Conjura na hora <em>Invisibilidade contra Mortos-Vivos</em>.",
    }),
  },
  {
    nome: "Dádiva da Pira", gasto: "nenhum",
    magia: { minimo: () => 1 },
    rolar: (ctx) => ({
      texto: ctx.nivel >= 6
        ? "Conjura na hora <em>Dardo de Brasa</em> ou <em>Luz</em> (1º), ou <em>Andar Sobre as Chamas</em> (3º, sacrificando 3º ou mais)."
        : "Conjura na hora <em>Dardo de Brasa</em> ou <em>Luz</em>.",
    }),
  },

  // ── Usos por atributo ───────────────────────────────────────────────────
  {
    nome: "Domínio da Centelha", gasto: "uso",
    opcoes: [
      { valor: "maos", rotulo: "Mãos Flamejantes" },
      { valor: "luz", rotulo: "Luz" },
      { valor: "escudo", rotulo: "Escudo Arcano" },
    ],
    rolar: (ctx, e) => e === "maos"
      ? {
        texto: "Conjura <em>Mãos Flamejantes</em> sem memorizar. JPD reduz à metade.",
        rolagens: [{ rotulo: "Dano de fogo", formula: `1d3 + ${Math.min(20, 2 * ctx.nivel)}` }],
      }
      : { texto: `Conjura <em>${e === "luz" ? "Luz" : "Escudo Arcano"}</em> sem memorizar.` },
  },
  {
    nome: "Tom Imperativo", gasto: "uso",
    opcoes: [
      { valor: "dado", rotulo: "+1 dado de dano" },
      { valor: "duracao", rotulo: "Dobrar a duração" },
      { valor: "jp", rotulo: "JP do alvo Difícil (−2)" },
    ],
    rolar: (_ctx, e) => ({
      texto: e === "dado" ? "A magia causa <strong>+1 dado</strong> de dano."
        : e === "duracao" ? "A duração da magia <strong>dobra</strong>."
          : "O alvo faz a JP com <strong>Ajuste Difícil (−2)</strong>.",
    }),
  },
  {
    nome: "Presságios", gasto: "uso",
    rolar: () => ({ texto: "Força a re-rolagem de um dado (seu, de aliado ou de inimigo a até 18 m) ou aplica ±2 a uma rolagem, declarado antes do resultado." }),
  },
  {
    nome: "Conhecimento Químico e Filtros", rotulo: "Extrato de Mandra (uso seguro)", gasto: "uso",
    rolar: () => ({
      texto: "Bebe Extrato de Mandra Diluído sem risco de vício.",
      rolagens: [{ rotulo: "PV recuperados", formula: "1d6" }],
    }),
  },

  // ── Chances em 1d6 ──────────────────────────────────────────────────────
  {
    nome: "Ouvir Ruídos", gasto: "nenhum",
    rolar: (ctx) => ({
      texto: "Ambiente silencioso, fora de combate.",
      chance: 2 + [3, 6, 10].filter((n) => ctx.nivel >= n).length,
    }),
  },
  {
    nome: "Anatomia das Feras", gasto: "nenhum",
    rolar: () => ({ texto: "Identifica ataques, defesas e fraquezas de um monstro ou animal.", chance: 2 }),
  },
  {
    nome: "Olho de Engenheiro", gasto: "nenhum",
    opcoes: [
      { valor: "olhar", rotulo: "Olhar rápido (1–2)" },
      { valor: "procurar", rotulo: "Procurando por 1 turno (1–3)" },
    ],
    rolar: (_ctx, e) => ({ texto: "Ponto fraco de estrutura, mecanismo, Construto ou barreira mágica.", chance: e === "procurar" ? 3 : 2 }),
  },
  {
    nome: "Audiência", gasto: "nenhum",
    rolar: (ctx) => ({
      texto: `Reunião formal preparada. Se passar, aplica ${ctx.nivel >= 10 ? "+2 ou −2" : "+1 ou −1"} num Teste de Reação. (Chance de 1–2 mais o modificador de Carisma.)`,
      chance: Math.max(1, Math.min(5, 2 + ctx.mod("carisma"))),
    }),
  },
];

// Poderes que o personagem pode usar agora.
function poderesDe(ctx) {
  const lista = [];
  for (const p of PODERES) {
    let item = null;
    if (p.escola) {
      const [escola, nivel] = p.escola;
      if (ctx.nivel < nivel) continue;
      item = ctx.actor.items.find((i) => i.type === "class_ability" && norm(i.name).startsWith(norm(escola)));
      if (!item) continue;
    } else {
      item = itemDe(ctx.actor, p.nome);
      if (!item) continue;
      if (item.type === "class_ability" && (Number(item.system.level) || 1) > ctx.nivel) continue;
    }
    lista.push({ poder: p, item });
  }
  return lista;
}

// ─────────────────────────────────────────────
//  USOS QUE DEPENDEM DE ATRIBUTO
// ─────────────────────────────────────────────
//
// A caixa de usos do OD2 é um número fixo por nível. Para "um número de vezes
// por dia igual ao modificador de X" o compêndio traz o mínimo (1), e a ficha
// precisa do número real. Gravamos esse número na cópia da habilidade que está
// NO PERSONAGEM; o compêndio fica intacto.

const USOS_POR_ATRIBUTO = {
  "ecos de mutacao": (c) => Math.max(1, c.mod("constituicao")) + (c.nivel >= 6 ? 1 : 0) + (c.nivel >= 11 ? 1 : 0),
  "dominio da centelha": (c) => Math.max(1, c.mod("inteligencia")),
  "tom imperativo": (c) => Math.max(1, c.mod("inteligencia")),
  "pressagios": (c) => Math.max(1, c.mod("inteligencia")),
  "veredicto do relicario": (c) => Math.max(1, c.mod("sabedoria")),
  "veredicto lunar": (c) => Math.max(1, c.mod("sabedoria")),
  "conhecimento quimico e filtros": (c) => Math.max(1, c.mod("constituicao")),
};

const PUNHOS = "Punhos (Pugilista)";

// Lito-arcanista — espaços de magia por nível, do 1º ao 6º círculo
// (Livro de Mecânicas, tabela 3.5). Ele não conjura: os espaços viram
// "Cargas de Arcanita" na aba Magias, e o botão Usar as sacrifica.
const CARGAS_LITO = [
  [1], [2], [2, 1], [2, 2], [2, 2, 1], [3, 2, 2], [3, 2, 2, 1], [3, 3, 2, 2],
  [3, 3, 2, 2, 1], [3, 3, 3, 2, 2], [4, 3, 3, 2, 2, 1], [4, 3, 3, 3, 2, 2],
  [5, 4, 3, 3, 2, 2], [5, 4, 3, 3, 3, 2], [5, 5, 4, 3, 3, 2],
];
const nomeCarga = (c) => `Carga de Arcanita (${c}º círculo)`;

// ─────────────────────────────────────────────
//  EFEITOS NO QDV (Old Dragon 2: Qualidade de Vida)
// ─────────────────────────────────────────────
//
// O QDV só liga efeitos sozinho às raças e classes dele (Anão, Elfo...). Para
// as de Ekhoria, gravamos os efeitos na mesma flag que a aba Efeitos dele lê.
// Os nossos têm id "ekhoria-..." e são recalculados a cada sincronizar; o que
// o jogador mexe (ligado/desligado, usos e rodadas restantes) é preservado.

const QDV = "old-dragon-2-qualidade-de-vida";

function efeitoQdv({ id, nome, origem, assoc, modificadores, ligado = true, rodadas = 0, usos = 0, desc = "" }) {
  return {
    id: `ekhoria-${id}`, name: nome, icon: "icons/svg/aura.svg", enabled: ligado, origin: origem,
    sourceActorUuid: "", association: { ...assoc, effectId: "" }, description: desc, gmNotes: "", deleteOnExpire: false,
    duration: rodadas ? { type: "rounds", value: rodadas, remaining: rodadas, expiresAt: 0 } : { type: "permanent", value: 0, remaining: 0, expiresAt: 0 },
    uses: { max: usos, remaining: usos, resetOnRest: usos > 0 },
    modifiers: modificadores.map(([key, value]) => ({ key, mode: "add", value: String(value) })),
  };
}

function efeitosDesejados(actor, ctx) {
  const raca = actor.items.find((i) => i.type === "race");
  const classe = actor.items.find((i) => i.type === "class");
  const pelaRaca = { type: "race", id: raca?.id ?? "", name: raca?.name ?? "" };
  const pelaClasse = { type: "class", id: classe?.id ?? "", name: classe?.name ?? "" };
  const lista = [];

  // Imunidades fixas, no mesmo formato que o QDV usa para o Elfo.
  const imunes = [
    ["Constructo Vivo", "sono|veneno|doença"],
    ["Imunidades", "sono|ghoul|carniçal"],
    ["Sem Sono", "sono"],
  ];
  for (const [nome, valor] of imunes) {
    if (ctx.tem(nome)) lista.push(efeitoQdv({ id: `imune-${norm(nome).replace(/\s+/g, "-")}`, nome: `${nome}: Imunidade`, origem: "raça", assoc: pelaRaca, modificadores: [["immunity", valor]] }));
  }
  if (ctx.nivel >= 10 && ctx.tem("Perseguição Implacável")) {
    lista.push(efeitoQdv({ id: "imune-perseguicao", nome: "Perseguição Implacável: Imunidade", origem: "classe", assoc: pelaClasse, modificadores: [["immunity", "medo"]] }));
  }

  // Fúria dos Ancestrais: o jogador liga na aba Efeitos quando abre o Ki.
  if (ctx.tem("Fúria dos Ancestrais (Ki)")) {
    const usos = 1 + (ctx.nivel >= 6 ? 1 : 0) + (ctx.nivel >= 11 ? 1 : 0);
    lista.push(efeitoQdv({
      id: "furia-ancestrais", nome: "Fúria dos Ancestrais", origem: "raça", assoc: pelaRaca, ligado: false,
      rodadas: Math.max(1, ctx.mod("sabedoria")), usos, modificadores: [["attack", 2], ["damage", 2]],
      desc: `Ligue quando abrir o Ki: +2 no ataque e +2 no dano por ${Math.max(1, ctx.mod("sabedoria"))} rodada(s). ${usos}×/dia: desconte o uso à mão.`,
    }));
  }

  // Cristal de Centelha (Arma): +1 na BA e no dano; na Sincronia Técnica, o mod. de INT.
  const cristal = actor.items.find((i) => i.name.normalize("NFC") === "Cristal de Centelha (Arma)");
  if (cristal) {
    const v = ctx.nivel >= 6 && ctx.tem("Sincronia Técnica") ? Math.max(1, ctx.mod("inteligencia")) : 1;
    lista.push(efeitoQdv({
      id: "cristal-arma", nome: "Cristal de Centelha (Arma)", origem: "classe", assoc: { type: "equipment", id: cristal.id, name: cristal.name },
      modificadores: [["attack", v], ["damage", v]],
      desc: "Vale para os ataques do Guardião. Se atacar com outra arma que não a do Cristal, desligue.",
    }));
  }
  return lista;
}

async function sincronizarQdv(actor, ctx) {
  if (!game.modules.get(QDV)?.active) return 0;
  try { if (!game.settings.get(QDV, "enableEffectManager")) return 0; } catch { return 0; }
  const atuais = actor.getFlag(QDV, "effects") ?? [];
  const antigos = new Map(atuais.filter((e) => String(e.id).startsWith("ekhoria-")).map((e) => [e.id, e]));
  const novos = efeitosDesejados(actor, ctx).map((e) => {
    const velho = antigos.get(e.id);
    if (!velho) return e;
    // Estado de jogo fica com o jogador.
    return {
      ...e, enabled: velho.enabled,
      uses: { ...e.uses, remaining: Math.min(e.uses.max, Number(velho.uses?.remaining ?? e.uses.max)) },
      duration: { ...e.duration, remaining: velho.duration?.remaining ?? e.duration.remaining, expiresAt: velho.duration?.expiresAt ?? 0 },
    };
  });
  const proximo = [...atuais.filter((e) => !String(e.id).startsWith("ekhoria-")), ...novos];
  // Compara só o que é nosso, no formato gravado (o QDV normaliza ao salvar).
  const chave = (l) => JSON.stringify(l.filter((e) => String(e.id).startsWith("ekhoria-"))
    .map((e) => [e.id, e.name, e.enabled, e.uses?.max, e.uses?.remaining, e.duration?.value, (e.modifiers ?? []).map((m) => `${m.key}=${m.value}`)]));
  if (chave(atuais) === chave(proximo)) return 0;
  await actor.setFlag(QDV, "effects", proximo);
  return 1;
}

async function sincronizarCargas(actor, ctx) {
  if (norm(ctx.classe) !== "lito arcanista") return 0;
  const linha = CARGAS_LITO[Math.min(Math.max(ctx.nivel, 1), 15) - 1];
  const pack = game.packs.get(`${MOD}.ekhoria-magias`);
  const criar = [], atualizar = [];
  for (let c = 1; c <= 6; c++) {
    const n = linha[c - 1] ?? 0;
    // Nome exato: norm() descarta o parêntese, e o círculo está nele.
    const atual = actor.items.find((i) => i.type === "spell" && i.name.normalize("NFC") === nomeCarga(c));
    if (!atual) {
      if (!n || !pack) continue;
      const idx = (await pack.getIndex()).find((e) => e.name === nomeCarga(c));
      if (!idx) continue;
      const doc = (await pack.getDocument(idx._id)).toObject();
      foundry.utils.setProperty(doc, "flags.olddragon2e.spell", { memorized: true, slots: n });
      criar.push(doc);
      continue;
    }
    const f = atual.getFlag("olddragon2e", "spell") ?? {};
    if (Number(f.slots) !== n || (n && !f.memorized)) {
      atualizar.push({ _id: atual.id, "flags.olddragon2e.spell.slots": n, "flags.olddragon2e.spell.memorized": n > 0 });
    }
  }
  if (criar.length) await actor.createEmbeddedDocuments("Item", criar);
  if (atualizar.length) await actor.updateEmbeddedDocuments("Item", atualizar);
  return criar.length + atualizar.length;
}

async function sincronizar(actor) {
  if (!actor?.isOwner || actor.type !== "character") return;
  const ctx = contexto(actor);
  const mudancas = [];

  for (const item of actor.items.filter((i) => i.type === "class_ability")) {
    const regra = USOS_POR_ATRIBUTO[norm(item.name)];
    if (!regra) continue;
    const n = regra(ctx);
    if (Number(item.system.daily_uses?.[ctx.nivel]) !== n) {
      mudancas.push(item.update({ [`system.daily_uses.${ctx.nivel}`]: n }));
    }
  }

  // Punhos como Arma: 1d4, 1d6 no 3º, 1d8 no 6º. A arma do sistema já soma Força.
  const punhos = actor.items.find((i) => i.type === "weapon" && i.name === PUNHOS);
  if (punhos) {
    const dano = ctx.nivel >= 6 ? "1d8" : ctx.nivel >= 3 ? "1d6" : "1d4";
    if (punhos.system.damage !== dano) mudancas.push(punhos.update({ "system.damage": dano }));
  }

  // Cristal de Centelha (Vestimenta): +1 na CA; no 6º nível, o mod. de Inteligência.
  // Nome exato: norm() descarta o parêntese e confundiria Arma, Joia e Vestimenta.
  const cristal = actor.items.find((i) => i.name.normalize("NFC") === "Cristal de Centelha (Vestimenta)");
  const efeito = cristal?.effects?.contents?.[0];
  if (efeito) {
    const valor = String(ctx.nivel >= 6 && ctx.tem("Sincronia Técnica") ? Math.max(1, ctx.mod("inteligencia")) : 1);
    const ch = efeito.changes?.[0];
    if (ch && ch.value !== valor) {
      mudancas.push(efeito.update({ changes: [{ ...ch, value: valor }] }));
    }
  }

  await Promise.all(mudancas);
  return mudancas.length + await sincronizarCargas(actor, ctx) + await sincronizarQdv(actor, ctx);
}

// ─────────────────────────────────────────────
//  NOVO DIA
// ─────────────────────────────────────────────

async function novoDiaPara(actor) {
  const updates = [];
  for (const i of actor.items) {
    if (["class_ability", "race_ability"].includes(i.type) && i.getFlag("olddragon2e", "daily-uses")) {
      updates.push({ _id: i.id, "flags.olddragon2e.-=daily-uses": null });
    }
    if (i.type === "spell" && i.getFlag("olddragon2e", "spell")?.["daily-uses"]) {
      updates.push({ _id: i.id, "flags.olddragon2e.spell.-=daily-uses": null });
    }
  }
  if (updates.length) await actor.updateEmbeddedDocuments("Item", updates);

  const temporarios = actor.effects.filter((e) => e.getFlag(MOD, "temporario")).map((e) => e.id);
  if (temporarios.length) await actor.deleteEmbeddedDocuments("ActiveEffect", temporarios);
  await actor.unsetFlag(MOD, "buffs");

  await sincronizar(actor);
}

function personagensDosJogadores() {
  return game.actors.filter((a) => a.type === "character" && a.hasPlayerOwner);
}

async function novoDia(atores) {
  let lista = atores;
  if (!lista) {
    if (game.user.isGM) {
      const selecionados = canvas?.tokens?.controlled?.map((t) => t.actor).filter((a) => a?.type === "character") ?? [];
      const escolha = await escolher("Novo dia", `
        <p>Zera os usos diários de habilidades e magias, encerra efeitos temporários do módulo e reajusta os usos que dependem de atributo.</p>`,
      [
        { valor: "todos", rotulo: `Todos os personagens dos jogadores (${personagensDosJogadores().length})` },
        ...(selecionados.length ? [{ valor: "sel", rotulo: `Só os tokens selecionados (${selecionados.length})` }] : []),
      ]);
      if (!escolha) return;
      lista = escolha.valor === "sel" ? selecionados : personagensDosJogadores();
    } else {
      lista = [game.user.character].filter(Boolean);
    }
  }
  if (!lista.length) return ui.notifications.warn("Ekhoria: nenhum personagem para o novo dia.");
  for (const a of lista) await novoDiaPara(a);
  ChatMessage.create({
    speaker: { alias: "Ekhoria" },
    content: `<div class="ekhoria-card"><h3>🌅 Novo dia</h3><p>${lista.map((a) => esc(a.name)).join(", ")} recuperam os usos diários.</p></div>`,
  });
}

// ─────────────────────────────────────────────
//  DIÁLOGOS
// ─────────────────────────────────────────────

// Um formulário, um botão. Devolve os campos como objeto, ou null se fechar.
async function formulario(titulo, html, rotuloOk = "Usar") {
  const V2 = foundry.applications?.api?.DialogV2;
  const ler = (form) => Object.fromEntries(new FormData(form).entries());
  // rejectClose: false faz fechar a janela devolver null em vez de lançar erro.
  // Nada de try/catch aqui: ele também engoliria um erro de verdade no callback.
  if (V2) {
    return V2.prompt({
      window: { title: titulo },
      classes: ["ekhoria-dialogo"],
      content: html,
      ok: { label: rotuloOk, callback: (_ev, botao) => ler(botao.form) },
      rejectClose: false,
    });
  }
  return new Promise((resolve) => new Dialog({
    title: titulo,
    content: `<form>${html}</form>`,
    buttons: { ok: { label: rotuloOk, callback: (h) => resolve(ler((h[0] ?? h).querySelector("form"))) } },
    default: "ok",
    close: () => resolve(null),
  }, { classes: ["dialog", "ekhoria-dialogo"] }).render(true));
}

async function escolher(titulo, intro, opcoes) {
  const radios = opcoes.map((o, i) => `
    <label style="display:block;margin:2px 0"><input type="radio" name="valor" value="${esc(o.valor)}" ${i === 0 ? "checked" : ""}> ${o.rotulo}</label>`).join("");
  return formulario(titulo, `${intro}${radios}`, "Confirmar");
}

// ─────────────────────────────────────────────
//  USAR
// ─────────────────────────────────────────────

// Botão de conjurar de uma Carga de Arcanita (aba Magias): em vez do cartão
// simples do OD2, abre as habilidades que aceitam sacrificar essa Carga e rola
// o que a regra manda. O espaço é gasto pelo próprio fluxo do Usar.
async function usarMagiaDeEspaco(actor, magia) {
  const ctx = contexto(actor);
  const circulo = circuloDaMagia(magia, TRADICAO[norm(ctx.classe)] ?? "arcane");
  const cabem = poderesDe(ctx).filter(({ poder }) => {
    if (!poder.magia) return false;
    const minimos = (poder.opcoes ?? []).length ? poder.opcoes.map((o) => poder.magia.minimo(o.valor)) : [poder.magia.minimo(null)];
    return Math.min(...minimos) <= circulo;
  });
  if (!cabem.length) return ui.notifications.warn(`Ekhoria: nenhuma habilidade de ${actor.name} usa uma magia de ${circulo}º círculo.`);
  let escolhido = cabem[0];
  if (cabem.length > 1) {
    const r = await escolher(`${magia.name} — usar em`, "", cabem.map((d, i) => ({ valor: `p${i}`, rotulo: `<strong>${esc(d.poder.rotulo ?? d.poder.nome)}</strong>` })));
    if (!r) return;
    escolhido = cabem[Number(r.valor.slice(1))];
  }
  return executar(ctx, escolhido, { magiaFixa: magia.id });
}

const MAGIA_DE_ESPACO = /^Carga de Arcanita \(\dº círculo\)$/;

// Dados na ficha: cada habilidade automatizada ganha um botão de rolar ao lado
// do nome (Ecos, Pulso de Arcanita...), e o conjurar das Cargas passa pelo Usar.
function dadosNaFicha(sheet) {
  const actor = sheet.actor;
  if (!actor?.isOwner || actor.type !== "character") return;
  const raiz = sheet.element instanceof HTMLElement ? sheet.element : sheet.element?.[0];
  if (!raiz) return;
  const ctx = contexto(actor);

  const porItem = new Map();
  for (const d of poderesDe(ctx)) {
    if (!d.item) continue;
    if (!porItem.has(d.item.id)) porItem.set(d.item.id, []);
    porItem.get(d.item.id).push(d);
  }
  for (const [id, lista] of porItem) {
    for (const li of raiz.querySelectorAll(`li.item[data-item-id="${id}"]`)) {
      const alvo = li.querySelector(".ability");
      if (!alvo || alvo.querySelector(".ekhoria-rolar")) continue;
      for (const d of lista) {
        const a = document.createElement("a");
        a.className = "ekhoria-rolar";
        const nome = d.poder.rotulo ?? d.poder.nome;
        a.title = `Usar: ${nome}`;
        // Item com um poder só: o dado basta. Escola com vários Ecos: o nome de cada um.
        a.innerHTML = `<i class="fas fa-dice-d20"></i>${lista.length > 1 ? ` ${esc(nome.replace(/^Eco /, ""))}` : ""}`;
        a.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); executar(contexto(actor), d); });
        alvo.append(a);
      }
    }
  }

  for (const li of raiz.querySelectorAll("li.item[data-item-id]")) {
    const magia = actor.items.get(li.dataset.itemId);
    if (magia?.type !== "spell" || !MAGIA_DE_ESPACO.test(magia.name.normalize("NFC")) || li.dataset.ekhoriaEspaco) continue;
    li.dataset.ekhoriaEspaco = "1";
    // Captura: roda antes do clique do OD2 no próprio botão e o impede.
    li.addEventListener("click", (ev) => {
      if (!ev.target.closest(".spell-cast")) return;
      ev.preventDefault(); ev.stopPropagation();
      usarMagiaDeEspaco(actor, magia);
    }, true);
  }
}
// Pontos de talento: o OD2 dá a reserva do Ladrão (2 + DES, +2 no 3º, 6º e 10º)
// a qualquer ficha com talentos, mas cada talento para em 1–5 (base 2 + até 3
// pontos). Com só dois talentos, como no Couraçado (Treinamento de Sombras),
// sobram pontos que nenhum seletor aceita e a ficha mostra "Restantes" para
// sempre. Aqui o total exibido vira o que dá para gastar de fato. O Ladrão,
// com cinco talentos, nunca chega ao teto e não muda.
function pontosDeTalento(sheet) {
  const sys = sheet.actor?.system;
  if (sheet.actor?.type !== "character" || !sys?.has_rogue_talents) return;
  const raiz = sheet.element instanceof HTMLElement ? sheet.element : sheet.element?.[0];
  const resumo = raiz?.querySelector(".rogue-talent-points-summary");
  if (!resumo) return;
  const bonus = sys.rogue_talent_race_bonus ?? {};
  const teto = (sys.available_rogue_talents ?? [])
    .reduce((s, t) => s + Math.max(0, 3 - (bonus[t.key] || 0)), 0);
  const total = sys.rogue_talent_total_points_available;
  if (!(total > teto)) return;
  const gastos = sys.rogue_talent_points_spent;
  const [pontos, restantes] = resumo.children;
  if (!pontos || !restantes) return;
  pontos.innerHTML = `<strong>Pontos</strong>: ${gastos} / ${teto}`;
  restantes.textContent = `(Restantes: ${Math.max(0, teto - gastos)})`;
  resumo.title = `A reserva do Ladrão daria ${total}, mas ${teto} já deixam todos os talentos em 1–5.`;
}

for (const gancho of ["renderOD2CharacterSheet", "renderActorSheet"]) {
  Hooks.on(gancho, dadosNaFicha);
  Hooks.on(gancho, pontosDeTalento);
}

function atorPadrao() {
  return canvas?.tokens?.controlled?.[0]?.actor ?? game.user.character ?? null;
}

async function usar(actor = atorPadrao(), nomePoder = null) {
  if (!actor) return ui.notifications.warn("Ekhoria: selecione o token do personagem (ou defina o seu personagem nas configurações de usuário).");
  if (!actor.isOwner) return ui.notifications.warn(`Ekhoria: você não controla ${actor.name}.`);
  await sincronizar(actor);
  const ctx = contexto(actor);
  const disponiveis = poderesDe(ctx);
  const buffs = actor.getFlag(MOD, "buffs") ?? [];

  let escolhido = null;
  if (nomePoder) {
    escolhido = disponiveis.find((d) => norm(d.poder.nome) === norm(nomePoder));
    if (!escolhido) return ui.notifications.warn(`Ekhoria: ${actor.name} não tem "${nomePoder}" disponível.`);
  } else {
    if (!disponiveis.length && !buffs.length) {
      return ui.notifications.info(`Ekhoria: ${actor.name} não tem poderes automatizados. As habilidades continuam na aba Classe.`);
    }
    const pool = itemDe(actor, "Ecos de Mutação");
    const resumoUso = ({ poder, item }) => {
      if (poder.gasto === "eco" && pool) { const u = usosDe(pool, ctx.nivel); return ` — Ecos: ${u.livres}/${u.max}`; }
      if (poder.gasto === "uso") { const u = usosDe(item, ctx.nivel); return u.max ? ` — ${u.livres}/${u.max}` : ""; }
      if (poder.magia) return " — sacrifica espaço de magia";
      return "";
    };
    const opcoes = [
      ...disponiveis.map((d, i) => ({ valor: `p${i}`, rotulo: `<strong>${esc(d.poder.rotulo ?? d.poder.nome)}</strong>${resumoUso(d)}` })),
      ...buffs.map((b, i) => ({ valor: `b${i}`, rotulo: `🎲 ${esc(b.rotulo)}` })),
      ...buffs.map((b, i) => ({ valor: `x${i}`, rotulo: `✖ Encerrar: ${esc(b.rotulo)}` })),
    ];
    const r = await escolher(`${actor.name} — usar`, "", opcoes);
    if (!r) return;
    const tipo = r.valor[0], idx = Number(r.valor.slice(1));
    if (tipo === "b") return rolarBuff(actor, buffs[idx], ctx);
    if (tipo === "x") return actor.setFlag(MOD, "buffs", buffs.filter((_, i) => i !== idx));
    escolhido = disponiveis[idx];
  }
  return executar(ctx, escolhido);
}

async function executar(ctx, { poder, item }, { magiaFixa = null } = {}) {
  const actor = ctx.actor;

  // 1. Escolhas do poder (opção, elemento, magia sacrificada) num formulário só.
  let campos = "";
  const opcoes = (poder.opcoes ?? []).filter((o) => !o.nivel || ctx.nivel >= o.nivel);
  if (opcoes.length) {
    campos += opcoes.map((o, i) => `
      <label style="display:block;margin:2px 0"><input type="radio" name="opcao" value="${o.valor}" ${i === 0 ? "checked" : ""}> ${o.rotulo}</label>`).join("");
  }
  if (poder.elemento) {
    campos += `<div class="form-group"><label>Elemento</label><select name="elemento">
      ${["Fogo", "Frio", "Eletricidade", "Ácido"].map((e) => `<option>${e}</option>`).join("")}</select></div>`;
  }
  const tradicao = TRADICAO[norm(ctx.classe)] ?? "arcane";
  if (poder.magia) {
    // O mínimo pode depender da opção (Oferenda de 3º pede magia de 3º ou mais):
    // listamos a partir do menor mínimo possível e conferimos depois.
    const menor = Math.min(...(opcoes.length ? opcoes.map((o) => poder.magia.minimo(o.valor)) : [poder.magia.minimo(null)]));
    // Vindo do botão de conjurar de uma magia (Carga de Arcanita), só ela entra.
    const livres = espacosLivres(actor, menor, tradicao).filter((l) => !magiaFixa || l.magia.id === magiaFixa);
    if (!livres.length) {
      if (magiaFixa) return ui.notifications.warn(`Ekhoria: ${actor.items.get(magiaFixa)?.name ?? "essa magia"} não tem espaço livre de ${menor}º círculo ou mais.`);
      return ui.notifications.warn(`Ekhoria: ${actor.name} não tem magia memorizada livre de ${menor}º círculo ou mais para sacrificar.`);
    }
    campos += `<div class="form-group"><label>Sacrificar</label><select name="magia">
      ${livres.map((l) => `<option value="${l.magia.id}">${esc(l.magia.name)} — ${l.circulo}º círculo (${l.livres} livre${l.livres > 1 ? "s" : ""})</option>`).join("")}
      </select></div>`;
  }

  let dados = {};
  if (campos) {
    dados = await formulario(poder.rotulo ?? poder.nome, campos);
    if (!dados) return;
  }
  const escolha = dados.opcao ?? opcoes[0]?.valor ?? null;

  // 2. Conferir e pagar o custo — antes de rolar, para não postar um poder que
  //    não podia ser usado.
  let magia = null, circulo = 0;
  if (poder.magia) {
    magia = actor.items.get(dados.magia);
    circulo = magia ? circuloDaMagia(magia, tradicao) : 0;
    const minimo = poder.magia.minimo(escolha);
    if (!magia || circulo < minimo) {
      return ui.notifications.warn(`Ekhoria: essa opção pede sacrificar uma magia de ${minimo}º círculo ou mais.`);
    }
  }
  if (poder.gasto === "uso") {
    const u = usosDe(item, ctx.nivel);
    if (u.max && !u.livres) return ui.notifications.warn(`Ekhoria: ${poder.nome} já foi usado todas as vezes hoje (${u.max}).`);
    if (u.max) await gastarUso(item, ctx.nivel);
  }
  if (poder.gasto === "eco") {
    const pool = itemDe(actor, "Ecos de Mutação");
    if (!pool) return ui.notifications.warn("Ekhoria: falta a habilidade Ecos de Mutação na ficha.");
    if (!usosDe(pool, ctx.nivel).livres) return ui.notifications.warn("Ekhoria: os Ecos de hoje acabaram.");
    await gastarUso(pool, ctx.nivel);
  }
  if (magia && !(await gastarEspaco(magia))) {
    return ui.notifications.warn(`Ekhoria: ${magia.name} não tem espaço livre.`);
  }

  // 3. Resolver.
  const res = poder.rolar(ctx, escolha, { elemento: dados.elemento, circulo }) ?? {};
  const partes = [];
  const rolagens = [];
  let duracao = null;

  if (res.texto) partes.push(`<p>${res.texto}</p>`);
  if (magia) partes.push(`<p class="ekhoria-custo">Sacrificou <strong>${esc(magia.name)}</strong> (${circulo}º círculo).</p>`);

  for (const r of res.rolagens ?? []) {
    const formula = r.eco && ctx.aguia ? maisPorDado(r.formula) : r.formula;
    const roll = await new Roll(formula).evaluate();
    rolagens.push(roll);
    if (r.duracao) duracao = roll.total;
    let extra = "";
    if (r.metadeEmSi) extra = `<p class="ekhoria-custo">${esc(actor.name)} sofre <strong>${Math.floor(roll.total / 2)}</strong>, sem JP.</p>`;
    partes.push(`<div class="ekhoria-rolagem"><span>${esc(r.rotulo)}</span>${await roll.render()}${extra}</div>`);
  }

  if (res.chance) {
    const roll = await new Roll("1d6").evaluate();
    rolagens.push(roll);
    const ok = roll.total <= res.chance;
    partes.push(`<div class="ekhoria-rolagem"><span>Chance 1–${res.chance} em 1d6</span>${await roll.render()}
      <p class="ekhoria-resultado ${ok ? "ok" : "falha"}">${ok ? "Sucesso" : "Falha"}</p></div>`);
  }

  if (res.moral) partes.push(await testeDeMoral(res.moral, rolagens));

  if (res.ca) {
    await actor.createEmbeddedDocuments("ActiveEffect", [{
      name: `${poder.nome}: +${res.ca.valor} CA`,
      img: item?.img ?? "icons/svg/shield.svg",
      changes: [{ key: "system.ac_extra", mode: CONST.ACTIVE_EFFECT_MODES.ADD, value: String(res.ca.valor) }],
      duration: duracao ? { rounds: duracao, startRound: game.combat?.round ?? 0, combat: game.combat?.id ?? null } : {},
      flags: { [MOD]: { temporario: true, rodadas: duracao, inicio: game.combat?.round ?? null } },
    }]);
    partes.push(`<p class="ekhoria-custo">+${res.ca.valor} na CA aplicado à ficha${duracao ? ` por ${duracao} rodada(s). Em combate, sai sozinho ao fim da duração` : ""}; fora dele, sai no Novo dia.</p>`);
  }

  if (res.buff) {
    const buffs = actor.getFlag(MOD, "buffs") ?? [];
    await actor.setFlag(MOD, "buffs", [...buffs.filter((b) => b.rotulo !== res.buff.rotulo), res.buff]);
    partes.push(`<p class="ekhoria-custo">Ativo até o Novo dia ou até você encerrar. Role o extra pela macro <em>Usar habilidade</em> a cada acerto.</p>`);
  }
  if (res.guardarElemento) await actor.setFlag(MOD, "elemento", res.guardarElemento);
  if (res.recuperaEcos) {
    const pool = itemDe(actor, "Ecos de Mutação");
    if (pool) await pool.update({ "flags.olddragon2e.-=daily-uses": null });
  }

  return postarCard(actor, poder.rotulo ?? poder.nome, item, partes, rolagens);
}

async function rolarBuff(actor, buff, ctx) {
  const formula = buff.eco && ctx.aguia ? maisPorDado(buff.formula) : buff.formula;
  const roll = await new Roll(formula).evaluate();
  return postarCard(actor, buff.rotulo, null,
    [`<div class="ekhoria-rolagem"><span>Dano extra</span>${await roll.render()}</div>`], [roll]);
}

// "Teste de Moral contra 2d6 + nível": o poder rola 2d6 + bônus, e cada alvo
// falha se o total passar a Moral dele — o mesmo sentido do Teste de Moral do
// OD2, em que 2d6 acima da Moral é fuga. Dados iguais valem para todos os alvos.
async function testeDeMoral(moral, rolagens) {
  const roll = await new Roll(`2d6 + ${moral.bonus}`).evaluate();
  rolagens.push(roll);
  const faces = roll.dice[0]?.results?.map((r) => r.result) ?? [];
  const dupla = faces.length === 2 && faces[0] === faces[1];
  let html = `<div class="ekhoria-rolagem"><span>Teste de Moral (2d6 ${sinal(moral.bonus)})</span>${await roll.render()}
    ${dupla ? `<p class="ekhoria-resultado ok">Dados iguais (${faces[0]} e ${faces[1]})!</p>` : ""}</div>`;

  const alvos = [...(game.user.targets ?? [])].map((t) => t.actor).filter(Boolean);
  if (!alvos.length) {
    return `${html}<p class="ekhoria-custo">Sem alvos marcados (tecla T): compare o total com a Moral de cada ${moral.rotuloAlvo}. Falha quem tiver Moral menor que o total.</p>`;
  }
  const linhas = alvos.map((a) => {
    if (a.type !== "monster") return `<tr><td>${esc(a.name)}</td><td colspan="2">não é monstro: decida na mesa</td></tr>`;
    if (!moral.alvo(a)) return `<tr><td>${esc(a.name)}</td><td colspan="2">não afetado (não são ${moral.rotuloAlvo})</td></tr>`;
    const mo = Number(a.system.mo);
    const dv = parseInt(a.system.dv, 10) || 0;
    if (!Number.isFinite(mo)) return `<tr><td>${esc(a.name)}</td><td colspan="2">sem Moral na ficha</td></tr>`;
    const falhou = roll.total > mo;
    return `<tr><td>${esc(a.name)}<br><small>DV ${dv}, Moral ${mo}</small></td>
      <td class="${falhou ? "falha" : "ok"}">${falhou ? "falha" : "passa"}</td>
      <td>${falhou ? moral.consequencia(dv, dupla) : "imune por ora"}</td></tr>`;
  }).join("");
  return `${html}<table class="ekhoria-alvos">${linhas}</table>`;
}

async function postarCard(actor, titulo, item, partes, rolagens) {
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    rolls: rolagens,
    sound: rolagens.length ? CONFIG.sounds?.dice : undefined,
    content: `<div class="ekhoria-card">
      <h3>${item?.img ? `<img src="${item.img}" width="24" height="24"> ` : ""}${esc(titulo)}</h3>
      ${partes.join("\n")}</div>`,
  });
}

// ─────────────────────────────────────────────
//  DOSES (substâncias alquímicas)
// ─────────────────────────────────────────────
//
// O livro manda o Mestre rolar o vício EM SEGREDO, então essa rolagem vai só
// para o Mestre. A dose sai do inventário.

async function nomesDeSubstancias() {
  const pack = game.packs.get(`${MOD}.ekhoria-itens`);
  if (!pack) return new Set();
  const idx = await pack.getIndex({ fields: ["folder"] });
  const pastas = pack.folders?.filter((f) => /Substâncias/i.test(f.name)).map((f) => f.id) ?? [];
  return new Set(idx.filter((e) => pastas.includes(e.folder)).map((e) => norm(e.name)));
}

async function tomarDose(actor = atorPadrao()) {
  if (!actor?.isOwner) return ui.notifications.warn("Ekhoria: selecione o token do personagem.");
  const nomes = await nomesDeSubstancias();
  const doses = actor.items.filter((i) => nomes.has(norm(i.name)) && (Number(i.system.quantity) || 0) > 0);
  if (!doses.length) return ui.notifications.info(`Ekhoria: ${actor.name} não tem substâncias no inventário.`);

  const ctx = contexto(actor);
  const marcado = ctx.tem("Metabolismo Marcado");
  const dados = await formulario("Tomar dose", `
    <div class="form-group"><label>Substância</label><select name="dose">
      ${doses.map((d) => `<option value="${d.id}">${esc(d.name)} (${d.system.quantity})</option>`).join("")}</select></div>
    <label style="display:block"><input type="checkbox" name="coquetel"> Coquetel (duas substâncias; chance de vício +1)</label>
    <label style="display:block"><input type="checkbox" name="semTeste"> Sem teste de vício (Maestria em Dosagem ou Extrato de Mandra no limite seguro)</label>`,
  "Tomar");
  if (!dados) return;
  const dose = actor.items.get(dados.dose);
  if (!dose) return;
  await dose.update({ "system.quantity": Math.max(0, (Number(dose.system.quantity) || 0) - 1) });

  const partes = [`<p>${esc(dose.system.description || "")}</p>`];
  if (!dados.semTeste) {
    const chance = Math.max(1, 2 + (dados.coquetel ? 1 : 0) - (marcado ? 1 : 0));
    const roll = await new Roll("1d6").evaluate();
    const gms = game.users.filter((u) => u.isGM).map((u) => u.id);
    await ChatMessage.create({
      speaker: { alias: "Ekhoria — vício" },
      whisper: gms, blind: true, rolls: [roll],
      content: `<div class="ekhoria-card"><h3>Teste de vício: ${esc(actor.name)}</h3>
        <p>${esc(dose.name)}${dados.coquetel ? " (coquetel)" : ""}. Chance 1–${chance} em 1d6.</p>
        ${await roll.render()}
        <p class="ekhoria-resultado ${roll.total <= chance ? "falha" : "ok"}">${roll.total <= chance ? "Viciou (ou agravou): aplique Vício e Abstinência." : "Sem vício desta vez."}</p></div>`,
    });
    partes.push(`<p class="ekhoria-custo">O Mestre rolou o vício em segredo.</p>`);
  }
  return postarCard(actor, `Tomou: ${dose.name}`, dose, partes, []);
}

// ─────────────────────────────────────────────
//  EFEITOS TEMPORÁRIOS EM COMBATE
// ─────────────────────────────────────────────
//
// O Foundry conta a duração em rodadas, mas não apaga o efeito ao fim dela. O
// OD2 não tem aba de efeitos, então um +2 na CA esquecido ficaria invisível e
// eterno. Quem apaga é o Mestre (um só cliente, para não apagar duas vezes).

Hooks.on("updateCombat", async (combate, mudanca) => {
  if (!game.user.isGM || !("round" in mudanca)) return;
  for (const c of combate.combatants) {
    const a = c.actor;
    if (!a) continue;
    const vencidos = a.effects.filter((e) => {
      const f = e.getFlag(MOD, "temporario") && e.flags[MOD];
      return f && f.rodadas && f.inicio !== null && combate.round >= f.inicio + f.rodadas;
    }).map((e) => e.id);
    if (vencidos.length) await a.deleteEmbeddedDocuments("ActiveEffect", vencidos);
  }
});

// ─────────────────────────────────────────────
//  ATALHOS NA FICHA
// ─────────────────────────────────────────────

const botoesNaFicha = (sheet, botoes) => {
  const actor = sheet.actor;
  if (!actor || actor.type !== "character" || !actor.isOwner) return;
  if (botoes.some((b) => b.class === "ekhoria-usar")) return;
  botoes.unshift({
    label: "Usar", class: "ekhoria-usar", icon: "fas fa-bolt",
    onclick: () => usar(actor),
  });
  if (game.user.isGM) {
    botoes.unshift({
      label: "Novo dia", class: "ekhoria-novo-dia", icon: "fas fa-sun",
      onclick: () => novoDia([actor]),
    });
  }
};
for (const gancho of ["getOD2CharacterSheetHeaderButtons", "getActorSheetHeaderButtons"]) {
  Hooks.on(gancho, botoesNaFicha);
}

// Classe nova na ficha: Lito-arcanista ganha as Cargas de Arcanita na hora.
const MUDA_EFEITOS = ["class", "race", "class_ability", "race_ability"];
for (const gancho of ["createItem", "deleteItem"]) {
  Hooks.on(gancho, (item, _opts, userId) => {
    if (userId !== game.user.id || item.parent?.type !== "character") return;
    if (!MUDA_EFEITOS.includes(item.type) && !norm(item.name).startsWith(norm("Cristal de Centelha"))) return;
    // Várias habilidades chegam juntas ao pôr raça/classe: junta numa chamada só.
    clearTimeout(sincronizarDepois[item.parent.id]);
    sincronizarDepois[item.parent.id] = setTimeout(() =>
      sincronizar(item.parent).catch((e) => console.error("Ekhoria | sincronizar:", e)), 500);
  });
}
const sincronizarDepois = {};

// Reajusta os usos quando o nível ou um atributo muda.
Hooks.on("updateActor", (actor, mudanca, _opts, userId) => {
  if (userId !== game.user.id || actor.type !== "character") return;
  const s = mudanca.system ?? {};
  if ("level" in s || ["forca", "destreza", "constituicao", "inteligencia", "sabedoria", "carisma"].some((k) => k in s)) {
    sincronizar(actor).catch((e) => console.error("Ekhoria | sincronizar:", e));
  }
});

export const habilidadesApi = { usar, novoDia, sincronizar, tomarDose, poderes: PODERES };
