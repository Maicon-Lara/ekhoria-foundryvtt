// Lista Comum de Ecos do Marcado — transcrita do Livro de Mecânicas.
//
// POR QUE SÃO ITENS SEPARADOS: o Marcado não recebe os Ecos, ele os ESCOLHE.
// Começa com o Vurk (obrigatório) mais um de Iniciado à escolha, e ganha +1 da
// Lista Comum no 3º, no 6º e no 10º nível. Uma lista fechada dentro da
// descrição da habilidade mostraria a todo Marcado sete Ecos que ele não tem.
// Como class_ability avulsa, o jogador arrasta só os que aprendeu — mesmo
// desenho das Escolas, pelo mesmo motivo.
//
// Os Ecos das Escolas NÃO estão aqui: aqueles vêm junto com a Escola, sem
// escolha, e por isso moram no texto dela (avulsas.mjs).
//
// `level` é o nível do Estágio que libera o Eco (Iniciado 1º, Adepto 6º,
// Mestre 11º) — é o que faz a ficha do OD2 só listar o que o personagem já
// pode usar. Nenhum deles tem `usos_dia`: todos saem do MESMO pool, contado na
// habilidade "Ecos de Mutação".

const PASTA = "Marcado (Ecos)";
const IC = "systems/olddragon2e/assets/icons";

