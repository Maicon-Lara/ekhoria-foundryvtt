# Changelog

Todas as mudanças relevantes deste módulo são documentadas aqui.
O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e o versionamento segue o [SemVer](https://semver.org/lang/pt-BR/).

## [0.24.3] — 2027-01-02

### Corrigido
- Pontos de talento do **Marcado (Couraçado)**: o OD2 dava a reserva do Ladrão
  inteira para só dois talentos, e no nível alto sobravam pontos que nenhum
  seletor aceitava (ex.: 6 / 9, Restantes 3). A ficha agora mostra o total que
  dá para gastar (no máximo 3 por talento). Fichas com cinco talentos não mudam.

## [0.24.2] — 2027-01-02

### Corrigido
- O **Eco Vurk** agora vem dentro da classe Marcado e das quatro variantes por
  Escola: todo Marcado começa com ele, e o sistema não deixa soltar habilidade
  de classe direto na ficha. Ele saiu da pasta de Ecos avulsos para ninguém
  ficar com dois.

## [0.24.1] — 2027-01-01

### Alterado
- Os Ecos que citavam uma magia do OD2 (Vurk, Grahl, Sorv, Klaum, Ghorr, Ulnn,
  e Skorn e Ygth da Águia-Cadáver) agora trazem a regra escrita para o Eco,
  com alcance, duração, área, dano e JP tirados da magia. O cartão do chat
  também traz esses números.

## [0.24.0] — 2027-01-01

### Adicionado
- **Dados na ficha**: cada habilidade automatizada ganha um botão de rolar ao
  lado do nome na aba Classe (os Ecos do Marcado, inclusive os da Escola, e as
  habilidades do Lito-arcanista). O botão faz o mesmo que o Usar: gasta o Eco,
  o uso ou o espaço e rola o dano da regra.
- O botão de conjurar de uma **Carga de Arcanita** (aba Magias) abre as
  habilidades que aceitam aquela Carga e rola o efeito, em vez do cartão simples.
- **Estigmas do Cambion** com seletor de duas escolhas, como a Construção
  Variável do Autokthon.

### Corrigido
- Tema escuro: o painel de pontos de talento (Ladino, Corvo...) tinha fundo
  branco com texto claro; o selo de evolução por nível (3, 6, 10...) ficava
  claro sobre salmão.

## [0.23.0] — 2027-01-01

### Adicionado
- **Cargas de Arcanita do Lito-arcanista**: seis "magias" (1º ao 6º círculo)
  no compêndio de Magias, pasta *Lito-arcanista — Cargas de Arcanita*. São os
  espaços de magia que ele recebe só para as habilidades de classe. Com a
  classe na ficha, o módulo põe as Cargas na aba Magias e acerta os espaços
  pelo nível (tabela 3.5 do Livro de Mecânicas) quando a classe entra ou o
  nível muda; o botão **Usar** as sacrifica (Pulso de Arcanita, Geometria
  Dérmica, Refração Rúnica, Ruptura do Núcleo) e o **Novo dia** devolve.
- **Efeitos no QDV** (Old Dragon 2: Qualidade de Vida, com o Gerenciador de
  Efeitos ligado): o módulo grava na aba Efeitos da ficha
  - as imunidades de Constructo Vivo (Autokthon), Imunidades (Drow), Sem Sono
    (Mantes) e Perseguição Implacável (Voraz, 10º nível);
  - a **Fúria dos Ancestrais** do Orc do Sol Poente, desligada, para o jogador
    ligar ao abrir o Ki (+2 no ataque e no dano, rodadas pelo mod. de Sabedoria);
  - o **Cristal de Centelha (Arma)**: +1 no ataque e no dano, o mod. de
    Inteligência a partir da Sincronia Técnica.
  Recalculados quando raça, classe, nível ou atributo mudam; ligado/desligado
  e usos restantes ficam como o jogador deixou.

### Corrigido
- O Cristal de Centelha (Vestimenta) era procurado por um nome que também
  batia com a Joia e a Arma.

## [0.22.2] — 2027-01-01

### Mudado
- Subtítulos do journal (H2 e H3) em **Grenze Gotisch SemiBold**, como na
  tipografia oficial de Ekhoria; os títulos de capítulo seguem em Grenze Bold.

## [0.22.1] — 2027-01-01

### Removido
- Cinzel e Alegreya saíram de `fonts/` (cerca de 1 MB a menos no zip): o
  tema usa só Grenze Gotisch, EB Garamond e Alegreya Sans desde a 0.22.0.

## [0.22.0] — 2027-01-01

### Mudado
- **Livro de Lore e Expansões do Cenário** reimportados do cofre depois da
  revisão de estilo dos livros: menos "não é X, é Y" encenado, frases de
  efeito repetidas e travessões como conector. Nenhum número, regra, título
  ou link mudou (conferido nota a nota).
- **Tipografia do Tema Livro** igual à do Livro do Jogador (template Breônia):
  Grenze Gotisch nos títulos, EB Garamond no texto, nas citações e nos
  rótulos curtos da ficha (FOR, DES, totais de dado), Alegreya Sans nas
  tabelas do journal. A Grenze fica fora dos rótulos curtos porque embola
  em tamanho pequeno. Fontes OFL em `fonts/`.

## [0.21.0] — 2026-12-31

### Mudado
- A opção **Tema Livro de Ekhoria** sai do teste (o "(em teste)" saiu do
  nome). Continua desligada por padrão em mundos novos.
- **Letras maiores com o Tema Livro**, como no Space Dragon: as listas da
  ficha (armas, magias, equipamento) saíam em 11,7 px e os rótulos miúdos
  ("M. FOR") e as etiquetas de magia em 10 px. Agora as linhas ficam em 14 px,
  os cabeçalhos em 13 px e nada na ficha fica abaixo de 12 px. O texto do
  Livro de Lore vai a 16 px e o do chat a 15 px.

## [0.20.0] — 2026-12-31

### Adicionado
- **Artes do Livro de Lore**: as 26 imagens do livro do cofre (panoramas das
  nações, retratos dos povos e o mapa do continente) entram nas páginas. Vão
  em WebP em tamanho de tela (~5 MB no total; em PNG eram ~90 MB), por
  `tools/importar-imagens-lore.py`. Retratos à direita com o texto ao lado,
  panoramas e mapa na largura da página; com o Tema Livro, moldura de ouro.

### Mudado
- O journal antigo **"Ekhoria — Cenário de Campanha"** saiu do compêndio de
  Lore: o Livro de Lore o substitui. As páginas que só existiam nele (Silentes
  e as cinco Expansões do worldbuilding) ficam no novo journal **"Ekhoria —
  Expansões do Cenário"**. O texto antigo continua no repositório
  (`tools/data/lore.mjs`). Cópias já importadas para o mundo não mudam.

### Corrigido
- **Cache do navegador**: o arquivo de entrada (`ekhoria.js`) e o CSS agora
  mudam de nome a cada versão no pacote (`ekhoria-<versão>.js`,
  `tema-<versão>.css`), como no Space Dragon. Depois de atualizar o módulo, a
  mesa não precisa mais de Ctrl + Shift + R.

## [0.19.1] — 2026-12-31

### Corrigido
- Tema Livro: o chat ficava em papel claro mesmo com a interface escura (o
  Foundry 13 marca a lista do chat como clara sempre). Com o tema, o chat
  segue o esquema escolhido para a interface.

## [0.19.0] — 2026-12-31

### Adicionado
- **Cartão compacto do Qualidade de Vida**, como no Space Dragon e no Star
  Wars SD (com o Tema Livro ligado): o cartão de ataque e de dano mostra a
  arma com a imagem, o alvo, a seção com fio de ouro, a fórmula numa pílula e
  o total grande numa caixa com Acerto/Erro na cor do tema, sem repetir
  "Ataque: Erro" no cabeçalho nem a linha do atacante. Só muda a exibição: a
  mensagem gravada continua a mesma para o QDV e o desfazer.
  O ícone da arma ganha fundo que contrasta: os ícones padrão do Foundry
  (silhuetas brancas) vão sobre a barra escura, e as artes, no escuro, sobre
  o pergaminho.
- Cartão de magia do OD2 com o título na barra do livro e Alcance/Duração em
  linha.

## [0.18.1] — 2026-12-31

### Corrigido
- Tema Livro: o título do journal e do capítulo ficava na fonte condensada do
  Foundry em vez do Cinzel (a cor do tema pegava, a fonte não).
- Tema Livro no **chat inteiro**, como no Space Dragon: na mesa quase tudo no
  chat vem do OD2 e do Qualidade de Vida, e o tema só pintava os cartões do
  Ekhoria. Agora a mensagem segue o papel do livro, o nome vai em Cinzel, o
  cartão de ataque do Qualidade de Vida ganha a barra escura com fio de ouro,
  os dados ficam nas caixas do livro e Sucesso/Acerto e Falha/Erro usam as
  cores do tema, no claro e no escuro.

## [0.18.0] — 2026-12-31

O tema completo vira o **Tema Livro**: a identidade dos livros impressos do
Ekhoria no Foundry, na mesma ideia do tema "ficha impressa" do Space Dragon.
Continua atrás da opção em teste; desligada, tudo volta ao carmim.

### Adicionado
- **Fontes dos livros** no módulo: Cinzel nos títulos e Alegreya no texto
  (SIL Open Font License 1.1, `fonts/OFL.txt`).
- **Fichas do OD2** no tema: paleta Sangue e Ouro (barras quase pretas com fio
  de ouro velho, títulos em sangue profundo), versalete nos rótulos e Cinzel nas
  barras e siglas dos atributos. Vale com a opção de tema das fichas ligada.
- **Ficha escura:** com o Foundry no modo escuro, a ficha também escurece
  (couro escuro, texto claro, acentos em sangue clareado e fios de ouro). O
  OD2 marca a ficha sempre como clara, então a pista é o modo escuro da página,
  como no Space Dragon. Conferido nas seis abas da ficha de personagem.
- **As três luas** (Vael, a dourada; Sorn, a negra; Ithara, a branca), a marca
  do rodapé do livro, sob o título dos capítulos, nos separadores e no título
  dos cartões do chat.

### Alterado
- A opção passa a se chamar **Tema Livro de Ekhoria (em teste)**. A chave é a
  mesma: quem já tinha ligado continua com ela ligada.
- Paleta trocada pela "livros" do `build_docx.py` do cofre (Sangue e Ouro):
  H1 em sangue, H2 em teal escuro, H3 em ouro velho, tabelas com réguas de
  ouro e cabeçalho escuro, caixas creme. Toda cor está em variáveis, para
  trocar a paleta sem mexer nas regras quando a identidade dos livros fechar.
- Cartões do chat: o título vira a barra escura do livro, com as luas.

## [0.17.0] — 2026-12-31

### Adicionado
- **Tema completo (em teste):** opção nova do Mestre, *Tema Ekhoria nos journals,
  compêndios e chat*, desligada por padrão. Leva a paleta do cenário ao Livro de
  Lore e aos outros journals do módulo, às janelas dos compêndios do Ekhoria, às
  fichas de item vindas deles e aos cartões de habilidade no chat, com versão
  clara e escura que segue o esquema de cores do Foundry. Journals e itens
  criados no mundo não mudam. As regras estão em `tema.css`.
- `npm run importar-worldbuilding`: gera as páginas de Worldbuilding a partir do
  cofre. O gerador não existia no repositório.

### Alterado
- Livro de Lore e Worldbuilding sincronizados com a revisão de texto do cofre
  (16/12). Nenhuma regra mudou: Arsenal e Arquétipos só tiveram ajuste de redação.

### Corrigido
- O pacote levava os arquivos `LOCK` e `LOG` dos compêndios; o `LOCK` pode
  aparecer na mesa como "lock already held" ao abrir um compêndio.
- O `habilidades.js` sai versionado no pacote (`?v=`), para que o cache do
  servidor não misture o arquivo velho com o `ekhoria.js` novo.
- Cartões de habilidade no chat escuro: o título em carmim ficava quase
  ilegível. Agora fica em dourado no modo escuro, com o tema ligado ou não.
- As regras de lista dos diálogos valiam para todo diálogo do mundo; agora só
  para os do módulo (classe `ekhoria-dialogo`).
- A descrição da opção de tema e o README falavam da paleta azul antiga.

## [0.16.1] — 2026-12-05

### Corrigido
- **Pistola de Pederneira** causa **1d6** e o **Mosquete de Chapa** **1d8**, como no
  Arsenal do livro (o módulo dizia 1d4 e 1d6). As duas ganharam a descrição do
  **Estouro**, que faltava.
- **Mandra (Pílula):** o colateral passa a ser o do livro: insônia, Fatigado por
  1d6 horas depois do efeito, e 1 PV máximo permanente por dose além da 1ª no
  mesmo dia.

## [0.16.0] — 2026-12-03

As habilidades de classe deixam de ser só texto com caixinhas. A lógica mora em
`habilidades.js` e é chamada por macro; os botões na ficha são só atalho, para
que uma mudança na ficha do OD2 não quebre o resto.

### Adicionado
- **Usar habilidade** (macro, e botão *Usar* no topo da ficha): escolhe o poder,
  confere e gasta o custo, e posta um card com as rolagens.
  - **Ecos do Marcado funcionais:** gastam do pool compartilhado e rolam o
    efeito. Vurk (Mãos Flamejantes ou Luz), Grahl, Bhek (+2 na CA aplicado na
    ficha pela duração), Sorv, Klaum, Ghorr (com a metade do dano no próprio
    Marcado), Ulnn e os **Ecos das Escolas** (Rhoz, Draum, Skorn, Ygth, Residual,
    Mhul, Vresk, Orgh, Brakk), mais o Fluxo de Mutação. A Águia-Cadáver soma +1
    por dado.
  - **Lito-arcanista:** escolhe o elemento e **qual magia memorizada sacrificar**.
    O Pulso de Arcanita dá +1d8/+2d8/+3d8 conforme o círculo, fica ativo e é
    rolado a cada acerto; a Ruptura do Núcleo usa o elemento sintonizado.
    Geometria Dérmica e Refração Rúnica também gastam o espaço certo.
  - **Testes de Moral** do Pulso de Estabilidade, Consagrar os Esquecidos e
    Julgamento de Morthan: rolam 2d6 + nível, detectam dados iguais e, com
    alvos marcados (tecla T), dizem o que acontece a cada um pela regra de DV,
    ignorando quem não é caótico ou morto-vivo.
  - Oferenda Reliquial, Misericórdia do Limiar, Dádiva da Pira, Fogo que Não
    Cede e Grito Dissonante sacrificam a magia escolhida. Veredictos, Última
    Chama, Pólvora Arcana, Estopim Mestre, Domínio da Centelha, Tom Imperativo
    e Presságios rolam e gastam o uso. Ouvir Ruídos, Anatomia das Feras, Olho
    de Engenheiro e Audiência rolam a chance em 1d6.
- **Novo dia** (macro, e botão do Mestre na ficha): zera os usos de habilidades
  e magias, que o OD2 nunca zerava, e encerra os efeitos temporários.
- **Tomar dose** (macro): tira a substância do inventário e manda o teste de
  vício só para o Mestre, como o livro pede (Coquetel +1, Marcado −1).
- **Usos por atributo automáticos:** Ecos de Mutação, Domínio da Centelha, Tom
  Imperativo, Presságios, os Veredictos e o Extrato de Mandra passam a ter o
  número de caixas da regra, e não o mínimo de 1.
- **Punhos (Pugilista)** no Arsenal: o dano sobe sozinho (1d4, 1d6, 1d8).
- **Cristais de Centelha** (Vestimenta, Arma, Joia). O de Vestimenta põe +1 na
  CA, ou o modificador de Inteligência a partir da Sincronia Técnica.

## [0.15.0] — 2026-12-03

Fecha o que a 0.14.0 deixou pendente por cautela com mundos existentes. Ainda
não há mesa usando o módulo, então não há ficha para quebrar.

### Modificado
- **Construção Variável (Autokthon e Custódio Solar):** as opções agora são as
  13 do livro (Arma Embutida, Armadura Leve, Armadura Pesada, Arpéu, Asas,
  Braços Extras, Escudo Embutido, Espinhos, Flutuadores, Material Incomum,
  Resistência, Tamanho Grande e Tamanho Pequeno). A lista antiga vinha da nota
  da classe no cofre e trazia opções que o livro não tem, como Sensores Apurados.
  As chaves mudaram, então uma escolha feita na versão anterior precisa ser
  refeita.
- O validador já não acusa habilidades que o livro nomeia fora do formato
  `==[N]==` (nas Restrições, nos Itens Mágicos ou numa caixa), nem a Infâmia do
  Relicário. Agora ele termina sem nenhum aviso.

### Removido
- **Erguer os Consagrados** (Relicário Vivo): não está no livro.
- **Ecos Thurm, Nagh, Zekk e Kregg** (Marcado): a Lista Comum do livro tem sete
  Ecos, e esses quatro não estão nela.

## [0.14.0] — 2026-12-03

O módulo volta a dizer o que o cofre diz. Desde a 0.13.3 o livro ganhou regras
decididas, uma campanha nova e o texto no estilo do Old Dragon, e nada disso
tinha chegado ao Foundry.

### Modificado
- **Classes e raças conferidas habilidade por habilidade** contra o Livro de
  Mecânicas:
  - **Custódio Solar:** tabela de BA própria (a Disciplina Solar já vem somada:
    1,1,2,4,4,4,6,6,6,8,8,8,10,10,10). Pulso de Estabilidade com a regra de DV
    (metade do nível vira pó, dados iguais desintegram até o nível). A Aura dá
    **+2** nas JP contra efeitos caóticos.
  - **Relicário Vivo:** a Oferenda Reliquial funciona como a Cura Milagrosa, mas
    causa dano (1d8/2d8/3d8), e mortos-vivos são curados. A Litania deixa o
    Relicário ser alvo das próprias magias. O Consagrar usa a regra de DV.
  - **Diplomata:** no 3º nível, os membros da comitiva fazem como Ações Fáceis
    os ataques para defendê-lo (também no rótulo da macro *Contratar*).
    Audiência ±1; Dossiê em horas e turnos.
  - **Marcado:** armaduras leves **e médias**.
  - **Narcoguerreiro, Inquisidor Lunar, Guardião da Pira, Astromante, Guardião
    da Centelha, Vociferante e Lito-arcanista:** ajustes de regra que o livro já
    trazia (6º círculo, Julgamento de Morthan com regra de DV, Bastião da Pira,
    Efervescência da Tolerância de Elite e outros).
  - **Silente:** conjura normalmente, mas não pode ser alvo de magia de alvo
    único, nem das próprias. **Grimor:** Vigorosos é +1 em JPC. **Arkanim:**
    Herança Arcana em 1d12.
- **Mantis → Mantes** em todo o módulo: o nome correto do povo.
- **Livro de Lore** reimportado do cofre, já no texto novo. Os trechos do Mestre
  apareciam crus, com `%%mestre%%` à mostra; agora saem como **[Mestre: … ]**.
- README com as 16 classes, as 10 raças e os compêndios atuais.

### Adicionado
- **O Oitavo Ferrão** no Bestiário, e a habilidade *Chamado dos Condenados* do
  Capitão Rorik.

### Removido
- **A Guerra do Esmaecer** deu lugar a **A Guerra dos Dignos** (Fundação, Arco 1
  e Arco 2, um journal por parte). As **70 Ameaças da Campanha** do Esmaecer saem
  junto. A campanha nova escreve as fichas no texto, sem bloco de monstro.
  Mundos que usavam essas fichas ou as páginas antigas perdem esses links.

### Corrigido
- `sincronizar-bestiario` dava todas as fichas do cofre como ausentes quando o
  `bestiario.mjs` estava com fim de linha CRLF (clone no Windows).

## [0.13.3] — 2026-08-17

### Corrigido
- **A Comitiva aplicava todos os ganhos de uma vez**, independentemente do nível
  do Diplomata, e a ficha pedia por escrito que o jogador *desfizesse* o que
  ainda não valia. Isso põe a conferência das regras nas costas de quem devia
  estar jogando. Agora cada degrau entra **só a partir do nível em que a classe
  o concede**: Moral no 1º, PV no 6º, JP e dano no 10º.

### Modificado
- **A macro lê o Diplomata da mesa.** O diálogo lista os personagens do mundo
  que têm a classe Diplomata, com nível e Carisma, e tira os dois números da
  ficha dele — em vez de pedir que alguém os digite de memória a cada
  contratação. Mesma razão de os statblocks virem do compêndio: número digitado
  duas vezes é número que diverge. Continua havendo a opção *Informar à mão*,
  para mundo sem Diplomata ou para simular.
- **A descrição da ficha mostra os cinco degraus da Comitiva**, marcando o que
  está ativo e o que ainda falta, com o nível de destrave — o jogador vê o que
  vem sem reabrir o livro. O texto e a aplicação leem a **mesma** tabela no
  código, então não há como a ficha afirmar um bônus que não foi aplicado.

## [0.13.2] — 2026-08-17

### Corrigido
- **A macro `Contratar` criava fichas com a JP errada.** Um arqueiro saía com
  **JP 4** onde o livro diz **5**, e não havia onde corrigir: ela montava um ator
  do tipo `retainer`, em que a JP é um *getter fixo em 4* — não existe campo.
  Pelo mesmo motivo, Moral não aparecia e a CA só entrava por uma acomodação.

  A macro agora **clona o statblock** do Bestiário, do mesmo tipo `monster`.
  Perde-se o inventário e os atributos do `retainer`; ganha-se a ficha com os
  números do livro, que é o que a mesa consulta. *O tipo certo é o que tem os
  campos, não o que tem o nome certo.*

### Modificado
- **Os ganhos da Comitiva deixaram de ser recado e viraram número.** Como
  `monster` tem os campos, a macro agora aplica de fato: **Moral +1**, **+PV**,
  **+JP** e **+dano em cada ataque** pelo modificador de Carisma. Um arqueiro
  contratado por um Diplomata de Carisma +2 sai com JP 7, Moral 9, 7 PV e +2 de
  dano. A descrição registra o que foi aplicado, para poder ser desfeito se o
  Diplomata ainda não tiver o 10º nível.
- A ficha-modelo `Contratado (modelo)` continua sendo `retainer`, mas passou a
  dizer para que serve: os **especialistas** — alquimista, engenheiro, espião,
  sábio, capitão, marinheiro —, que o livro descreve por preço e serviço e não
  por statblock. Para eles o `retainer` é o tipo certo, porque o que importa é
  profissão, bolso e carga.

## [0.13.1] — 2026-08-17

### Corrigido
- **A API do módulo (`game.ekhoria`) era registrada por último**, depois do tema
  e das duas migrações. Uma exceção em qualquer uma delas abortava o resto do
  gancho `ready` e a API nunca era criada — e o sintoma que chegava ao usuário
  era a macro *Contratar* dizendo "o módulo não está ativo neste mundo", que é
  falso e manda procurar no lugar errado. Agora a API entra **primeiro**, e cada
  tarefa de inicialização roda isolada: uma falhar não leva as outras junto, e o
  erro vai para o console com o nome da tarefa em vez de sumir.
- **A mensagem de erro da macro afirmava algo que não tinha verificado.**
  Agora ela separa os dois casos: módulo realmente inativo, ou módulo ativo com o
  script não carregado — que é o cache do navegador, e nesse caso a mensagem já
  diz `Ctrl+Shift+R` e aponta o console.

## [0.13.0] — 2026-08-17

**Ficha de contratado**, para a Comitiva do Diplomata. O statblock do livro
serve para jogar um corpo no mapa; ele não serve para o jogador *gerir* um
seguidor, que é o que a classe pede.

### Adicionado
- **Novo compêndio `Ekhoria: Ferramentas`** (tipo Macro) com a macro
  **Contratar**. Ela lista os contratados do Bestiário, pergunta quantos e qual
  o modificador de Carisma do Diplomata, e cria as fichas prontas. Os números
  saem **do próprio compêndio**, não de uma tabela dentro do script — repetir os
  statblocks no código criaria a mesma estatística em dois lugares, que é como
  elas divergem.
- **Ficha-modelo `Contratado (modelo)`** (ator do tipo `retainer`), na pasta
  *Fichas de Contratado* do Bestiário. Serve para quem não está no livro (um
  especialista, um marinheiro, um NPC da mesa) e para quando não se quer depender
  do JavaScript do módulo.
- `game.ekhoria.contratar()` e `game.ekhoria.contratos()` na API do módulo.

### Notas
O Old Dragon 2 tem três tipos de ator, e **`monster` e `retainer` não se
convertem um no outro** — por isso o módulo entrega os dois, e a macro cria uma
ficha *a partir* do statblock em vez de fingir que são a mesma coisa:

| | `monster` (statblock do livro) | `retainer` (ficha de contratado) |
|---|---|---|
| CA | número escrito | **derivada** de DES + equipamento |
| JP | número escrito | **fixa em 4**, é getter, não tem campo |
| Moral | tem campo | **não existe** |
| DV | tem campo | não existe; existe `level`, inicial 0 |

O que o `retainer` não sabe guardar, a macro **escreve nas notas da ficha** em
vez de deixar sumir calado. A CA do livro entra por *CA extra*, porque o livro
declara o resultado e não nomeia a armadura — e a nota avisa para zerar aquele
campo ao equipar armadura de verdade, senão a CA soma duas vezes.

O `level: 0` inicial do `retainer` é, por acaso, exatamente o estado do
Aprendiz: *"não estão prontos para receber um nível em uma classe"*.

Os ganhos da **Comitiva** (+1 Moral, +PV, +JP e Dano por Carisma) não têm campo
em nenhum dos dois tipos. A macro soma os PV do 6º nível ao máximo da ficha e
escreve os demais nas notas.

## [0.12.0] — 2026-08-17

**Contratando** — as regras de contratação do Old Dragon 2 (LB2, cap. 6), que
não existiam em lugar nenhum clicável. Verificado com o Maicon que o sistema
`olddragon2e` não empacota estas fichas, então não há duplicata.

O material foi repartido pelo que se faz com cada parte: **o que se arrasta
virou ficha, o que se rola virou tabela, o que se lê virou página.**

### Adicionado
- **9 fichas no bestiário**, em duas pastas novas. *Contratando — Mercenários*:
  Soldado Leve, Piqueiro, Soldado Pesado/Sargento, Arqueiro, Besteiro,
  Cavaleiro Leve e Cavaleiro de Guerra, **ordenados por preço** — que é como se
  lê essa tabela na hora de contratar. *Contratando — Aprendizes e Ajudantes*:
  Aprendiz e Ajudante.
- **Teste de Reação** (tabela 6.3) como tabela rolável de 2d6 em *Ekhoria:
  Tabelas*. A última faixa vai de **12 a 20**, e não "12": o livro escreve
  "12+", e com modificador de Carisma positivo o 13 e o 14 ficariam sem linha.
- **Página "Contratando"** na Referência do Mestre: os quatro especialistas, a
  tabela de perguntas do sábio, o custo de tripulação, as regras de contrato dos
  mercenários (sargento acima de seis homens, +1 PO de alimentação por homem),
  lealdade e limite de ajudantes por Carisma, e a divisão de XP dos aprendizes.

### Notas
- **O Arqueiro causa 1d8 com arco curto, e isso não é engano.** Em OD2 o dano do
  arco é regido pela flecha empunhada, não pelo arco. Está comentado no código
  para não ser "corrigido" para 1d6 mais tarde.
- **Soldado Pesado e Sargento são a mesma ficha.** O sargento é o mesmo homem
  com +50% de salário, não outra unidade.
- **Aprendiz é uma ficha só**, com as quatro habilidades de classe listadas como
  escolha: o statblock é idêntico nos quatro casos, e quatro atores quase iguais
  só dariam ao Mestre uma decisão a mais na lista.
- `encontro` e `tesouro` ficaram de fora destas fichas de propósito — as tabelas
  9.4 e 9.5 são de encontro aleatório, e mercenário contratado não é encontrado:
  ele chega porque foi pago para chegar.
- O DV `½+1` do Aprendiz e do Ajudante não casa com o parser numérico de DV, e
  por isso vai para a ficha como texto. Não quebra nada, porque o `pv` declarado
  tem precedência sobre o cálculo — mas **vale um olho no Foundry**.

## [0.11.2] — 2026-08-17

Higienização. Nenhuma regra de jogo mudou.

### Corrigido
- **Sumiram os nomes de arquivo do cofre de dentro dos journals da campanha.**
  Eram 38 referências como `` `02_nacoes.md` `` e `` `10_segredos.md:31` ``,
  espalhadas pelos cinco arcos. No Obsidian isso é navegação — clica e abre. No
  Foundry era o caminho de um arquivo que o leitor não tem. Não eram
  `[[wikilinks]]`, então passaram inteiras pelo conversor: para ele crase é
  código, e código se preserva. Agora **10 viraram link** para a página
  correspondente da campanha, **28 viraram o nome do capítulo** do Livro de Lore,
  e **2 foram removidas** por não terem destino no módulo — estas duas saem
  anunciadas no aviso do importador, não em silêncio. O número de linha (`:31`)
  é sempre descartado: endereça um arquivo que não acompanha o módulo e envelhece
  na primeira edição do cofre.

### Removido
- `_msg.txt` da raiz — rascunho de mensagem de commit que virou arquivo
  rastreado no v0.6.8.
- `assets/icones/_mapa.json` — duplicata do mapa `ARQUIVO` de
  `tools/data/icones.mjs`. Ninguém lia, e viajava no zip.

### Modificado
- O cabeçalho de `tools/data/icones.mjs` dizia "Gerado por
  `tools/make-icones.py` — não edite à mão". **Esse script nunca existiu**, nem
  no repositório nem na história dele. Era a mesma mentira que `campanha.mjs`
  contava antes do `ca09490`, e custa o mesmo: quem lê acredita que pode
  regenerar, não edita ali, e o mapa apodrece. Agora o cabeçalho diz a verdade e
  explica como acrescentar um ícone à mão.

## [0.11.1] — 2026-08-17

Alterações do cofre feitas depois da build de 0.11.0.

### Modificado
- **Cinco magias trocaram porcentagem por teste de atributo**, acompanhando a
  conversão feita no livro de mecânicas: *Detectar Doença* (INT Normal/−2/−5 para
  saber **qual** doença; a infecção em si passa a ser detectada sem teste),
  *Identificação* (INT, com resultado explícito para sucesso, falha e 20 natural),
  *Análise Essencial de Alamir* (INT Fácil +2, e o alvo não precisa ser item) e
  *Runas Explosivas* (INT Muito Difícil −5; o talento **Armadilhas** de um Ladrão
  só a encontra num resultado 1).
- ***Aura Esotérica de Nystul*** deixou de ser "50% de notar a fraude": agora torna
  *Identificação* e *Análise Essencial de Alamir* **Muito Difíceis (−5)** sobre o
  item, e na falha o conjurador lê a aura plantada como verdadeira.
- **Filhos de Arkádia** (Arkanim) ganhou o raio que faltava na descrição: **9 m**,
  chance de 1 em 1d6.

### Adicionado
- **Malha de Núcleo Aflorado** (armadura leve, CA 2, 30 po, Carga 1) — a peça do
  dia a dia em Arkádia. Enquanto vestida, **Filhos de Arkádia** detecta a **18 m**
  em vez de 9. Com ela, o requisito das armaduras de Núcleo Lítico deixa de ser
  uniforme: a Malha **basta o núcleo** e serve a qualquer Arkanim, enquanto
  Vestimenta e Panóplia continuam exigindo o treino de Lito-arcanista.

### Notas
- Divergências conhecidas e **não** transportadas nesta versão, por estarem fora do
  alcance dos importadores atuais: a tabela geral *Experiência e Progressão — 1º ao
  15º* (o módulo só tem a versão específica de *A Guerra do Esmaecer*) e a campanha
  **Companhia** inteira, com 8 arquivos — o `importar-campanha.mjs` tem
  `"A Guerra do Esmaecer"` fixo no caminho e só enxerga uma campanha.

## [0.11.0] — 2026-08-12

Transporte das alterações do cofre Obsidian acumuladas desde 31/07.

> **Nota sobre a numeração.** O `module.json` já estava em 0.10.0 e este arquivo
> parou no 0.6.8 — as versões 0.7 a 0.10 saíram sem entrada. Não inventei o
> histórico delas; o `package.json`, que tinha ficado para trás em 0.6.6, foi
> alinhado ao módulo.

### Adicionado
- **O Livro de Lore, inteiro.** 18 capítulos, 227 KB, uma página por capítulo na
  ordem de leitura. Ele nunca esteve no módulo: o que havia no pack de lore é um
  texto próprio, mais curto, escrito antes do livro e nunca reconciliado com ele.
  As duas entradas convivem no mesmo pack até você decidir qual fica.
- **15 magias exclusivas de classe** (Guardião da Centelha, Vociferante,
  Astromante), em pasta própria — capítulo que não existia no módulo.
- **O relógio do Breu e suas Consequências**, do capítulo de Regras de Ambiente:
  três tabelas (tempo de permanência, Marca, Ruína). Também nunca transportado.
- **Nomes de Vornfell e Benellikov** (7 tabelas). Benellikov tem duas listas de
  sobrenome porque o nome diz de que andar da cratera a pessoa veio.
- Narcoguerreiro: **Receitas de Combate**. Arkanim: **Cristal à Vista**.

### Modificado
- **Bestiário:** JP recalculada em 19 fichas; `tipo` normalizado em 7
  (`Ladino`→`Ladrão`, `Combatente`→`Guerreiro`, `Caçador`→`Voraz`). Fauce do
  Breu: *Filha da Contenção que Falha* → **Feita de Escuro**.
- **Voraz:** *Talentos/Firmeza de Caçador* e *Caçada Implacável* renomeados para
  **de Voraz** e **Perseguição Implacável**. O **Golpe de Abate** agora só vale
  contra criatura já identificada por *Anatomia das Feras*.
- **Pugilista:** *Bom de Briga* → **Punhos como Arma**, com dano de 1d4/1d6/1d8
  (era 1d2/1d4/1d6). *Calejado* passa a dar **+1 PV por nível**, retroativo, e
  não mais +1 uma única vez. As Três Escolas deixaram de ser só sabor: cada uma
  concede +1 em dano, CA ou nocaute.
- **Cristais:** os quatro reescritos, agora com o custo de cada um como regra
  (o Ônix satura, a Centelha Solar não apaga, o Erebo devora curas). Erebo passa
  a ×8. Munições de Erebo remarcadas (40/50/100 → 90/110/180 po).
- **Fungos:** a duração deixou de escalar com o nível — `1d4 + nível` virou
  `1d4+1`. Num personagem de 10º isso é 14 rodadas virando 3. Nargula vai a
  2d6+6 h; Fungo Ébano vira −2 nos ataques contra o usuário, por 1d4+1 horas.
- Recuperação de vício do Albinus: Difícil (−5) → **Muito Difícil (−5)**.

### Corrigido
- **O validador nunca conferiu o bestiário.** A regex do bloco ```` od2-monstro ````
  exigia LF e o cofre grava CRLF: nenhuma ficha casava, e a área reportava
  "0 erros" com toda confiança enquanto 19 JPs estavam erradas.
- **Os quatro Silentes Ancorados viravam um só.** O `norm()` apaga parênteses —
  certo para *Ecdise (desvantagem)*, errado para nome de criatura. O Arqueiro
  era comparado contra o Sargento de 5º nível: onze erros que não existiam.
- A comparação de habilidades do `validar.mjs` era um `Set` construído de um
  ternário com os dois ramos vazios. Sempre vazio, sempre em silêncio. Quem faz
  isso agora é o `sincronizar-bestiario.mjs`.
- *Encontros — Breônia*: a escolta do mercador de ônix vai a **Nihilvale**.

### Ferramentas
- `sincronizar-bestiario.mjs` (novo): troca no bestiário só os campos de que o
  cofre é dono, preservando a curadoria que não existe na fonte. Aponta renome
  de habilidade sem mexer na descrição. Idempotente.
- `importar-lore.mjs` (novo): gera o Livro de Lore a partir do cofre.
- `markdown.mjs` (novo): o conversor de Markdown saiu de dentro do
  `importar-campanha.mjs` para ser usado pelos dois importadores. Verificado
  como neutro — a campanha regerada saiu byte a byte idêntica.
- `validar.mjs` deixou de repetir dezesseis avisos de *Reputação*: o livro passou
  a documentá-la uma vez só, num capítulo próprio.

## [0.6.8] — 2026-06-19

### Modificado
- **Sincronização das raças com o livro de Mecânicas atual.** O `racas.mjs`
  estava baseado num rascunho antigo; alinhado ao capítulo *Povos* vigente:
  - **Autokthon:** a antiga "Adaptabilidade (+1 JP)" vira **Núcleo Exposto**
    (vulnerabilidade: suscetível a efeitos mentais, JPS Difícil); a lista de
    **Construção Variável** passa a ser as 12 adaptações oficiais (Chassi
    Blindado, Carcaça de Cerco, Membro-Ferramenta, etc.).
  - **Atlante:** "Adaptabilidade/Letrados" → **Filhos da Corrente** (+1 CA/JPD
    ao se mover) e **Erudito Errante**.
  - **Cambion:** "Graça Diabólica (+1 JPD)" → **Sangue Infernal** (reduz dano
    de fogo + JP vs Medo).
  - **Elfo Drow:** "Graciosos (+1 JPD)" → **Pacto da Teia**.
  - **Nefilim:** "Graciosos (+1 JPD)" → **Luz Celeste**.
  - **Mantes:** "Saltadores + Graciosos" fundidos em **Sentidos de Caçador**.
  - **Grimor:** raça renomeada (era "Varko") e "Têmpera das Profundezas"
    completada com o reconhecimento do subterrâneo.
- Arkanim, Orc do Sol Poente e Silente já estavam alinhados.

## [0.6.7] — 2026-06-18

### Adicionado
- **As 8 classes que faltavam**, completando as 16 do cenário: Inquisidor
  Lunar, Guardião da Pira, Astromante, Vociferante de Arcanita, Sabotador da
  Cratera, Corvo, Marcado e Mestre das Armas.

### Modificado
- **Sincronização com o vault (revisão de balanço das classes):**
  - **Clérigo:** Inquisidor Lunar e Guardião da Pira trocam a Cura Milagrosa
    por um espontâneo temático (Misericórdia do Limiar / Dádiva da Pira),
    alinhando ao padrão das especializações de Clérigo do OD2.
  - **Mago:** Guardião da Centelha — Domínio da Centelha agora vezes/dia = mod.
    INT e o capstone integra um 2º Cristal; Lito-arcanista ganha Foco Arcano
    (ataca por INT) e tem o Dado de Vida corrigido para **d6**.
  - **Guerreiro:** Mestre das Armas — Sequência Tática concede o Ataque Extra
    (com trava de encadeamento); Narcoguerreiro — Metabolismo Acelerado
    suavizado (o vício volta a pesar).
- **XP de todas as classes validado contra o Old Dragon 2.**

## [0.6.6] — 2026-06-15

### Modificado
- **Sincronização das mecânicas com o livro de Mecânicas (vault).** Várias
  classes e raças foram alinhadas à versão atual do material-fonte:
  - **Classes:** Custódio Solar ganha "Pulso de Estabilidade" (a antiga
    "Presença da Luz" foi absorvida pelo Núcleo da Chama Primordial); Voraz
    ganha "Golpe de Abate" e "Ouvir Ruídos", "Conhecimento de Abominações"
    vira "Anatomia das Feras" (evolução no 10º), e "Rastreamento" sai;
    Pugilista "Calejado" passa a +1 PV permanente (não +2/nível); Guardião da
    Centelha ganha "Sincronia Técnica" e "Reajuste Rápido" como habilidades
    próprias e troca Cinthara→Durgrann; Lito-arcanista e Voraz têm as
    restrições de armas/armaduras corrigidas; Narcoguerreiro e Diplomata têm
    nomes/efeitos ajustados.
  - **Raças:** Orc do Sol Poente troca "Disciplina de Marcha" por "Fúria dos
    Ancestrais (Ki)" e ganha +1 de dano (cortante/perfurante) em "Técnica
    Refinada"; Varko corrige a inversão entre "Conhecimento das Profundezas"
    (+1 JPC) e "Vigorosos"; Silente, Mantes e Autokthon têm textos ajustados.
  - **Arsenal:** Erebo passa a custo ×5; grafia "Arkanita"→"Arcanita".
  - **Magias:** "Toque do Carniçal" (grafia) e verbo da JP ("evita").

## [0.6.5] — 2026-06-15

### Corrigido
- **Pacote de distribuição (`ekhoria.zip`) inválido.** Nas versões 0.6.3 e 0.6.4
  o arquivo fora gerado como um *tar* com extensão `.zip` (o `tar` do Windows
  ignora a extensão), e o Foundry não conseguia instalá-lo (`FILE_ENDED` /
  "No module manifest found"). Agora o zip é gerado com `tools/make-zip.py`
  (zip real, separadores `/`), compatível com o extrator do Foundry.

## [0.6.4] — 2026-06-15

### Modificado
- **Distribuição via release do GitHub.** O `manifest` passa a apontar para
  `releases/latest/download/module.json` e o `download` para o `.zip` do release
  versionado, em vez dos arquivos crus do branch `main`. Isso evita que um push
  no `main` altere a versão servida a instalações existentes — cada release fica
  imutável e a atualização no Foundry segue o fluxo padrão de módulos.

## [0.6.3] — 2026-06-15

### Corrigido
- **Tipo de dano das armas compatível com o sistema OD2.** O `damage_type` das
  armas passava em português (`cortante`/`impactante`/`perfurante`), valores que
  o enum do sistema rejeita; agora é traduzido na geração dos compêndios para
  `slashing`/`bludgeoning`/`piercing`. Os dados-fonte (`tools/data/itens.mjs`)
  seguem em português — a tradução acontece no `weaponDoc` (`tools/lib.mjs`).
- **Badge "Ekhoria" na ficha.** A detecção lia `system.classe.value`, que não
  existe no Old Dragon 2e (classe e raça são *Items* embarcados na ficha). Agora
  o aviso aparece quando a ficha tem um Item `class`/`race` do cenário, com
  comparação de nome sem acento/caixa.
- **Diálogos de classe/raça migrados para `DialogV2`** (a `Dialog` V1 está
  deprecada no Foundry v13). A inserção do badge passa a usar DOM nativo
  (sem `innerHTML`) e funciona tanto em fichas AppV1 quanto V2.

### Removido
- Setting interno `versao` (não utilizado).

## [0.6.2] — 2026-05-22

### Adicionado
- **Lore completo dos Silentes** no compêndio Ekhoria: Cenário (Lore) — origem
  (Magia do Eco / Ritual do Eco Contaminado), aparência, manutenção (sangue e
  unguentos), personalidade e ganchos de aventura. Páginas de lore autorais
  ficam em `tools/data/lore-extra.mjs` (não sobrescritas pelo gerador).

## [0.6.1] — 2026-05-22

### Modificado
- **Silente** atualizado com as regras oficiais fornecidas pelo autor (não mais
  reconstrução): Eco-Sombrio (1 em 1d6 de não ser percebido, não restrito a
  penumbra), Corpo Estático (inclui substituir partes/transferir o Eco), Eco
  Antimágico (magias de área afetam normalmente). Descrição atualizada com o
  lore da Magia do Eco / Ritual do Eco Contaminado.

## [0.6.0] — 2026-05-22

### Adicionado
- **3 raças que faltavam**, completando as 10 raças originárias do cenário:
  - **Arkanim** e **Atlante** — com ficha mecânica transcrita do livro de
    mecânicas (corrigindo omissão das versões anteriores, que tinham só 7 raças).
  - **Silente** — recriado a partir do material original do cenário (o livro de
    mecânicas não define habilidades raciais para ele; é pré-requisito do
    Relicário Vivo). Sujeito a ajuste pelo Mestre.
- Tabela de raças e nota de conversão do journal atualizadas.

## [0.5.4] — 2026-05-22

### Corrigido
- **Cabeçalhos dos Journals (de verdade desta vez).** O conteúdo passa a ser
  envolvido na classe `odo-markdown` — a mesma que o sistema OD2 usa nos seus
  próprios journals —, então os cabeçalhos herdam o estilo oficial (carmesim
  legível) e as tabelas/listas ficam estilizadas como nos compêndios do sistema.
  (A tentativa anterior com `.ekhoria-doc` não pegava porque o sistema só
  estiliza cabeçalhos dentro de `.odo-markdown`.)

## [0.5.3] — 2026-05-22

### Corrigido
- **Legibilidade dos cabeçalhos nos Journals.** Os títulos das seções ficavam
  numa cor clara (herdada do tema do sistema), quase invisíveis no fundo branco.
  O conteúdo dos journals do Ekhoria agora é envolvido em `.ekhoria-doc` e
  estilizado no ekhoria.css com cabeçalhos legíveis (escopado, sem afetar
  journals de outros módulos). Também estiliza tabelas e citações.
- Removido o título `<h1>` duplicado dentro das páginas de referência (o nome da
  página já é exibido pelo Foundry).

## [0.5.2] — 2026-05-22

### Adicionado
- **Compêndio "Ekhoria: Cenário (Lore)"** — o sourcebook de ambientação,
  transcrito do livro de lore: Sobre Ekhoria, Como Usar, Povos de Ekhoria, as
  10 nações (Arkádia, Benellikov, Areias Esquecidas, Breônia, Cinthara, Ferro
  Velho, Triarcis, Vale da Águia, Vornfell, Yorugan), A Tríade de Ekhoria,
  Cosmologia, Calendário e Organizações — em 17 páginas de Journal.

## [0.5.1] — 2026-05-22

### Modificado
- **Ícones temáticos** em todo o conteúdo, usando os ícones do próprio sistema
  OD2 (garantidos de existir, sem risco de ícone quebrado): magias por escola
  (arcana/divina/necromante/ilusionista), armas por tipo de dano
  (cortante/perfurante/impactante/disparo), armaduras, munições, substâncias e
  cristais, além de ícones consistentes para classes, raças e habilidades.

## [0.5.0] — 2026-05-22

### Adicionado
- **Compêndio "Ekhoria: Tabelas"** (RollTables jogáveis): Falha Crítica de Arma
  de Fogo (1d6), Marcas do Cambion (1d12), Construção Variável do Autokthon
  (1d13) e Fungo do Degelo Aleatório (1d8).

## [0.4.3] — 2026-05-22

### Corrigido
- **Custódio Solar:** o aprimoramento que concede ao Autokthon uma 3ª
  característica de Construção Variável agora é computável na ficha. Como o tipo
  `class_ability` não suporta `variable_construction`, foi criada a habilidade de
  raça **Construção Variável (Custódio Solar)** (compêndio Ekhoria: Raças, pasta
  "Aprimoramentos de Classe"): ao adicioná-la, o personagem ganha o 3º seletor de
  construção (2 da raça + 1 do Custódio). Descrição da habilidade da classe
  atualizada com a instrução.

### Revisão
- Todas as 8 classes reconferidas contra o livro (EKHORIA_MECANICAS.docx);
  habilidades e progressões confirmadas.

## [0.4.2] — 2026-05-22

### Adicionado
- **Materiais e Cristais** como itens no compêndio Arsenal: Prata, Bronze,
  Mitral, Arkanita, Ônix, Centelha Solar e Erebo (efeitos em armadura/arma/arma
  de fogo e multiplicador de custo).
- **Munições Especiais**: Balas de Prata, de Ferro Frio e Perfurantes (Mitral).
- **Munições de Cristal** (12): Flecha/Virote/Bala de Arcanita, Ônix, Centelha
  Solar e Erebo, com dano extra, efeito e risco. A regra de Instabilidade de
  Ressonância (só funcionam em armas mundanas) segue no journal de referência.

## [0.4.1] — 2026-05-22

### Corrigido
- **Talentos de Diplomata** e **Talentos de Caçador** agora usam a mecânica
  nativa de talentos do OD2 (campo `rogue_talents` populado), fazendo a ficha
  exibir o alocador de pontos por talento (base 2 + pontos por nível, máximo 5),
  igual aos Talentos de Ladrão. Cada talento tem nome e descrição próprios.
- Nota: o sistema calcula os pontos por **Destreza** (correto para o Voraz).
  Para o **Diplomata**, que no livro usa **Carisma**, a alocação deve ser
  ajustada manualmente — registrado na descrição da habilidade.

## [0.4.0] — 2026-05-22

### Adicionado
- **Compêndio "Ekhoria: Arsenal"** (itens): armas regionais (Kurogane, Soqueiras,
  Kattar), armas de fogo (Pistola e Mosquete de pederneira), armaduras (Couraça
  Lagarto-Gelo e armaduras de Núcleo Lítico) e substâncias alquímicas / Fungos do
  Degelo (Mandra, Albinus, Nargula, Sacos de Esporos, Máscara de Nurillion, etc.).
- **Compêndio "Ekhoria: Magias"**: 45 magias das quatro escolas — Arcana (9),
  Divina (18, por divindade Aelora/Chronael/Morthan), Necromante (9, incluindo
  o Buquê Púrpura exclusivo) e Ilusionista (9) — com escola, círculo, alcance,
  duração, Jogada de Proteção e descrição.
- Página de journal "Arsenal — Materiais, Cristais e Regras" (metais especiais,
  cristais de Ekhoria, regras de armas de fogo, vício e extração de despojos).

## [0.3.0] — 2026-05-22

### Corrigido
- **Conteúdo de raças e classes reescrito conforme o livro oficial "Ekhoria —
  Mecânicas para Old Dragon 2".** As versões anteriores usavam dados de
  placeholder incorretos.
- **Raças (7):** Autokthon, Cambion, Elfo Drow, Mantes, Nefilim, Orc do Sol
  Poente e Varko, com movimento, infravisão, alinhamento e habilidades fiéis ao
  livro. Removidas as raças inexistentes Arkanim, Atlante e Silente; adicionado
  Elfo Drow.
- **Classes (8):** progressões de XP/BA/JP transcritas das tabelas do livro
  (Especializações de Clérigo, Guerreiro, Mago e Ladrão), com restrições,
  Dado de Vida e habilidades por nível corretas. Evoluções de habilidade
  ([3]/[6]/[10]) mapeadas para os campos level3/level6/level10.

### Notas
- "Silente" e "Arkanim" aparecem como restrições de classe, mas no livro são
  identidades de origem/lore, não raças jogáveis com ficha própria.

## [0.2.0] — 2026-05-21

### Adicionado
- Pipeline de build: conteúdo editável em `tools/data/`, compilado para LevelDB
  via `@foundryvtt/foundryvtt-cli` (`npm run build`).
- Fontes JSON versionadas em `packs-src/` (uma por documento).
- Progressões oficiais de BA/JP/XP por arquétipo (Guerreiro, Clérigo, Mago, Ladrão),
  extraídas do SRD do Old Dragon 2e.
- Habilidades de classe e de raça como itens separados, vinculados por UUID.
- Pasta de compêndios "Ekhoria" (`packFolders`) e `ekhoria.zip` distribuível no repositório.

### Modificado
- **Classes e raças agora usam os tipos nativos do sistema** (`class`, `class_ability`,
  `race`, `race_ability`) em vez do tipo inexistente `feature`. Com isso, integram-se de
  fato à mecânica do Old Dragon 2e (Dado de Vida, progressão, restrições de raça,
  movimento, infravisão, alinhamento, bônus de JP, CA natural, usos diários).
- Compêndios migrados do formato legado **NeDB (`.db`)** para **LevelDB**, exigido pelo
  Foundry v13.
- `module.json`: caminhos dos packs apontando para as pastas LevelDB; compatibilidade
  declarada para Foundry v13 e OD2 v2.x; `download` apontando para o `ekhoria.zip`.

### Removido
- `gerar-compendios.js` (gerava itens com o tipo errado `feature`), substituído por `tools/`.
- Arquivos `.db` antigos (NeDB), substituídos pelos packs LevelDB.

## [0.1.0]

### Adicionado
- Versão inicial do módulo: 8 classes e 9 raças do cenário Ekhoria e um journal de
  referência, gerados como itens genéricos em formato NeDB (`.db`).
