// Arquétipos: 2 Habilidades no Tier D, +1 no Tier B, +1 no Tier S. Cada um traz uma Limitação própria.
// costMod: acréscimo automático ao custo de Determinação em certas situações (usado pelo botão de usar habilidade).
const AR = (key, name, desc, limitation, abilities, opts = {}) => ({
  name, type: "archetype",
  system: {
    ...opts,
    key, description: `<p>${desc}</p>`,
    limitation: { name: limitation[0], description: limitation[1] },
    abilities: abilities.map(([n, freq, text, auto]) => ({ key: n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name: n, frequency: freq, description: text, auto: auto ?? null })),
    costMod: opts.costMod ?? null, choices: opts.choices ?? [], source: "Livro Básico"
  }
});

export default [
  AR("anti-heroi", "O Anti-Herói", "Passado conturbado, agora do lado dos mocinhos — por conveniência ou de verdade?",
    ["Má Reputação", "Muita gente ainda desconfia de você: em Cenas de Resgate, o custo de Determinação dos Poderes aumenta em 2."],
    [["Amigo de um Amigo", "edição", "Um contato do crime revela a localização de um artefato ou pessoa, ou um evento iminente. Depois role 1d20: 5 ou menos, você fica devendo um favor."],
     ["Jogo Sujo", "rodada", "Ao acertar um Ataque, 2 de Determinação e uma Ação: +2 de Dano por Tier.", { cost: 2, actions: 1, extraDamage: "2*@t" }],
     ["Eu Sigo Outras Regras", "edição", "Ao fazer algo moralmente questionável, usa um Ponto de Edição do Editor como Ponto de Roteiro."],
     ["Lobo Solitário", "cena", "Ao agir impulsivamente e sozinho, Vantagem nos Testes da próxima Rodada."]],
    { costMod: { scene: "resgate", amount: 2 } }),

  AR("avatar-escolhido", "Avatar Escolhido", "Manifestação de uma força ou entidade maior, com obrigações para com ela.",
    ["Vontade Superior", "No início da Edição role 1d20; com 7 ou menos, o Editor dá um objetivo ligado à entidade. Se falhar, perde os Poderes até o fim da Edição."],
    [["Assistência Superior", "edição", "Se cumprir a Vontade Superior ou a rolagem dela for 8+, recebe 1 Ponto de Roteiro.", { grantPR: 1 }],
     ["Visão do Destino", "edição", "No começo da Edição role 1d20 e guarde: pode substituir uma rolagem sua, de outro jogador ou do Editor por ele.", { destinyDice: 1 }],
     ["Marca do Escolhido", "cena", "Usando seu símbolo para impor respeito ou medo, Vantagem em Espírito para persuadir, manipular ou intimidar."],
     ["Dádiva Poderosa", "edição", "5 de Determinação: +1 Grau num Poder até o fim da Cena; depois marca uma Condição.", { cost: 5, gradeBoost: 1, selfCondition: 1 }]],
    { editionRoll: { die: "1d20", threshold: 7 } }),

  AR("campeao-do-amanha", "Campeão do Amanhã", "Farol de esperança que inspira civis e faz vilões hesitarem.",
    ["Código de Conduta", "Escolha: Dar o Exemplo (oferecer rendição ao deixar um Vilão Ferido), A César o que é de César (seguir as leis) ou Proteção (salvar inocentes antes de tudo). Quebrá-lo zera sua Determinação."],
    [["Presença Inspiradora", "rodada", "3 de Determinação: aliados que o vejam ou ouçam recebem +Tier na próxima rolagem.", { cost: 3, allyBonus: "@t" }],
     ["Ninguém Fica Para Trás!", "cena", "Move-se instantaneamente para interceptar o Dano de um aliado ou civil; marca uma Condição em vez de sofrer o Dano.", { selfCondition: 1 }],
     ["Heroísmo Clássico", "cena", "Em Cena de Resgate, a primeira ação não custa Determinação (exceção à regra do custo mínimo)."],
     ["Verdade e Justiça", "cena", "4 de Determinação: sucesso automático em revelar a verdade, mostrar o invisível ou expor corrupção.", { cost: 4 }]],
    { choices: [{ key: "codigo", label: "Código de Conduta", options: ["Dar o Exemplo", "A César o que é de César", "Proteção"] }] }),

  AR("cavaleiro-das-trevas", "Cavaleiro das Trevas", "Vigilante sombrio: furtividade, artes marciais e equipamentos.",
    ["Pés no Chão", "Só pode ter Treinamento Marcial e Tecnologia acima do Grau 1."],
    [["Eu sou a Noite", "cena", "Sem ninguém olhando e sem estar preso, desaparece e reaparece numa Zona adjacente."],
     ["Artista Marcial", "passiva", "Recebe Grau 1 em um Treinamento Marcial.", { grantChoice: ["artes-marciais", "armas-brancas", "atirador"] }],
     ["Cinto de Utilidades", "cena", "3 de Determinação: obtém um item adequado para resolver um problema narrativamente.", { cost: 3 }],
     ["Preparo", "edição", "Ao tirar um momento para se preparar, recebe 1 Ponto de Roteiro.", { grantPR: 1 }]],
    { powerCap: { max: 1, except: ["@martial", "@tech"] } }),

  AR("detetive", "O Detetive", "Olho vivo e faro fino para suspeitos e pistas.",
    ["Caso Arquivado", "Um caso não resolvido o assombra: uma vez por Edição ele vem à tona e você tem Desvantagem nas rolagens sociais até o fim da Cena."],
    [["Elementar!", "sempre", "3 de Determinação numa cena de crime: o Editor responde honestamente o que aconteceu, o que você não vê, quantos envolvidos ou para onde o rastro leva.", { cost: 3 }],
     ["Inquisidor", "sempre", "2 de Determinação: capangas contam tudo o que sabem.", { cost: 2 }],
     ["Só Mais Uma Coisa…", "edição", "Detecta mentiras até o fim da Cena."],
     ["Caderno de Anotações", "edição", "Revela um detalhe crucial ou liga os pontos: recebe 1 Ponto de Roteiro.", { grantPR: 1 }]]),

  AR("emissario-da-paz", "Emissário da Paz", "Força inabalável e compaixão: a diplomacia vem primeiro, as armas depois.",
    ["Código do Diplomata", "Não ataca preventivamente nem quem ainda não foi agressivo. Agir contra isso ou não oferecer rendição a um Vilão na última Caixa de Condição zera sua Determinação até o fim da Cena."],
    [["Frente Unificada", "cena", "3 de Determinação e uma Ação: por uma Rodada, Dano Físico ou Energético sofrido por aliados na sua Zona é somado e dividido igualmente entre os Heróis conscientes dela.", { cost: 3, actions: 1 }],
     ["Voz do Embaixador", "cena", "2 de Determinação e uma Ação: inimigos Próximos fazem Teste Oposto de Espírito; quem falhar fica Abalado e não usa Poderes com custo por 1 Rodada.", { cost: 2, actions: 1, test: { attr: "espirito", vs: "espirito", status: ["abalado"], area: true } }],
     ["Fluidez Marcial", "passiva", "Recebe 1 Grau em Artes Marciais ou Armas Brancas.", { grantChoice: ["artes-marciais", "armas-brancas"] }],
     ["Requisição Soberana", "edição", "Em Resgate, 4 de Determinação e uma Ação: por duas Rodadas usa Espírito no lugar de Mente ou Precisão em Ações Heroicas de multidão, desarme ou contenção.", { cost: 4, actions: 1 }]]),

  AR("enfurecido", "Enfurecido", "Poder bruto que avança como rolo compressor.",
    ["Efeito Colateral", "Numa Cena, não pode ajudar civis até a ameaça ser neutralizada."],
    [["Tudo no Ringue", "cena", "Escolha um inimigo: até o fim da Cena, ambos têm Vantagem em Ataque e Dano um contra o outro."],
     ["Quebra-Correntes", "cena", "2 de Determinação: destrói uma barreira (portão de aço, amarras místicas, parede reforçada).", { cost: 2 }],
     ["Vermelho de Raiva", "cena", "Ao marcar Ferido, +Tier+2 em Ataque e Dano até o fim da Cena ou até limpar a Condição.", { onWounded: { atk: "@t+2", dmg: "@t+2" } }],
     ["Mundo de Papelão", "edição", "Diante de um desafio à altura e após um discurso, Dado de Dano um passo acima até o fim da Cena.", { stepUp: 1 }]]),

  AR("genio", "O Gênio", "O cérebro é a arma mais poderosa.",
    ["Entrando em Parafuso", "Sua Iniciativa é 10 + Agilidade − Mente."],
    [["Xeque-Mate", "cena", "Uma Ação: move um aliado no mesmo Local até 1 Zona."],
     ["É Trivial!", "passiva", "Entende o básico de qualquer dispositivo e, com tempo, conserta qualquer mecanismo terrestre."],
     ["Conhecimento Tecnológico", "passiva", "Recebe 1 Grau num Poder de Tecnologia.", { grantChoice: ["@tech"] }],
     ["Bláblalogia", "edição", "Com uma explicação científica extensa, recebe 1 Ponto de Roteiro.", { grantPR: 1 }]],
    { initiative: "10+@attr.agilidade-@attr.mente" }),

  AR("herdeiro-do-manto", "Herdeiro do Manto", "Carrega um manto que passou por gerações, e as comparações que vêm com ele.",
    ["Peso da Expectativa", "Uma vez por Edição, ao ser comparado ao manto, marca uma Condição."],
    [["Estilo Novo!", "cena", "Contra quem conheceu seu antecessor: Vantagem na sua próxima rolagem e Desvantagem na dele contra você."],
     ["Honrando o Manto", "edição", "Em Resgate, ao recitar o nome herdado, recebe 1 Ponto de Roteiro.", { grantPR: 1 }],
     ["Passos Ancestrais", "edição", "Recebe uma Habilidade de outro Arquétipo, usável uma vez por Edição.", { borrow: true }],
     ["Peso do Símbolo", "cena", "4 de Determinação: um alvo fica Assustado até o fim do próximo Turno dele.", { cost: 4 }]]),

  AR("nobre", "O Nobre", "Herdeiro legítimo de uma nação, com o fardo de liderar.",
    ["Pesada é a Coroa", "No começo da Edição role 1d20; 5 ou menos, o reino precisa de você e você perde tempo nos bastidores."],
    [["Sangue Azul", "passiva", "Recebe Afiliação ligada ao reino; uma vez por Edição obtém legalmente um item mundano ou veículo civil.", { grantTrait: "afiliacao" }],
     ["Você Sabe Com Quem Está Falando?", "edição", "Ao recitar sua linhagem, recebe 1 Ponto de Roteiro.", { grantPR: 1 }],
     ["Herança Real", "passiva", "Artefato de família (arma, anel ou armadura) que concede Grau 1 em Manipulação Elemental, Voo, Manipulação de Sombras ou Teletransporte; o Grau sobe com o Tier até 3.", { grantChoice: ["aerocinese", "criocinese", "eletrocinese", "hidrocinese", "pirocinese", "voo", "manipulacao-de-sombras", "teletransporte"], gradeByTier: { D: 1, C: 2, B: 3, A: 3, S: 3 } }],
     ["Aura Soberana", "edição", "Imunidade diplomática; em Resgate, uma Ação e 3 de Determinação: reduz 1 segmento do Relógio do Juízo Final.", { cost: 3, actions: 1 }]],
    { editionRoll: { die: "1d20", threshold: 5 } }),

  AR("novato", "O Novato", "Acabou de chegar nessa de ser Herói.",
    ["Inexperiência", "Na primeira Rodada de Combate ou Resgate, o custo de Determinação das suas habilidades aumenta em 2."],
    [["Sorte de Principiante", "edição", "Ao obter Corte Editorial, refaz o Teste."],
     ["É Meu Primeiro Dia!", "cena", "Ao falhar, 2 de Determinação: Vantagem no próximo Teste.", { cost: 2 }],
     ["Elemento Surpresa!", "passiva", "Na primeira Rodada de Combate: Vantagem no Ataque e +Tier na Iniciativa."],
     ["Só Eu Achei Isso Estranho?", "edição", "Ao apontar o absurdo de uma situação heroica típica, recebe 1 Ponto de Roteiro.", { grantPR: 1 }]],
    { costMod: { firstRound: true, amount: 2 } }),

  AR("performista", "O Performista", "Ama os holofotes e salva o dia com estilo.",
    ["Natureza Performática", "Em Cenas sem civis, repórteres ou Vilões como plateia, o custo de Determinação de tudo aumenta em 2."],
    [["Entrada Triunfal", "edição", "Ao entrar em Cena de forma espetacular, você e companheiros recebem +Tier+1 na Iniciativa."],
     ["Distração Engraçadinha", "cena", "2 de Determinação e uma Ação: Teste Oposto de Mente do alvo contra seu Espírito ou fica Atordoado ou Confuso por uma Rodada.", { cost: 2, actions: 1, test: { attr: "espirito", vs: "mente", status: ["atordoado"] } }],
     ["Conquistando o Público", "cena", "Em Resgate, 3 de Determinação e uma Ação: rola seu Dado de Dano e reduz a Tensão da Cena nesse valor.", { cost: 3, actions: 1, roll: "1d@dd" }],
     ["Gran Finale", "edição", "Após uma ação absurdamente teatral, recebe 1 Ponto de Roteiro.", { grantPR: 1 }]],
    { costMod: { noAudience: true, amount: 2 } }),

  AR("revolucionario", "O Revolucionário", "Ferramenta da mudança contra a opressão e o abuso de poder.",
    ["Manifesto", "Crie um manifesto; descumpri-lo zera sua Determinação até o fim da Cena."],
    [["Contra a Máquina", "edição", "Agindo efetivamente contra o sistema, recebe 1 Ponto de Roteiro.", { grantPR: 1 }],
     ["Discurso Bombástico", "cena", "3 de Determinação: todos os aliados têm Vantagem na próxima rolagem.", { cost: 3 }],
     ["Pela Causa", "sempre", "Marque uma Condição: Vantagem nos Testes de um Atributo até o fim da Cena.", { selfCondition: 1 }],
     ["Conversão Convincente", "sempre", "Em Resgate, Teste de Espírito contra a Tensão: recupera Determinação igual ao Dado de Dano.", { heal: "1d@dd" }]]),

  AR("soldado-da-causa", "Soldado da Causa", "Soldado treinado de uma organização (Tropa, Nova Gênese, Apokolips...).",
    ["O Dever Chama", "Uma vez por Edição, inesperadamente, o Editor pode removê-lo da Cena por 1 Rodada."],
    [["Auxílio da Tropa", "passiva", "Recebe o Traço Afiliação.", { grantTrait: "afiliacao" }],
     ["O Juramento", "edição", "Ao citar o juramento da organização, recebe 1 Ponto de Roteiro.", { grantPR: 1 }],
     ["Formação!", "edição", "Um aliado visível recebe +Tier na Iniciativa; em Resgate, Vantagem para organizar civis e multidões."],
     ["Vida na Linha de Frente", "passiva", "Ao Recuperar-se, maximiza um dos Dados de Dano em vez de rolar."]]),

  AR("viajante", "O Viajante", "Vem de outro planeta, época ou universo — sempre um forasteiro.",
    ["Desconexão", "−2 em Testes sociais com quem não conhece sua realidade de origem."],
    [["Olhar do Forasteiro", "passiva", "Vantagem em Testes de Mente para procurar e perceber; recebe o Conhecimento Investigação.", { grantKnowledge: "investigacao" }],
     ["Lá Na Minha Terra…", "edição", "Ao contar uma anedota ou 'bom senso' do seu povo, recebe 1 Ponto de Roteiro.", { grantPR: 1 }],
     ["Força dos Ancestrais", "edição", "Ao marcar a última Caixa de Condição, limpa essa Condição imediatamente."],
     ["Técnica Ancestral", "sempre", "3 de Determinação: +Tier+1 num Atributo até o fim da Cena.", { cost: 3 }]])
];

export const ABILITIES_BY_TIER = { D: 2, C: 2, B: 3, A: 3, S: 4 };