// O classificador de ícones do módulo casa por palavra do nome, e nome de Eco é
// palavra Pré-Primeva — nenhuma regra pegaria. O ícone vem do efeito.
const ecos = [
  // ── Iniciado (1º) ─────────────────────────────────────────────────────────
  {
    nome: "Eco Vurk (Iniciado)",
    level: 1,
    img: `${IC}/unarmed.svg`,
    desc:
      "<p>Libera calor concentrado pelas mãos ou expele uma chama curta. No momento do uso, o jogador escolhe um dos dois efeitos:</p>" +
      "<p><strong>Leque de fogo</strong> (como <em>Mãos Flamejantes</em>): abrindo as mãos em leque, o Marcado solta um jato triangular de fogo que " +
      "alcança <strong>3 m + 1 m por nível</strong>. Cada criatura na área sofre <strong>1d3 + 2 por nível do Marcado</strong> " +
      "(bônus máximo +20) de dano de fogo. <strong>JPD</strong> reduz o dano à metade.</p>" +
      "<p><strong>Brasa</strong> (como <em>Luz</em>): um objeto tocado passa a brilhar como uma tocha, iluminando um raio de " +
      "<strong>6 m</strong> por <strong>12 turnos</strong>. Lançada nos olhos de um alvo a até <strong>3 m + 1,5 m por nível</strong>, " +
      "a vítima faz <strong>JPS</strong>; se falhar, fica <strong>cega</strong> até o fim da duração, e a brasa se apaga sem outro efeito.</p>" +
      "<p><strong>Todo Marcado começa com este Eco</strong>, e é o único que ninguém escolhe: " +
      "ele já vem dentro da classe.</p>",
  },
  {
    nome: "Eco Grahl (Iniciado)",
    level: 1,
    img: `${IC}/brain.svg`,
    desc:
      "<p>As cordas vocais mutadas descarregam um berro subsônico que colapsa o equilíbrio de " +
      "quem tem pouca massa. Funciona como <em>Sono</em>, mas os alvos <strong>não dormem</strong>: " +
      "caem tontos, vomitando, incapazes de agir pela duração.</p>" +
      "<p><strong>Alcance</strong> 72 m. <strong>Duração</strong> 4d4 turnos. <strong>Sem Jogada de Proteção.</strong></p>" +
      "<p>Afeta <strong>1d4+1 DV</strong> de criaturas para cada 5 níveis do Marcado (1d4+1 até o 5º nível, " +
      "2×(1d4+1) do 6º ao 10º, 3×(1d4+1) do 11º em diante). As criaturas com menos DV dentro do alcance " +
      "são afetadas primeiro; os DV que sobrarem na contagem se perdem. Enquanto durar o efeito, os alvos " +
      "são atacados como <strong>indefesos</strong>.</p>",
  },
  {
    nome: "Eco Bhek (Iniciado)",
    level: 1,
    img: `${IC}/armor.svg`,
    desc:
      "<p>A musculatura trava em contração total e o Marcado vira uma coisa dura de acertar: " +
      "<strong>+2 na CA por 1d4+1 rodadas</strong>.</p>" +
      "<p>Enquanto durar, ele <strong>não pode correr nem recuar</strong> — só andar e atacar.</p>",
  },

  // ── Adepto (6º) ───────────────────────────────────────────────────────────
  {
    nome: "Eco Sorv (Adepto)",
    level: 6,
    img: `${IC}/throw.svg`,
    desc:
      "<p>Glândulas sob a língua projetam um jato de bile corrosiva. Funciona como <em>Flecha Ácida</em>.</p>" +
      "<p>O Marcado faz uma <strong>jogada de ataque à distância</strong> contra um alvo a até <strong>45 m</strong>. " +
      "Se acertar, causa <strong>1d4 de dano ácido regressivo</strong>: a bile continua corroendo nas rodadas seguintes, " +
      "com 1 ponto a menos por rodada (um 3 vira 2 na segunda rodada, 1 na terceira, e acaba). " +
      "<strong>JPD</strong> reduz o dano à metade.</p>",
  },
  {
    nome: "Eco Klaum (Adepto)",
    level: 6,
    img: `${IC}/movement.svg`,
    desc:
      "<p>As fibras das pernas incham e queimam reservas de uma vez. Funciona como a versão " +
      "<em>Velocidade</em> de <em>Lentidão</em>, <strong>só sobre o próprio Marcado</strong>.</p>" +
      "<p>Por <strong>3 turnos</strong>, o deslocamento dele dobra, os ataques que ele faz são " +
      "<strong>Fáceis</strong>, os ataques contra ele são <strong>Difíceis</strong>, e ele recebe " +
      "<strong>1 ataque extra por rodada</strong>.</p>" +
      "<p>Ao terminar, ele fica <strong>fatigado por 1 turno</strong> (−2 em tudo).</p>",
  },

  // ── Mestre (11º) ──────────────────────────────────────────────────────────
  {
    nome: "Eco Ghorr (Mestre)",
    level: 11,
    img: `${IC}/spells.svg`,
    desc:
      "<p>O Marcado deixa de conter o calor que vem acumulando e o solta de uma vez, a partir " +
      "do próprio corpo. Funciona como <em>Bola de Fogo</em>, mas a explosão é <strong>centrada nele " +
      "mesmo</strong>.</p>" +
      "<p>A explosão tem <strong>6 m de raio</strong> e se adapta ao espaço disponível. Causa " +
      "<strong>1d6 de dano de fogo por nível</strong> do Marcado (máximo 10d6). Os outros na área " +
      "fazem <strong>JPD</strong> para sofrer metade. O Marcado sofre <strong>metade do dano, sem direito a JP</strong>.</p>" +
      "<p><em>É o Eco que mais mata Marcados.</em></p>",
  },
  {
    nome: "Eco Ulnn (Mestre)",
    level: 11,
    img: `${IC}/natural-weapon.svg`,
    desc:
      "<p>A carne se lembra de que já foi outra coisa. Funciona como <em>Metamorfosear-se</em>, " +
      "limitado a <strong>criaturas que o Marcado já consumiu</strong>: a forma vem do que ele " +
      "bebeu, não da imaginação.</p>" +
      "<p>Por <strong>6 turnos + 1 por nível</strong>, o corpo assume a forma de um tipo de criatura com no máximo " +
      "<strong>o dobro dos DV</strong> do Marcado. Ele se parece com aquele tipo de criatura, mas nunca copia um indivíduo específico.</p>" +
      "<p>Ele mantém os próprios <strong>DV, PV e JP</strong>. Ganha os <strong>ataques físicos e os movimentos</strong> " +
      "da forma (garras, voo, nado), mas não as habilidades especiais que não sejam físicas, como imunidades, " +
      "resistências e baforadas. Transformado, <strong>não pode liberar outros Ecos</strong>. Se morrer assim, volta à forma original.</p>",
  },
];

// A nota de uso é a mesma das Escolas: o OD2 não deixa soltar class_ability
// direto no personagem, tem de ser dentro do item da classe.
const COMO_ADICIONAR =
  "<hr><p><strong>Como adicionar na ficha:</strong> o sistema não aceita soltar uma habilidade de classe direto no personagem. Abra o item da <strong>classe Marcado que já está na ficha</strong> (aba Classe, clique no nome) e arraste este Eco <strong>para dentro dessa janela</strong>.</p>" +
  "<p><em>Lembre do pool:</em> todos os Ecos gastam os mesmos usos diários, contados na habilidade <strong>Ecos de Mutação</strong> — inclusive os da sua Escola.</p>";

// O Vurk não é escolha: vai embutido na classe Marcado (classes.mjs) e, por
// herança, nas variantes por Escola. Fica fora da Lista Comum do compêndio
// para ninguém arrastar um segundo Vurk para dentro da classe.
export const ecoVurk = ecos.find((e) => e.nome.startsWith("Eco Vurk"));

export const ecosComuns = ecos.filter((e) => e !== ecoVurk).map((e) => ({
  ...e,
  folder: PASTA,
  desc: e.desc + COMO_ADICIONAR,
}));
