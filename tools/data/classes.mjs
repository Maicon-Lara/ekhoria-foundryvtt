// Classes (Especializações) do cenário Ekhoria — transcritas do livro
// "Ekhoria — Mecânicas para Old Dragon 2" (capítulo CLASSES).
//
// Cada classe herda o BA/JP do arquétipo base e usa uma tabela de XP de
// Especialista (ver progressoes.mjs). `dv` -> system.hp; `high_level_hp_bonus`
// -> PV fixo ganho a partir do nível 11. `restricao_racas` é informativo.
// Habilidades com evoluções por nível usam os campos level3/level6/level10.

import { progressao } from "./progressoes.mjs";
import { ecoVurk } from "./ecos.mjs";

const EQUIP_GUERREIRO_MAGIC = "Não pode usar cajados, varinhas ou pergaminhos mágicos, exceto pergaminhos de proteção.";

// `usos_dia` vira um número fixo por nível no sistema (daily_uses), e o OD2 não
// tem como derivar "igual ao seu modificador de Inteligência". Onde a regra
// amarra o uso a um modificador, o compêndio entrega o mínimo declarado (1) e
// diz onde o jogador corrige — mesmo desenho da nota de Talentos, que também
// depende de um atributo que a ficha calcula por conta própria.
const AJUSTE_USOS = (attr) =>
  `<p><em>Na ficha:</em> o compêndio traz <strong>1</strong> uso, o mínimo da regra. Com o módulo ativo, o número de caixas passa a ser o seu modificador de ${attr} sozinho (ao abrir <em>Usar habilidade</em>, no <em>Novo dia</em> ou quando o atributo ou o nível muda).</p>`;

// As três especializações arcanas de 6º círculo recebem Magias Exclusivas, e o
// texto da regra é o mesmo nas três — só mudam os nomes das magias. Escrever a
// regra uma vez evita o que já aconteceu com a Reputação: a mesma frase copiada
// em N lugares, e a correção aplicada em N-1.
const MAGIAS_EXCLUSIVAS = (classe, primeiro, terceiro, sexto, decimo) =>
  `<p>Escreve no grimório ${primeiro} (1º círculo), exclusivas de ${classe}. Magias exclusivas <strong>não precisam ser memorizadas</strong>, podem ser conjuradas <strong>1×/dia cada, além das magias diárias</strong>, e a JP contra elas é sempre um <strong>teste difícil</strong>; usos adicionais consomem um espaço de magia memorizada.</p>` +
  `<p>Aprende ${terceiro} (2º círculo) no 3º nível, ${sexto} (3º) no 6º, e ${decimo} (5º) no 10º.</p>`;

// Pontos de talento: o sistema calcula 2 + modificador de DESTREZA, fixo. Três
// classes de Ekhoria usam o maior entre Destreza e outro atributo. Isso o
// ekhoria.js corrige em tempo de execução (mesma lógica que o OD2 já usa na
// iniciativa, que compara Destreza e Sabedoria e fica com a maior).
const TALENTO_ATRIBUTO_NOTA = (attr) =>
  `<p><em>Automação:</em> o OD2 calcula os pontos de talento só por <strong>Destreza</strong>. O módulo Ekhoria corrige e usa o maior entre Destreza e <strong>${attr}</strong>, como manda o livro. Para voltar ao cálculo puro do sistema, desligue <em>Talentos pelo atributo do cenário</em> nas configurações do módulo.</p>`;

export const classes = [
  {
    nome: "Custódio Solar",
    tabela: "clerigo_esp",
    dv: 8,
    high_level_hp_bonus: 1,
    restricao_racas: ["Autokthon"],
    flavor: "<p>A Sentinela Eterna da Luz Primordial. Especialização de Clérigo, exclusiva de Autokthons.</p>",
    descricao:
      "<p>O Custódio Solar não é escolhido por deuses: <em>escolhe</em>, com plena consciência, transferir sua alma para uma Pedra da Alma e renascer como Autokthon vinculado à Luz Primordial. Sua convicção não é emprestada de divindade alguma — quando a Ordem falha, o Custódio permanece. Ao passar pelo Ritual da Renúncia, assume todas as habilidades raciais dos Autokthons.</p>",
    equipment_restrictions: {
      weapons: "Pode usar todas as armas.",
      armors: "Pode usar todas as armaduras.",
      magic_items: "Apenas itens mágicos ordeiros. Itens caóticos nunca funcionam para um Custódio.",
    },
    levels: progressao("custodio_solar"),
    habilidades: [
      { nome: "Núcleo da Chama Primordial", level: 1, desc: "<p>A fé do Custódio é alimentada por uma forja interna rítmica. Ele prepara magias divinas desde o 1º nível através de meditação diária (8 horas). Devido à sua natureza artificial, <strong>não recebe magias extras por Sabedoria</strong>. Como benefício dessa sintonização, recebe uma <strong>terceira</strong> característica de Construção Variável no 1º nível (totalizando 3 com as 2 da raça Autokthon).</p><p><em>Na ficha:</em> além das 2 escolhas da raça, o personagem precisa da habilidade de raça <strong>Construção Variável (Custódio Solar)</strong> — no compêndio <em>Ekhoria: Raças</em>, pasta \"Aprimoramentos de Classe\" — para liberar o 3º seletor.</p><p><strong>Como adicionar:</strong> o sistema <em>não</em> aceita soltar uma habilidade de raça direto no personagem. Abra o item da <strong>raça Autokthon que já está na ficha</strong> (aba Raça, clique no nome) e arraste a habilidade <strong>para dentro dessa janela</strong> — ela é sincronizada para o personagem automaticamente.</p>" },
      { nome: "Pulso de Estabilidade", level: 1, usos_dia: { 1: 1, 3: 2, 10: 3 }, desc: "<p>Uma vez por dia, a Pedra da Alma emite uma onda de Ordem. Criaturas <strong>caóticas</strong> a até 18 metros fazem um <strong>Teste de Moral</strong> contra 2d6 + o nível do Custódio.</p><ul><li><strong>Se falharem:</strong> criaturas com DV igual ou menor que a <strong>metade do nível</strong> do Custódio viram pó. As de DV maior fogem desesperadas por 1 turno.</li><li><strong>Desintegração:</strong> se a falha vier com dois dados iguais (dois 4, dois 5 ou dois 6), qualquer criatura afetada com DV <strong>até o nível</strong> do Custódio é desintegrada na hora.</li><li>Quem passa no teste fica imune ao Pulso até o próximo amanhecer.</li></ul>", level3: "<p>Pode usar o Pulso de Estabilidade 2 vezes por dia.</p>", level10: "<p>Pode usar o Pulso de Estabilidade 3 vezes por dia.</p>" },
      { nome: "Disciplina Solar", level: 3, desc: "<p>A partir do 3º nível, a Base de Ataque do Custódio é 1 maior que a do Clérigo padrão (já somada na progressão desta classe). Escolha também um destes bônus permanentes: +1 de dano com uma arma específica ou +1 na CA.</p>" },
      { nome: "Portador da Luz", level: 6, usos_dia: 1, desc: "<p>Uma vez por dia, ao ser atingido por uma criatura Caótica, reage instantaneamente para reduzir o dano à metade ou impedir efeitos colaterais do ataque (drenagem, maldições ou corrupção).</p>" },
      { nome: "Aura de Estabilidade", level: 10, desc: "<p>O Custódio tem uma aura permanente de 9 metros que funciona como <em>Proteção contra Alinhamento</em> contra criaturas caóticas. Enquanto ele estiver consciente, aliados na área recebem <strong>+2 nas JP contra efeitos caóticos</strong>.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Os feitos do Custódio tornam-se notórios, conferindo Reputação 1 em 1d6, aumentando +1 a cada nível subsequente até o máximo de 5 em 1d6.</p>" },
    ],
  },
  {
    nome: "Relicário Vivo",
    tabela: "clerigo_esp",
    dv: 8,
    high_level_hp_bonus: 1,
    restricao_racas: ["Silente"],
    flavor: "<p>A Unidade Insurgente de Breônia. Especialização de Clérigo, exclusiva de Silentes.</p>",
    descricao:
      "<p>Agente oficialmente negável do Conselho de Ônix, o Relicário Vivo existe nas sombras de outras nações — observador silencioso e eliminador de ameaças que Breônia jamais admitirá ter enviado. Apenas um Silente pode trilhar esse caminho. Após o Juramento do Vazio, se capturado ou morto, Breônia negará conhecê-lo — embora seu nome esteja gravado em ônix nos Arquivos Silenciosos.</p>",
    equipment_restrictions: {
      weapons: "Só pode usar armas cortantes.",
      armors: "Pode usar todas as armaduras.",
      magic_items: "Apenas itens mágicos caóticos. Itens ordeiros nunca funcionam.",
    },
    levels: progressao("clerigo_esp"),
    habilidades: [
      { nome: "Litania do Relicário", level: 1, desc: "<p>O Silêncio Arcano de um Silente rejeita qualquer magia que o tenha como alvo, inclusive as dele mesmo. O Relicário aprende a voltar esse poder para dentro: prepara magias divinas meditando sobre a entropia e a Anomalia, respeitando seus limites de nível e de Sabedoria, e sempre na <strong>versão reversa</strong>. <strong>Pode ser alvo das próprias magias</strong> e continua imune às magias de alvo único de outros (magias de área o afetam normalmente).</p>" },
      { nome: "Consagrar os Esquecidos", level: 1, usos_dia: { 1: 1, 3: 2, 10: 3 }, desc: "<p>Uma vez por dia, a presença do Relicário domina mortos-vivos a até 18 metros. No fim da rodada, eles fazem um <strong>Teste de Moral</strong> contra 2d6 + o nível do Relicário.</p><ul><li><strong>Se falharem:</strong> mortos-vivos com DV igual ou menor que a <strong>metade do nível</strong> do Relicário obedecem a ordens simples por 1d6 rodadas. Os de DV maior falham sem obedecer: reconhecem a autoridade e a recusam.</li><li><strong>Controle Total:</strong> se a falha vier com dois dados iguais (dois 4, dois 5 ou dois 6), qualquer morto-vivo afetado com DV <strong>até o nível</strong> do Relicário fica sob seu controle total até o próximo amanhecer.</li><li>Quem passa no teste fica imune a esta habilidade até o Relicário subir de nível.</li></ul>", level3: "<p>+1 nos testes e 2 usos por dia.</p>", level10: "<p>+2 nos testes e 3 usos por dia.</p>" },
      { nome: "Oferenda Reliquial", level: 1, desc: "<p>Funciona como a <em>Cura Milagrosa</em> do Clérigo, mas causa dano em vez de curar. O Relicário pode trocar qualquer magia memorizada por <em>Causar Ferimentos</em> de 1º círculo, que causa <strong>1d8 de dano</strong> por toque. Mortos-vivos, inclusive o próprio Relicário, são curados por esse efeito em vez de sofrer dano.</p>", level6: "<p>Pode trocar uma magia memorizada por <em>Causar Ferimentos</em> de 3º círculo, que causa 2d8 de dano.</p>", level10: "<p>Pode trocar uma magia memorizada por <em>Causar Ferimentos</em> de 5º círculo, que causa 3d8 de dano.</p>" },
      { nome: "Veredicto do Relicário", level: 10, usos_dia: 1, desc: "<p>Uma quantidade de vezes por dia igual ao seu <strong>modificador de Sabedoria (mínimo 1)</strong>, aponta para uma criatura a até 9 metros e pronuncia a sentença final. A criatura faz Jogada de Proteção de Constituição (JPC) contra Morte com Ajuste Difícil (−2). Falha: criaturas vivas sofrem 3d8 de dano mágico e mortos-vivos são instantaneamente destruídos (reduzidos a pó). Sucesso: metade do dano ou evita a destruição.</p>" + AJUSTE_USOS("Sabedoria") },
      { nome: "Reputação — Infâmia", level: 11, desc: "<p>Torna-se figura amplamente temida: obtém Infâmia 1 em 1d6, aumentando +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Narcoguerreiro",
    tabela: "guerreiro_esp",
    dv: 10,
    high_level_hp_bonus: 2,
    flavor: "<p>Onde a química se torna coragem, e a coragem se torna vício. Especialização de Guerreiro.</p>",
    descricao:
      "<p>O Narcoguerreiro transforma o próprio corpo em arma por alquimia de combate, sacrificando longevidade por vantagem tática imediata. Domina os Fungos do Degelo de Vornfell — e paga o preço em vício e degradação progressiva. Perde a habilidade Aparar, mas mantém Maestria em Arma. Sempre que consome substâncias de combate, fica sujeito às regras de Vício e Abstinência.</p>",
    equipment_restrictions: {
      weapons: "Pode usar todas as armas.",
      armors: "Pode usar todas as armaduras.",
      magic_items: EQUIP_GUERREIRO_MAGIC,
    },
    levels: progressao("guerreiro_esp"),
    habilidades: [
      { nome: "Maestria em Arma", level: 1, desc: "<p>+1 no dano com uma arma à sua escolha.</p>" },
      { nome: "Conhecimento Químico e Filtros", level: 1, usos_dia: 1, desc: "<p>Usa uma <strong>Máscara de Nurillion</strong> e é imune a <strong>Sacos de Esporos</strong> e gases tóxicos naturais. Pode beber <strong>Extrato de Mandra Diluído</strong> para curar <strong>1d6 PV</strong>, sem risco de vício, um número de vezes por dia igual ao seu modificador de Constituição (mínimo 1). Doses além desse limite curam só metade e exigem teste de vício.</p>" + AJUSTE_USOS("Constituição") },
      { nome: "Receitas de Combate", level: 1, usos_dia: { 1: 1, 6: 2, 10: 3 }, desc: "<p>Qualquer um pode beber uma dose — o Narcoguerreiro é quem <strong>conhece a receita</strong>. Com <strong>1 turno (10 min)</strong> e matéria-prima da região (os Fungos do Degelo em Vornfell, os fungos do deserto nas Areias, o que o lugar oferecer), prepara doses das drogas que conhece: <strong>1 por dia</strong>, subindo para <strong>2 no 6º nível</strong> e <strong>3 no 10º</strong>. Doses caseiras se degradam em 1d6+2 dias.</p><p>Isso não substitui o mercado negro para as raridades — <strong>Albinus</strong> exige sangue de troll das profundezas, e nenhuma receita contorna isso.</p>", level6: "<p>Prepara 2 doses por dia.</p>", level10: "<p>Prepara 3 doses por dia.</p>" },
      { nome: "Coquetel Marcial", level: 3, desc: "<p>Pode tomar <strong>duas substâncias de combate</strong> ao mesmo tempo e somar os efeitos. A chance de vício da dose combinada aumenta em 1 (1–2 vira 1–3), e qualquer penalidade ou exaustão posterior dura o dobro.</p>" },
      { nome: "Metabolismo Acelerado", level: 6, usos_dia: 1, desc: "<p><strong>Resiliência:</strong> +1 em JPC, ou +2 contra venenos. <strong>Maestria em Dosagem:</strong> uma vez por dia, pode tomar uma <strong>única</strong> substância sem teste de vício (não vale para coquetéis). <strong>Supressão de Dor:</strong> sob efeito de <strong>Nargula</strong>, ignora penalidades de movimento por ferimento, fadiga, fome ou frio por 2d6+6 horas.</p>", jp: { jpc: true } },
      { nome: "Tolerância de Elite", level: 10, desc: "<p>Cada dose de droga de combate também causa uma <strong>Efervescência</strong>: recupera 1d4 PV por rodada, por 1d4 rodadas, e dá <strong>+2 na CA</strong> enquanto durar. Com <strong>Albinus</strong>, a duração passa a 1d4 + modificador de Constituição rodadas. A regeneração não cura dano de fogo ou ácido.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Pugilista",
    tabela: "guerreiro_esp",
    dv: 10,
    high_level_hp_bonus: 2,
    flavor: "<p>A Arma Viva da Resistência Inquebrável. Especialização de Guerreiro.</p>",
    descricao:
      "<p>O Pugilista transforma o próprio corpo em arma com o calo das mãos, a velocidade dos pés e um espírito que aprendeu a não quebrar. Escolhe no 1º nível uma das Três Escolas, que define estilo, código e uma vantagem própria: <strong>Mãos de Ferro</strong> (Benellikov) dá +1 no dano desarmado; <strong>Dança do Vento</strong> (Yorugan) dá +1 na CA enquanto o Jogo de Perna estiver ativo; <strong>Punhos do Vale</strong> (Vale da Águia) dá +1 na chance de nocaute, somando ao valor do Nocauteador. Perde Aparar, mantém Maestria em Arma, sem progressões adicionais.</p>",
    equipment_restrictions: {
      weapons: "Pode usar armas pequenas e médias. Armas grandes impõem Ataque Difícil.",
      armors: "Pode usar apenas armaduras leves.",
      magic_items: EQUIP_GUERREIRO_MAGIC,
    },
    levels: progressao("guerreiro_esp"),
    habilidades: [
      { nome: "Maestria em Arma", level: 1, desc: "<p>Torna-se Mestre em uma arma à sua escolha, recebendo +1 no dano com ela.</p>" },
      { nome: "Punhos como Arma", level: 1, desc: "<p>As mãos contam como uma arma. Não sofre as penalidades normais do combate desarmado e não concede <strong>Ajuste Fácil (+2)</strong> a inimigos armados. A cada ataque, opta entre <strong>nocautear</strong> (regras normais) ou causar <strong>Dano Letal impactante</strong> de 1d4 + modificador de Força. Soqueiras, manoplas e afins não somam a esse dado — apenas permitem que o golpe conte como arma para efeitos que exijam uma.</p>", level3: "<p>O dano desarmado letal sobe para 1d6 + modificador de Força.</p>", level6: "<p>O dano desarmado letal sobe para 1d8 + modificador de Força.</p>" },
      { nome: "Jogo de Perna e Manobras", level: 3, desc: "<p><strong>Jogo de Perna:</strong> se realizar uma ação de movimento no turno, todos os ataques contra ele são Difíceis até o início da próxima rodada. <strong>Mestre de Chão:</strong> manobras para imobilizar, derrubar ou desarmar são Ações Fáceis.</p>" },
      { nome: "Calejado", level: 6, desc: "<p><strong>Resiliência:</strong> recebe +1 Ponto de Vida <strong>por nível</strong>, retroativo ao 1º; Jogadas de Proteção contra Medo tornam-se Fáceis (+2). <strong>Queixo de Aço:</strong> a chance de nocauteá-lo é reduzida em 1 (mínimo 1 em 1d6). <strong>Nocauteador:</strong> sua chance de nocaute aumenta para 1 + modificador de Força em 1d6.</p>" },
      { nome: "Ataque Rápido", level: 10, desc: "<p>Recebe um ataque extra por rodada, desde que ambos os ataques sejam desarmados ou realizados com soqueiras.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Lito-arcanista",
    tabela: "mago_esp",
    dv: 6,
    high_level_hp_bonus: 1,
    restricao_racas: ["Arkanim"],
    flavor: "<p>O Bastião Elemental da Estrutura Mineral. Especialização de Mago, exclusiva de Arkanim (Arkádia).</p>",
    descricao:
      "<p>O Lito-arcanista satura o próprio corpo com cristais de Arcanita, internalizando a Quintessência até tornar-se o vetor do poder: punhos que queimam, pele que endurece como diamante. Não conjura magias, mas continua recebendo espaços de magia até o 6º círculo, usados exclusivamente para ativar habilidades de classe. Mantém Ler Magias.</p>",
    equipment_restrictions: {
      weapons: "Pode usar armas pequenas e médias. Armas grandes apenas se forem de Arcanita.",
      armors: "Não utiliza armaduras convencionais — apenas armaduras de Arcanita e escudos leves.",
      magic_items: "Pode utilizar todos os tipos de itens mágicos.",
    },
    levels: progressao("mago_esp"),
    habilidades: [
      { nome: "Pulso de Arcanita", level: 1, desc: "<p>Ao sacrificar um espaço de magia memorizado de 1º círculo ou superior, sintoniza o núcleo com um elemento (Fogo, Frio, Eletricidade ou Ácido) e encanta os punhos ou uma arma por 1 turno por nível. Dano adicional conforme o círculo sacrificado: 1º +1d8; 3º +2d8; 5º +3d8. <strong>Concentração Marcial:</strong> se sofrer dano com o efeito ativo, faz JPC ou o efeito se dissipa (o bônus racial dos Arkanim em JPC vale neste teste). <strong>Foco Arcano:</strong> enquanto o Pulso estiver ativo, usa o modificador de Inteligência no lugar de Força ou Destreza nas jogadas de ataque com os punhos ou a arma encantada.</p>" },
      { nome: "Geometria Dérmica", level: 3, desc: "<p>Ao sacrificar uma magia de 3º círculo, realinha as placas minerais defensivamente. Escolha: <strong>Enrijecer</strong> (ativa <em>Escudo Arcano</em>) ou <strong>Geotérmica</strong> (ativa <em>Proteção Contra Temperatura</em>).</p>" },
      { nome: "Refração Rúnica", level: 6, desc: "<p>Ao sacrificar uma magia de 5º círculo, projeta uma barreira de luz sólida: todos os ataques contra o Lito-arcanista são Difíceis. Duração: 1d4 + 1 por nível turnos.</p>" },
      { nome: "Ruptura do Núcleo", level: 10, desc: "<p>Sobrecarrega o próprio núcleo para uma liberação violenta de energia, sacrificando um espaço de magia de 5º círculo: todas as criaturas num raio de 6 metros centrado no Lito-arcanista sofrem 10d6 de dano elemental (do tipo sintonizado no <em>Pulso de Arcanita</em>).</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Guardião da Centelha",
    tabela: "mago_esp",
    dv: 4,
    high_level_hp_bonus: 1,
    restricao_alinhamentos: ["ordeiro"],
    flavor: "<p>A Elite Tecnomanufaturada de Durgrann. Especialização de Mago (anões-magos), de alinhamento Ordeiro.</p>",
    descricao:
      "<p>Em Durgrann, onde engenharia é religião, os Guardiões da Centelha tratam magia como engenharia: cada feitiço tem custo calculado e margem de erro aceitável. Dominam os Cristais de Centelha como outros magos dominam componentes arcanos. Devem representar a cultura de Durgrann e ter alinhamento Ordeiro. Conjuram magias arcanas até o 6º círculo e mantêm Ler Magias e Detectar Magias.</p>",
    equipment_restrictions: {
      weapons: "Apenas armas pequenas. Armas médias ou grandes impõem Ataque Difícil.",
      armors: "Não pode usar armaduras nem escudos; se o fizer, perde a conjuração de magias e recebe apenas metade da CA.",
      magic_items: "Pode utilizar todos os tipos de itens mágicos.",
    },
    levels: progressao("mago_esp"),
    habilidades: [
      // Uma caixa por magia exclusiva, não uma pela habilidade: cada uma é
      // 1×/dia por conta própria, e o total sobe quando chega a seguinte.
      { nome: "Magias Exclusivas", level: 1, usos_dia: { 1: 2, 3: 3, 6: 4, 10: 5 }, desc: MAGIAS_EXCLUSIVAS("Guardião da Centelha", "<em>Globos de Luz</em> e <em>Consertar</em>", "<em>Fechadura Arcana</em>", "<em>Runas Explosivas</em>", "<em>Muralha de Ferro</em>") },
      { nome: "Portador da Centelha", level: 1, desc: "<p>Recebe 1 Cristal de Centelha, anexado a um objeto manufaturado à escolha, concedendo um benefício técnico: <strong>Arma</strong> (+1 na BA e +1 no dano), <strong>Joia</strong> (+1 magia memorizada, do círculo mais alto disponível) ou <strong>Vestimenta</strong> (+1 na CA). Se perder o Cristal, perde as habilidades exclusivas da especialização (mantendo conjuração, Ler Magias e Detectar Magias); para obter outro, precisa voltar a Durgrann ou passar 1d4 semanas de folga num processo de canalização arcana.</p>" },
      { nome: "Domínio da Centelha", level: 3, usos_dia: 1, desc: "<p>Enquanto estiver de posse do Cristal, conjura automaticamente, sem memorização prévia, uma das magias <em>Mãos Flamejantes</em>, <em>Luz</em> ou <em>Escudo Arcano</em>, um número de vezes por dia igual ao seu <strong>modificador de Inteligência</strong> (mínimo 1).</p>" + AJUSTE_USOS("Inteligência") },
      { nome: "Sincronia Técnica", level: 6, desc: "<p>O Guardião aprimora a ligação com o seu dispositivo. O bônus escolhido na habilidade <strong>Portador da Centelha</strong> (BA/Dano, Magia Extra ou CA) passa a ser igual ao seu <strong>modificador de Inteligência</strong> (mínimo de +1).</p>" },
      { nome: "Reajuste Rápido", level: 10, desc: "<p>A eficiência no manuseio dos cristais atinge o ápice. A conjuração das magias concedidas pela habilidade <strong>Domínio da Centelha</strong> exige agora apenas uma <strong>Ação de Movimento</strong>, permitindo que o Guardião realize outra ação ou ataque na mesma rodada. Além disso, o Guardião integra um <strong>segundo Cristal de Centelha</strong>: escolhe um segundo benefício de <em>Portador da Centelha</em> (Arma, Joia ou Vestimenta), que também escala com o modificador de Inteligência (mínimo +1).</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Diplomata",
    tabela: "ladrao_esp",
    dv: 6,
    high_level_hp_bonus: 1,
    flavor: "<p>O Arquiteto de Segredos e Alianças. Especialização de Ladrão.</p>",
    descricao:
      "<p>O Diplomata parece negociar, mas o que realmente faz é controlar informação: decide o que cada um sabe, pensa que sabe e nunca vai descobrir. É especialização de Ladrão porque rouba — apenas com palavras, sorrisos e o timing perfeito. Perde Ataque Furtivo; os Talentos de Diplomata substituem os Talentos de Ladrão.</p>",
    equipment_restrictions: {
      weapons: "Apenas armas pequenas ou médias.",
      armors: "Apenas armaduras leves.",
      magic_items: "Pode utilizar pergaminhos mágicos como se tivesse metade do seu nível.",
    },
    levels: progressao("ladrao_esp"),
    habilidades: [
      { nome: "Itens Mágicos", level: 1, desc: "<p>Sabe usar <strong>pergaminhos</strong> como um conjurador de <strong>metade do seu nível</strong> (arredondado para baixo, mínimo 1).</p>" },
      { nome: "Ouvir Ruídos", level: 1, desc: "<p>Ouve ruídos sutis em ambiente silencioso, fora de combate: chance de 1–2 em 1d6.</p>", level3: "<p>Chance de 1–3 em 1d6.</p>", level6: "<p>Chance de 1–4 em 1d6.</p>", level10: "<p>Chance de 1–5 em 1d6.</p>" },
      { nome: "Comitiva", level: 1, desc: "<p><strong>Logística:</strong> paga 25% a menos para contratar ajudantes, especialistas e mercenários. <strong>Moral:</strong> seus seguidores recebem +1 em Moral.</p>", level3: "<p>Os membros da comitiva do Diplomata fazem como Ações Fáceis os ataques para defendê-lo.</p>", level6: "<p>Os membros da comitiva ganham PV adicionais iguais ao modificador de Carisma do Diplomata.</p>", level10: "<p>Os membros da comitiva ganham bônus em JP e no dano iguais ao modificador de Carisma do Diplomata.</p>" },
      { nome: "Talentos de Diplomata", level: 1, desc: "<p>Começa com 2 pontos em cada um dos cinco talentos e 2 pontos adicionais para distribuir; máximo de 5 por talento. <strong>Bônus de Atributo:</strong> recebe, no 1º nível, pontos extras iguais ao <strong>maior modificador entre Destreza ou Carisma</strong>.</p>" + TALENTO_ATRIBUTO_NOTA("Carisma"), level3: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level6: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level10: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", rogue_talents: [
        { key: "arrombar", name: "Arrombar", description: "Abrir trancas e fechaduras para acessar correspondências e documentos." },
        { key: "culturas", name: "Culturas", description: "Heráldica, linhagens, história e etiqueta." },
        { key: "furtividade", name: "Furtividade", description: "Mover-se sem ser notado." },
        { key: "decifrar", name: "Decifrar", description: "Códigos, idiomas e alfabetos antigos." },
        { key: "dossie", name: "Dossiê", description: "Levantar dados comprometedores sobre alguém. Quanto mais pontos, mais rápido: 2 pontos, 1d6 horas; 3, 1d4 horas; 4, 1 hora; 5, 1d6 turnos." },
      ] },
      { nome: "Audiência", level: 3, desc: "<p>Ao preparar uma reunião formal, o Diplomata testa 1–2 em 1d6 + modificador de Carisma. Se passar, aplica +1 ou −1 em um Teste de Reação.</p>", level10: "<p>O ajuste aplicado passa a ser +2 ou −2.</p>" },
      { nome: "Traquejo Social", level: 6, desc: "<p>Aprende uma língua adicional por ponto do modificador de Carisma (mínimo 1).</p>" },
      { nome: "Rede de Contatos", level: 10, desc: "<p>Mediante teste de Carisma, 1d4 contatos fornecem informações obscuras ou relatos de eventos distantes.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Voraz",
    tabela: "ladrao_esp",
    dv: 6,
    high_level_hp_bonus: 1,
    flavor: "<p>O Anatomista de Campo da Irmandade Voraz. Especialização de Ladrão.</p>",
    descricao:
      "<p>Para o Voraz, a morte da presa é apenas o início da parte interessante: a dissecção metódica, a catalogação e a transformação de componentes em arma, veneno, antídoto ou armadura. Usa o medo como ferramenta tática e bússola. Segue a progressão de Ladrão Especialista e perde o Ataque Furtivo, substituído pelas habilidades desta especialização.</p>",
    equipment_restrictions: {
      weapons: "Pode usar armas pequenas ou médias. Armas grandes impõem Ataque Difícil.",
      armors: "Pode usar apenas armaduras leves. Escudos ou armaduras médias/pesadas impedem as habilidades de classe e dão só metade da CA.",
      magic_items: EQUIP_GUERREIRO_MAGIC,
    },
    levels: progressao("ladrao_esp"),
    habilidades: [
      { nome: "Análise de Campo", level: 1, desc: "<p>Após derrotar uma criatura significativa, faz um teste de perícia que (conforme o resultado) extrai componentes utilizáveis, identifica fraquezas da espécie para encontros futuros, ou descobre propriedades não catalogadas. O Mestre determina o que está disponível.</p>" },
      { nome: "Golpe de Abate", level: 1, desc: "<p>Ao atacar, após uma aproximação furtiva, <strong>uma criatura já identificada por <em>Anatomia das Feras</em></strong>, o ataque é um <strong>Ataque Muito Fácil</strong> e causa <strong>dano ×2</strong>. Contra qualquer outro alvo, o ataque é normal. É a base referenciada pelo Golpe Predatório.</p>" },
      { nome: "Ouvir Ruídos", level: 1, desc: "<p>Em ambiente silencioso e fora de combate, consegue ouvir ruídos sutis (uma conversa do outro lado de uma porta, monstros se aproximando): chance de 1–2 em 1d6.</p>", level3: "<p>Chance de 1–3 em 1d6.</p>", level6: "<p>Chance de 1–4 em 1d6.</p>", level10: "<p>Chance de 1–5 em 1d6.</p>" },
      { nome: "Talentos de Voraz", level: 1, desc: "<p>Começa com 2 pontos em cada um dos cinco talentos e 2 pontos adicionais para distribuir; máximo de 5 por talento. <strong>Bônus de Destreza:</strong> recebe, no 1º nível, 1 ponto extra por ponto de modificador de Destreza.</p>", level3: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level6: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level10: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", rogue_talents: [
        // Chave no plural de propósito, igual à do Sabotador: o nome exibido
        // segue o livro (singular no Voraz), mas a CHAVE é o que grava os pontos
        // gastos e o que um bônus de raça teria de casar. Duas chaves para o
        // mesmo conceito só criaria ambiguidade na primeira raça que desse bônus.
        { key: "armadilhas", name: "Armadilha", description: "Detecta e desarma silenciosamente armadilhas em lugares ou objetos." },
        { key: "rastrear", name: "Rastrear", description: "Nos Ermos e durante a caçada, segue rastros de um inimigo, animal ou erva, e procura comida e água para si e seu grupo." },
        { key: "escalar", name: "Escalar", description: "Escalar superfícies íngremes ou lisas sem o uso de cordas." },
        { key: "furtividade", name: "Furtividade", description: "Esconder-se em ambientes naturais ou nas sombras." },
        { key: "armeiro-de-carcacas", name: "Armeiro de Carcaças", description: "Domina a Extração de Despojos: extrai em metade do tempo; itens têm estatísticas plenas e não quebram em '1' natural; recursos duram 1d6+2 dias; pode preservar uma habilidade da fera no item criado." },
      ] },
      { nome: "Anatomia das Feras", level: 1, desc: "<p>Capaz de identificar monstros e animais (ataques, defesas e fraquezas) com um resultado de 1–2 em 1d6.</p>", level10: "<p>A chance aumenta para 1–3 em 1d6.</p>" },
      { nome: "Armadilhas de Abate", level: 1, desc: "<p>Cria armadilhas de campo em 1 turno. Criaturas Grandes ou maiores presas não podem realizar ataques à distância na rodada seguinte e tornam-se Alvos Enredados (ataques contra elas são Fáceis).</p>" },
      { nome: "Golpe Predatório", level: 3, desc: "<p>Contra criaturas identificadas por <em>Anatomia das Feras</em>, ignora bônus de CA por Couro Grosso, Escamas ou Placas Naturais. Se causar o dano ×2 do <em>Golpe de Abate</em>, o alvo faz JPC ou tem o Movimento reduzido à metade por 1d4 rodadas.</p>" },
      { nome: "Firmeza do Voraz", level: 6, desc: "<p><strong>Resistência:</strong> Ajuste Fácil (+2) em JPS contra Medo. <strong>Letalidade:</strong> acertos críticos contra criaturas identificadas usam Dano Aumentado (o dado de dano sobe duas categorias antes de ser dobrado; ex.: d6 vira d10).</p>" },
      { nome: "Perseguição Implacável", level: 10, desc: "<p><strong>Imunidade:</strong> torna-se imune a efeitos de Medo. <strong>Maestria Crítica:</strong> acertos críticos contra criaturas identificadas passam a causar dano ×3 (role o dano três vezes e some os bônus).</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Inquisidor Lunar",
    tabela: "clerigo_esp",
    dv: 8,
    high_level_hp_bonus: 1,
    restricao_alinhamentos: ["ordeiro"],
    flavor: "<p>A lâmina que Morthan aponta para o que deveria estar quieto e não está. Especialização de Clérigo, de alinhamento Ordeiro.</p>",
    descricao:
      "<p>Formado no Colégio Lunar de Triarcis, o Inquisidor sente quando uma morte ficou fora de hora e caminha em direção a ela. Serve a Morthan e jura nunca erguer, reverter ou barganhar com a morte — por isso suas magias <strong>nunca podem ser preparadas na versão reversa</strong>. Em troca da recusa, sua Cura Milagrosa dá lugar à Misericórdia do Limiar, e seu Afastar Mortos-Vivos ao Julgamento de Morthan.</p>",
    equipment_restrictions: {
      weapons: "Armas cortantes e impactantes (a fé lunar abençoa a lâmina e o martelo).",
      armors: "Pode usar todas as armaduras.",
      magic_items: "Apenas itens mágicos ordeiros; itens caóticos nunca funcionam.",
    },
    levels: progressao("clerigo_esp"),
    habilidades: [
      // O nome e o texto vêm do Livro de Mecânicas (capítulo Classes). O arquivo
      // Sistema/Classes/Inquisidor Lunar.md chamava esta habilidade de "Sentir o
      // Fora-de-Hora" e dava a ela uma detecção de 18 m — mas esse mesmo arquivo
      // declara "texto completo: ver capítulo Classes do Livro de Mecânicas", e
      // lá o 1º nível é a conjuração divina. O "sentir quando uma morte ficou
      // fora de hora" existe no livro como prosa de abertura, não como regra.
      { nome: "Magias Divinas", level: 1, desc: "<p>Lança magias divinas diariamente a partir do 1º nível. Para prepará-las, reza a Morthan e pede que as magias lhe sejam concedidas naquele dia, respeitando os limites de nível e de Sabedoria.</p><p><strong>Nunca prepara magias na versão reversa</strong> — não causa ferimentos por toque nem cria mortos-vivos. A recusa é o voto: quebrá-la é deixar de ser Inquisidor.</p>" },
      { nome: "Julgamento de Morthan", level: 1, desc: "<p>Substitui o <em>Afastar Mortos-Vivos</em>. O Inquisidor canaliza o poder de Morthan num raio de 18 metros. Mortos-vivos na área fazem um <strong>Teste de Moral</strong> contra 2d6 + o nível do Inquisidor + 2 (Ajuste Fácil).</p><ul><li><strong>Se falharem:</strong> mortos-vivos com DV igual ou menor que a <strong>metade do nível</strong> do Inquisidor são destruídos. Os de DV maior fogem desesperados por 1 turno.</li><li><strong>Reduzir a Pó:</strong> se o resultado vier com dois dados iguais (dois 4, dois 5 ou dois 6), qualquer morto-vivo afetado com DV <strong>até o nível</strong> do Inquisidor é destruído na hora.</li><li>Quem passa no teste fica imune ao Julgamento até o próximo amanhecer.</li><li><strong>Necromantes:</strong> conjuradores vivos na área fazem uma JPS. Quem falhar não consegue lançar magias necromânticas por 1d4 rodadas; as outras magias funcionam normalmente. O Julgamento não separa aliado de inimigo.</li></ul>" },
      { nome: "Misericórdia do Limiar", level: 1, desc: "<p>No lugar da <em>Cura Milagrosa</em> do Clérigo, o Inquisidor canaliza a passagem de Morthan: abrindo mão de uma magia memorizada, conjura na hora — sem tê-la preparado — uma magia de travessia de Morthan: <em>Invisibilidade contra Mortos-Vivos</em> (1º círculo). A magia sacrificada deve ser de círculo igual ou superior ao da magia conjurada.</p>", level6: "<p>Passa a poder conjurar também <em>Proteção ao Plano Negativo</em> (3º círculo).</p>" },
      { nome: "Marca do Profano", level: 3, usos_dia: { 3: 1, 6: 2, 10: 3 }, desc: "<p>Marca um alvo visível (morto-vivo, necromante ou abominação): tem Ajuste Fácil (+2) nos ataques contra ele, sempre sabe sua direção, e o alvo não recupera PV por <em>Causar Ferimentos</em>, <em>Drenar Vida</em> nem pelo sangue fresco de que um Silente depende. Uma vez por dia.</p>", level6: "<p>Duas vezes por dia.</p>", level10: "<p>Três vezes por dia.</p>" },
      { nome: "Imune à Corrupção", level: 6, usos_dia: 1, desc: "<p>Recebe +2 nas Jogadas de Proteção contra efeitos de Morte, drenagem, maldições e Medo. Uma vez por dia, dissipa um desses efeitos em si mesmo ou num aliado tocado, como <em>Dissipar Magia</em>.</p>" },
      { nome: "Veredicto Lunar", level: 10, usos_dia: 1, desc: "<p>Um número de vezes por dia igual ao modificador de Sabedoria (mínimo 1), aponta para um alvo a até 9 m, que faz JPC (Constituição) Difícil (−2). Falha: mortos-vivos são destruídos; caóticos ou necromantes sofrem 3d8 de dano mágico (neutros ou ordeiros, metade). Sucesso: metade do dano ou evita a destruição.</p>" + AJUSTE_USOS("Sabedoria") },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Guardião da Pira",
    tabela: "clerigo_esp",
    dv: 8,
    high_level_hp_bonus: 1,
    flavor: "<p>Enquanto a chama arder, a escuridão espera do lado de fora. Especialização de Clérigo da Irmandade Voraz (Vornfell), devoto de Aelora.</p>",
    descricao:
      "<p>Em Vornfell, Aelora não é adorada — é mantida acesa. O Guardião da Pira é o lado divino do que o Voraz e o Marcado fazem com a lâmina: mantém a coluna viva e inteira contra as abominações do norte e a noite de três meses. Mantém as Magias Divinas, mas sua Cura Milagrosa dá lugar à Dádiva da Pira (o espontâneo de Aelora), e seu Afastar Mortos-Vivos ao conjunto da Pira.</p>",
    equipment_restrictions: {
      weapons: "Pode usar todas as armas.",
      armors: "Pode usar todas as armaduras.",
      magic_items: "Pode utilizar todos os tipos de itens mágicos.",
    },
    levels: progressao("clerigo_esp"),
    habilidades: [
      { nome: "A Pira Interior", level: 1, desc: "<p>Acende uma chama sagrada na mão ou na ponta da arma: ilumina 9 m como tocha, é mágica e não se apaga com vento ou chuva. <strong>Proteção:</strong> mortos-vivos e abominações sob a luz têm Ajuste Difícil (−2) nos ataques. <strong>Calor Sagrado:</strong> o Guardião e aliados a 3 m ficam imunes a frio natural.</p>" },
      { nome: "Voz da Vigília", level: 1, desc: "<p>Enquanto consciente e de pé, sua presença inspira os aliados que o ouvem: todos ganham +1 em Moral e fazem Jogadas de Proteção contra Medo com Ajuste Fácil (+2).</p>" },
      { nome: "Dádiva da Pira", level: 1, desc: "<p>No lugar da <em>Cura Milagrosa</em> do Clérigo, o Guardião canaliza a chama de Aelora: abrindo mão de uma magia memorizada, conjura na hora — sem tê-la preparado — uma magia de Aelora: <em>Dardo de Brasa</em> ou <em>Luz</em> (1º círculo). A magia sacrificada deve ser de círculo igual ou superior ao da magia conjurada.</p>", level6: "<p>Passa a poder conjurar também <em>Andar Sobre as Chamas</em> (3º círculo).</p>" },
      { nome: "Fogo que Não Cede", level: 3, desc: "<p>Sacrifica um espaço de magia memorizado para imbuir sua arma (ou a de um aliado tocado) com o fogo da Pira: +1d6 de dano de fogo por um número de turnos igual ao nível (+2d6 se o alvo for abominação ou morto-vivo).</p>" },
      { nome: "Bastião contra a Escuridão", level: 6, desc: "<p>Com um ritual de 1 turno, consagra uma fogueira de acampamento: protege um raio de 9 m e dura 1 hora por nível. <strong>Área Segura:</strong> mortos-vivos e abominações precisam passar num Teste de Moral para entrar; aliados dentro ficam imunes a Medo e frio. <strong>Recuperação:</strong> oito horas de descanso junto à fogueira valem um dia inteiro de repouso completo (1d3+1 PV, pela Cura Natural do OD2). O ganho é de tempo, não de quantidade: não se soma a outro repouso no mesmo período, e uma interrupção reduz a recuperação a 1 PV, como no repouso comum.</p>" },
      { nome: "Última Chama", level: 10, usos_dia: 1, desc: "<p>Uma vez por dia, escolhe um destes efeitos. <strong>Clarão:</strong> libera a Pira num raio de 9 m, causando 4d8 de dano de fogo (6d8 contra abominações e mortos-vivos); JPD reduz à metade. <strong>Sacrifício Final:</strong> ao chegar a 0 PV, não cai nem entra em agonia; fica de pé e consciente, envolto em chamas, por 1d4 rodadas. Depois disso cai e morre ou é estabilizado.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Astromante",
    tabela: "mago_esp",
    dv: 4,
    high_level_hp_bonus: 1,
    flavor: "<p>Quem lê o céu não adivinha — apenas chega antes. Especialização de Mago.</p>",
    descricao:
      "<p>O Astromante amarrou a leitura das estrelas à arte arcana: não arremessa fogo, lê a probabilidade e chega antes dela. Tem pouco dano direto e é mais forte quando previu, mais fraco quando o céu está encoberto. Conjura magias arcanas até o 6º círculo e mantém Ler Magias e Detectar Magia. <strong>Dependência do Céu:</strong> a cada amanhecer observa o céu por 1 turno; privado da visão por mais de 24 h, recebe só 1 Presságio por dia.</p>",
    equipment_restrictions: {
      weapons: "Apenas armas pequenas.",
      armors: "Nenhuma (qualquer armadura ou escudo anula a conjuração).",
      magic_items: "Pode utilizar todos os tipos de itens mágicos.",
    },
    levels: progressao("mago_esp"),
    habilidades: [
      // Uma caixa por magia exclusiva, não uma pela habilidade: cada uma é
      // 1×/dia por conta própria, e o total sobe quando chega a seguinte.
      { nome: "Magias Exclusivas", level: 1, usos_dia: { 1: 2, 3: 3, 6: 4, 10: 5 }, desc: MAGIAS_EXCLUSIVAS("Astromante", "<em>Varinha da Adivinhação</em> e <em>Estimativa de Hornug</em>", "<em>Percepção Extrassensorial</em>", "<em>Piscar</em>", "<em>Contato Extraplanar</em>") },
      { nome: "Presságios", level: 1, usos_dia: 1, desc: "<p>A cada amanhecer registra um número de Presságios igual ao modificador de Inteligência (mínimo 1), acumulando até o dobro. Gasta 1 Presságio para forçar a re-rolagem de qualquer dado (seu, de aliado ou de inimigo a até 18 m) ou aplicar ±2 a uma rolagem, declarado antes do resultado.</p>" + AJUSTE_USOS("Inteligência") + "<p><em>O acúmulo até o dobro não cabe no marcador — controle o estoque acima do modificador à parte.</em></p>" },
      { nome: "Olhar de Chronael", level: 1, usos_dia: { 1: 1, 6: 2 }, desc: "<p>Uma vez por dia, lê as estrelas como a magia <em>Adivinhação</em>, sabendo se uma ação trará bonança ou ruína.</p>", level6: "<p>Pode ser usado 2× ao dia e prevê eventos de até um dia inteiro à frente.</p>" },
      { nome: "Antecipação", level: 3, desc: "<p>Uma vez por combate, declara que previu a batalha e escolhe: <strong>Defesa Estelar</strong> (+2 na CA contra um ataque), <strong>Iniciativa Cósmica</strong> (ele ou um aliado age primeiro na rodada) ou <strong>Negação do Destino</strong> (converte um acerto crítico inimigo em acerto normal).</p>" },
      { nome: "Reescrever a Linha", level: 6, desc: "<p>Gasta 1 Presságio para anular um acerto crítico inimigo ou converter um sucesso natural de um inimigo (em teste de talento ou JP) numa rolagem comum.</p>" },
      { nome: "Convergência Estelar", level: 10, usos_dia: 1, desc: "<p>Uma vez por dia, aponta para uma criatura a até 9 m e descreve seu fim: JPS (Sabedoria) Difícil (−2) ou, por 1d4 rodadas, todos os ataques contra ela são Muito Fáceis (+5) e ela falha automaticamente nas próprias JP. Alternativamente, concede a todo o grupo uma re-rolagem livre utilizável até o fim da cena.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Vociferante de Arcanita",
    tabela: "mago_esp",
    dv: 4,
    high_level_hp_bonus: 1,
    flavor: "<p>A magia que se ordena, não se lança. Especialização de Mago da cultura de Arkádia.</p>",
    descricao:
      "<p>O Vociferante aprendeu Arkanes, o idioma em que o tom é a gramática, e comanda a Arcanita senciente com a voz. Conjura magias arcanas até o 6º círculo e mantém Ler Magias. <strong>Dependência da Voz:</strong> silenciado, amordaçado ou mudo, não conjura nem ativa habilidade alguma; em compensação, dispensa componentes somáticos (conjura amarrado, desde que possa falar).</p>",
    equipment_restrictions: {
      weapons: "Apenas armas pequenas.",
      armors: "Nenhuma (qualquer armadura ou escudo anula a conjuração).",
      magic_items: "Pode utilizar todos os tipos de itens mágicos.",
    },
    levels: progressao("mago_esp"),
    habilidades: [
      // Uma caixa por magia exclusiva, não uma pela habilidade: cada uma é
      // 1×/dia por conta própria, e o total sobe quando chega a seguinte.
      { nome: "Magias Exclusivas", level: 1, usos_dia: { 1: 2, 3: 3, 6: 4, 10: 5 }, desc: MAGIAS_EXCLUSIVAS("Vociferante", "<em>Mensagem</em> e <em>Ventriloquismo</em>", "<em>Vento Sussurrante</em>", "<em>Sugestão</em>", "<em>Dominação</em>") },
      { nome: "Léxico Arkanes", level: 1, desc: "<p>O Arkanes fala com a <strong>memória mineral</strong> de qualquer pedra; a Arcanita é só onde essa memória está mais desperta. Três alcances, do mais fraco ao mais forte:</p><ul><li><strong>Pedra e metal comuns</strong> (em qualquer lugar): uma ordem faz a rocha lembrar do que já foi. Uma parede diz há quanto tempo foi cortada e por quantas mãos; uma tranca de ferro cede uma volta; uma fissura se abre onde já ia abrir; um piso de pedra fica <strong>firme</strong> ou <strong>traiçoeiro</strong> por 1 turno (Ajuste Fácil ou Difícil nos testes de movimento de quem pisa nele). Efeitos utilitários, nunca dano direto; o Mestre decide pelo que a pedra <em>poderia</em> fazer sozinha.</li><li><strong>Cristal arcano</strong> (Arcanita, Ônix, Centelha e Erebo): mecanismos, fechos, escritas e munição de cristal respondem ao tom correto. É imune a armadilhas trancadas por tom e pode <strong>acordar ou aquietar</strong> uma carga de munição cristalina ao alcance da voz: ela falha ou detona onde está.</li><li><strong>Construtos de Arcanita:</strong> o Construto faz um Teste de Moral (2d6 + nível do Vociferante contra a Moral dele). Se falhar, obedece a um comando simples por 1d6 rodadas.</li></ul>" },
      { nome: "Tom Imperativo", level: 1, usos_dia: 1, desc: "<p>Ao conjurar, pode elevar o tom um número de vezes por dia igual ao modificador de Inteligência (mínimo 1), escolhendo um efeito sobre a magia: +1 dado (magias de dano), dobrar a duração, ou impor Ajuste Difícil (−2) na Jogada de Proteção do alvo.</p>" + AJUSTE_USOS("Inteligência") },
      { nome: "Grito Dissonante", level: 3, desc: "<p>Sacrifica um espaço de magia para emitir uma onda sônica num cone de 6 m: 1d6 de dano por círculo sacrificado (JPD reduz à metade) e os alvos ficam ensurdecidos por 1d4 rodadas (conjuradores ensurdecidos têm 50% de falhar magias verbais).</p>" },
      { nome: "Coro de Comando", level: 6, desc: "<p>Enquanto fala, todos os aliados que o ouvem ganham +1 em Moral e Ajuste Fácil (+2) em JP contra Medo e controle mental. Além disso, pode manter sob comando até o modificador de Inteligência em Construtos de Arcanita simultaneamente.</p>" },
      { nome: "Palavra de Arcanita", level: 10, usos_dia: 1, desc: "<p>Uma vez por dia, pronuncia uma Palavra de Poder que a matéria não pode ignorar e escolhe: <strong>Calar</strong> (alvo a até 18 m faz JP ou fica silenciado e sem conjurar por 1d4 rodadas); <strong>Ruir</strong> (uma estrutura de pedra, alvenaria ou metal a até 18 m cede onde já estava fraca; o Mestre define o que desaba, e quem estiver embaixo faz JPD ou sofre 6d6); <strong>Estilhaçar</strong> (objeto ou Construto de Arcanita a até 18 m faz JP ou é destruído ou desativado); ou <strong>Erguer</strong> (assume o controle total de um Construto de Arcanita por 1 hora).</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Sabotador da Cratera",
    tabela: "ladrao_esp",
    dv: 6,
    high_level_hp_bonus: 1,
    flavor: "<p>Toda estrutura tem um ponto onde basta um empurrão — ou um estopim. Especialização de Ladrão de Benellikov.</p>",
    descricao:
      "<p>O Sabotador lê estruturas e carrega pólvora arcana: engenheiro insurgente que faz portas de cofre, Torres Estabilizadoras e joelhos de Construtos pararem de funcionar. Sua violência é o oposto do furtivo — alta, preparada e mirada nas coisas mais que nas pessoas. Perde o Ataque Furtivo; os Talentos de Sabotador substituem os Talentos de Ladrão.</p>",
    equipment_restrictions: {
      weapons: "Armas pequenas ou médias, e armas de fogo improvisadas (raras).",
      armors: "Apenas armaduras leves.",
      magic_items: EQUIP_GUERREIRO_MAGIC,
    },
    levels: progressao("ladrao_esp"),
    habilidades: [
      { nome: "Pólvora Arcana", level: 1, usos_dia: "nivel", desc: "<p>Prepara cargas alquímicas instáveis em número igual ao nível por dia. Usar uma carga exige uma Manobra (instalar) ou um ataque à distância (arremessar). <strong>Fragmentação:</strong> 2d6 de dano num raio de 3 m (+1d6 nos níveis 4, 7 e 10; JPD reduz à metade). <strong>Fumaça:</strong> cobertura total num raio de 6 m por 1d4 rodadas. <strong>Clarão:</strong> alvos a 3 m fazem JPD ou ficam cegos e ensurdecidos por 1 rodada.</p>" },
      { nome: "Talentos de Sabotador", level: 1, desc: "<p>Começa com 2 pontos em cada um dos cinco talentos e 2 pontos adicionais para distribuir; máximo de 5 por talento. <strong>Bônus de Atributo:</strong> recebe, no 1º nível, pontos extras iguais ao <strong>maior modificador entre Destreza ou Inteligência</strong>.</p>" + TALENTO_ATRIBUTO_NOTA("Inteligência"), level3: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level6: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level10: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", rogue_talents: [
        { key: "arrombar", name: "Arrombar", description: "Trancas mecânicas, cofres e selos físicos." },
        { key: "engenhocas", name: "Engenhocas", description: "Identificar, montar e desarmar dispositivos arcanodinâmicos." },
        { key: "demolicao", name: "Demolição", description: "Calcular onde a carga derruba uma estrutura com o mínimo de material." },
        { key: "furtividade", name: "Furtividade", description: "Mover-se e esconder-se." },
        { key: "armadilhas", name: "Armadilhas", description: "Detectar, desarmar e construir armadilhas." },
      ] },
      { nome: "Olho de Engenheiro", level: 1, desc: "<p>Identifica o ponto fraco de uma estrutura, mecanismo, Construto ou barreira mágica com 1–2 em 1d6. Procurando ativamente por 1 turno, a chance sobe para 1–3 em 1d6.</p>" },
      { nome: "Sabotagem", level: 3, desc: "<p>Ao atacar objetos inanimados, Construtos, portas ou barreiras, causa dano dobrado e ignora metade da Resistência a Dano ou CA do alvo.</p>" },
      { nome: "Carga Direcionada", level: 6, desc: "<p>Pode moldar a explosão e definir um gatilho (pressão, tempo de 1d6 rodadas ou toque). O raio das cargas de Fragmentação sobe para 6 m, e o Sabotador fica imune ao dano das próprias cargas a mais de 1,5 m da detonação.</p>" },
      { nome: "Estopim Mestre", level: 10, usos_dia: 1, desc: "<p>Uma vez por dia, monta uma carga devastadora: 10d6 de dano num raio de 9 m (JPD reduz à metade), capaz de romper barreiras e dispositivos mágicos como <em>Dissipar Magia</em> (nível 10). Alternativamente, detona até 3 cargas preparadas com uma única ação.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Corvo",
    tabela: "ladrao_esp",
    dv: 6,
    high_level_hp_bonus: 1,
    flavor: "<p>A pena negra entra onde o exército não passa. Especialização de Ladrão da Ordem do Corvo (Vale da Águia).</p>",
    descricao:
      "<p>Mensageiro inviolável e neutro, o Corvo é o espião que nunca precisa mentir sobre quem é: passa por postos que barram exércitos, fala a língua de quem o detém e some quando convém. Perde o Ataque Furtivo; os Talentos do Corvo substituem os Talentos de Ladrão. <strong>Juramento da Pena Negra:</strong> não pode iniciar violência letal contra quem respeita sua neutralidade — fazê-lo custa a Inviolabilidade até cumprir penitência junto à Ordem.</p>",
    equipment_restrictions: {
      weapons: "Armas pequenas ou médias.",
      armors: "Apenas armaduras leves.",
      magic_items: "Pode utilizar pergaminhos mágicos como se tivesse metade do seu nível.",
    },
    levels: progressao("ladrao_esp"),
    habilidades: [
      { nome: "Inviolabilidade", level: 1, desc: "<p>Reconhecido por suas insígnias e salvo-conduto: +2 em Testes de Reação, e atacar um Corvo em missão é crime grave em Ekhoria. Fala um número de idiomas adicionais igual a 2 + modificador de Inteligência.</p>" },
      { nome: "Talentos do Corvo", level: 1, desc: "<p>Começa com 2 pontos em cada um dos cinco talentos e 2 pontos adicionais para distribuir; máximo de 5 por talento. <strong>Bônus de Atributo:</strong> recebe, no 1º nível, pontos extras iguais ao <strong>maior modificador entre Destreza ou Carisma</strong>.</p>" + TALENTO_ATRIBUTO_NOTA("Carisma"), level3: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level6: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", level10: "<p>Recebe 2 pontos para evoluir seus talentos.</p>", rogue_talents: [
        { key: "furtividade", name: "Furtividade", description: "Esconder-se e mover-se em silêncio." },
        { key: "escalar", name: "Escalar", description: "Superfícies difíceis sem cordas." },
        { key: "culturas", name: "Culturas", description: "Heráldica, etiqueta, rotas e fronteiras." },
        { key: "decifrar", name: "Decifrar", description: "Idiomas, códigos e correspondência cifrada." },
        { key: "montaria-travessia", name: "Montaria & Travessia", description: "Cavalgar, atravessar ermos e nunca se perder." },
      ] },
      { nome: "Passo do Corvo", level: 1, desc: "<p>Movimento base de 12 metros (valor fixo, independente do povo; ignora redutores de carga leve) e ignora o custo extra de terrenos difíceis naturais. Sua habilidade Ouvir Ruídos progride como a do Ladrão: 1–2 em 1d6.</p>", level3: "<p>Ouvir Ruídos: 1–3 em 1d6.</p>", level6: "<p>Ouvir Ruídos: 1–4 em 1d6.</p>", level10: "<p>Ouvir Ruídos: 1–5 em 1d6.</p>" },
      { nome: "Cobertura Perfeita", level: 3, desc: "<p>Ao assumir um disfarce social neutro (mensageiro ou funcionário oficial), faz testes de Carisma para enganar autoridades como Ajuste Fácil (+2). Suas credenciais forjadas são quase impossíveis de detectar sem magia como <em>Visão da Verdade</em>.</p>" },
      { nome: "Rede da Ordem", level: 6, desc: "<p>Em qualquer assentamento, aciona contatos da Ordem para obter uma informação específica, abrigo seguro ou enviar uma mensagem cifrada. Mensagens escritas por ele só são lidas por outros Corvos ou com <em>Ler Idiomas</em>.</p>" },
      { nome: "Voo do Corvo", level: 10, desc: "<p>Uma vez por cena, evade-se automaticamente de perseguições urbanas ou naturais. Alternativamente, em combate, declara que previu o golpe e anula completamente o dano do primeiro ataque que sofreria na rodada (como <em>Aparar</em>, mas sem sacrificar equipamento).</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Marcado",
    tabela: "guerreiro_esp",
    dv: 10,
    high_level_hp_bonus: 2,
    flavor: "<p>O corpo que o mundo não deveria produzir. Especialização de Guerreiro da Irmandade Voraz.</p>",
    descricao:
      "<p>O Marcado bebe o que matou e sobrevive: o Rito de Marcação integra toxinas concentradas ao metabolismo, e quem passa desenvolve olhos de pupila vertical. Perde Aparar e Maestria em Arma. <strong>Dependência:</strong> ao consumir substâncias de combate, fica sujeito às regras de Vício e Abstinência.</p>",
    equipment_restrictions: {
      weapons: "Pode usar todas as armas.",
      armors: "Apenas armaduras leves e médias.",
      magic_items: EQUIP_GUERREIRO_MAGIC,
    },
    levels: progressao("guerreiro_esp"),
    habilidades: [
      { nome: "Metabolismo Marcado", level: 1, desc: "<p>O Rito reconfigurou seus processos internos: +2 em JPC contra venenos e toxinas, e consome substâncias de combate com a chance de vício reduzida em 1 (mínimo 1 em 1d6).</p>" },
      // Os degraus de uso (Iniciado 1º, Adepto 6º, Mestre 11º) vão no mapa de
      // usos diários; o 11º não tem campo de evolução no OD2 (só existem
      // level3/6/10), então a escada inteira fica na descrição, onde o jogador
      // precisa dela para planejar de qualquer jeito.
      { nome: "Ecos de Mutação", level: 1, usos_dia: { 1: 1, 6: 2, 11: 3 }, desc:
        "<p>O Rito deixou resíduos de energia instável no sistema nervoso do Marcado — <strong>Ecos</strong> para a Irmandade, \"interferência somática\" para a Ars Vocalis. São expressões físicas brutas, invocadas por fragmentos guturais copiados das runas Pré-Primevas das Cavernas Profundas: ninguém sabe o sentido original, só que funcionam quando ditas com a garganta certa.</p>" +
        "<p><strong>Usos por dia.</strong> Libera um número de Ecos por dia igual ao <strong>modificador de Constituição</strong> (mínimo 1), <strong>+1 no Estágio Adepto</strong> e <strong>+1 no Estágio Mestre</strong>. Todos os Ecos saem do <strong>mesmo pool</strong>, inclusive os da Escola.</p>" +
        "<p><strong>Ecos conhecidos.</strong> No 1º nível domina o <strong>Eco Vurk</strong> — o mais instintivo, e o único que ninguém escolhe — <strong>mais um Eco de Iniciado</strong> à escolha. Aprende <strong>+1 Eco</strong> da Lista Comum no <strong>3º</strong>, no <strong>6º</strong> e no <strong>10º</strong> nível, dentro do Estágio já alcançado. Os Ecos da Escola vêm <strong>por fora dessa conta</strong>.</p>" +
        "<table><thead><tr><th>Estágio</th><th>Nível</th><th>Libera</th></tr></thead><tbody>" +
        "<tr><td><strong>Iniciado</strong></td><td>1º</td><td>Ecos de Iniciado</td></tr>" +
        "<tr><td><strong>Adepto</strong></td><td>6º</td><td>+ Ecos de Adepto · <strong>+1 Eco/dia</strong></td></tr>" +
        "<tr><td><strong>Mestre</strong></td><td>11º</td><td>+ Ecos de Mestre · <strong>+1 Eco/dia</strong></td></tr>" +
        "</tbody></table>" +
        "<p><strong>O que um Eco não é.</strong> Eco não é magia: é o corpo fazendo o que aprendeu a fazer. Nenhum Eco enxerga à distância, adivinha, teleporta ou domina uma mente — se o efeito não sai de carne, glândula, osso ou nervo, <strong>não é um Eco</strong>. Um Marcado sob <em>Silêncio</em> continua conjurando (a palavra é gutural, não verbal), mas um Marcado <strong>amordaçado ou sem ar</strong> não conjura nada.</p>" +
        "<p><em>Na ficha:</em> os Ecos da Lista Comum estão no compêndio de Classes, em <strong>Marcado › Ecos</strong> — arraste para dentro do item da classe apenas os que você aprendeu. O <strong>Eco Vurk</strong> já vem com a classe. Com o módulo ativo, as caixas de usos seguem a regra sozinhas (Constituição, +1 no 6º, +1 no 11º). Para liberar um Eco, use a macro <strong>Usar habilidade</strong> ou o botão <strong>Usar</strong> no topo da ficha: ela gasta do total e rola o efeito, inclusive os Ecos da Escola.</p>",
        level6: "<p><strong>Estágio Adepto:</strong> passa a liberar os Ecos de Adepto e ganha <strong>+1 Eco por dia</strong>.</p>" },
      ecoVurk,
      { nome: "Escolha da Escola", level: 3, desc: "<p>Escolhe <strong>uma das quatro Escolas</strong> — Verme Escarlate, Águia-Cadáver, Couraçado ou Fera-Abissal. A Escola é a linha de habilidades do Marcado: um caminho que <strong>progride com o nível</strong> nos degraus 3, 6 e 10.</p>", level6: "<p>A Escola escolhida avança para o seu segundo degrau.</p>", level10: "<p>A Escola escolhida avança para o seu degrau final.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
  {
    nome: "Mestre das Armas",
    tabela: "guerreiro_esp",
    dv: 10,
    high_level_hp_bonus: 2,
    flavor: "<p>A técnica que sobrevive a qualquer arma. Especialização de Guerreiro da Legião de Ferro.</p>",
    descricao:
      "<p>O Mestre das Armas não tem truque — só aço e disciplina. Estudou as propriedades de cada armamento até todas virarem ferramentas precisas, e controla o ritmo da batalha: desarma, empurra, derruba, debilita. Perde Aparar, e suas Técnicas de Maestria substituem a Maestria em Arma do Guerreiro.</p>",
    equipment_restrictions: {
      weapons: "Pode usar todas as armas.",
      armors: "Apenas armaduras leves.",
      magic_items: EQUIP_GUERREIRO_MAGIC,
    },
    levels: progressao("guerreiro_esp"),
    habilidades: [
      { nome: "Técnicas de Maestria", level: 1, desc: "<p>Escolhe <strong>duas</strong> propriedades de maestria entre as oito: <em>Corte Rápido, Irritar, Debilitar, Arranhão, Derrubar, Empurrar, Desacelerar</em> e <em>Trespassar</em>. Sempre que empunhar uma arma compatível, pode aplicar suas maestrias — <strong>apenas uma por ataque</strong>. Quando uma maestria exigir Ajuste, valem as regras normais de <strong>Ajuste Fácil (+2)</strong> e <strong>Ajuste Difícil (−2)</strong>.</p><p><strong>Limite de encadeamento:</strong> ataques bônus concedidos por uma maestria (como <em>Corte Rápido</em> ou <em>Trespassar</em>) não desencadeiam novas maestrias de ataque extra, e o Mestre das Armas realiza <strong>no máximo um ataque bônus de maestria por rodada</strong>.</p><p><em>Na ficha:</em> as oito maestrias estão no compêndio de Classes, em <strong>Mestre das Armas › Maestrias</strong> — arraste para dentro do item da classe apenas as que você domina. São duas no 1º nível, quatro no 3º, seis no 6º e todas as oito no 10º.</p>" },
      { nome: "Improviso Marcial", level: 3, desc: "<p>Aprende mais duas propriedades de maestria (total de quatro). Uma vez por combate, pode realizar uma Manobra para aplicar uma maestria numa arma normalmente incompatível, desde que faça sentido.</p>" },
      { nome: "Sequência Tática", level: 6, desc: "<p>O Mestre das Armas ganha um <strong>Ataque Extra</strong> por rodada (mesma Base de Ataque) — sua exceção entre as especializações de Guerreiro, que normalmente não recebem o Ataque Extra do 6º nível. Ao usá-lo, aplica maestrias diferentes em cada ataque. Aprende mais duas propriedades (total de seis).</p>" },
      { nome: "Senhor das Armas", level: 10, desc: "<p>Domina todas as oito propriedades de maestria. Além disso, ao obter um Acerto Crítico (20 natural), aplica os efeitos de duas maestrias diferentes ao mesmo alvo.</p>" },
      { nome: "Reputação", level: 11, desc: "<p>Obtém Reputação 1 em 1d6, evoluindo +1 até o máximo de 1–5 em 1d6 no 15º nível.</p>" },
    ],
  },
];
