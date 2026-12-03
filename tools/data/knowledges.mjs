// Conhecimentos: 4 PAX cada; concedem todas as habilidades listadas. Sem o Conhecimento, o herói não pode fazer Testes daquela área.
const K = (key, name, desc, abilities, opts = {}) => ({
  name, type: "knowledge",
  system: { key, cost: 4, description: `<p>${desc}</p>`, abilities: abilities.map(([n, freq, text, auto]) => ({ name: n, frequency: freq, description: text, auto: auto ?? null })), ...opts, source: "Livro Básico" }
});

export default [
  K("academico", "Acadêmico", "Especialista em uma área acadêmica escolhida com o Editor (história, jornalismo, linguística...).", [
    ["Conhecimento Acadêmico", "sempre", "Vantagem ao pesquisar na sua área."],
    ["Contato na Área", "edição", "Uma vez por Edição, pede um favor a um especialista famoso da área."],
    ["Respeito dos Pares", "sempre", "Tensão −5 ao lidar com pares da sua área."]
  ], { specialty: true }),
  K("acrobacia", "Acrobacia", "Salta prédios, escala paredes e executa manobras ágeis.", [
    ["Escalada", "sempre", "Vantagem para escalar, saltar entre prédios ou mover-se acrobaticamente."],
    ["Salto Acrobático", "edição", "Uma vez por Edição, sucesso automático em uma façanha de salto ou movimento aéreo."],
    ["Corrida Livre", "sempre", "Tensão −5 para atravessar áreas com obstáculos rapidamente."]
  ]),
  K("artes", "Artes", "Canto, dança, pintura, escrita... sua arte muda emoções.", [
    ["Performance Inspiradora", "edição", "Uma vez por Edição, distribui entre aliados uma quantidade de Dados de Dano igual ao seu Tier, para somarem a rolagens (somem ao usar).", { pool: "@t", die: "@dd" }],
    ["Arte Incomparável", "sempre", "Vantagem em rolagens de habilidade artística."],
    ["Performance Curativa", "edição", "Uma vez por Edição, remove uma Condição ou cura Determinação de um aliado igual ao seu Dado de Dano.", { heal: "1d@dd" }]
  ]),
  K("ciencias-biologicas", "Ciências Biológicas", "Biologia, genética, botânica ou toxicologia.", [
    ["Análise Forense", "sempre", "Vantagem em Mente para analisar amostras orgânicas, toxinas, causa da morte ou biologia não humana."],
    ["Síntese Rápida", "cena", "Uma vez por Cena, com laboratório ou amostras, 3 de Determinação: cria um composto de uso único (sedativo, antídoto, estimulante, ácido) que impõe ou remove um Status. Não em combate.", { cost: 3 }],
    ["Gene Metahumano", "cena", "Uma vez por Cena, após observar um metahumano por uma Rodada, Teste de Mente contra 15 + 2×Tier dele: uma pergunta sobre seus Poderes (Limitação, funcionamento ou fraqueza)."]
  ]),
  K("mundo-corporativo", "Mundo Corporativo", "Negociação, influência e guerra financeira.", [
    ["Recursos Ilimitados", "edição", "Uma vez por Edição, adquire qualquer item, veículo ou serviço legal (com tempo; não em combate)."],
    ["Guerra Burocrática", "sempre", "4 de Determinação e uma Cena: o alvo sofre uma complicação narrativa significativa na próxima Edição.", { cost: 4 }],
    ["Advogados de Plantão", "edição", "Uma vez por Edição, diante de consequência legal ou de imagem, recebe 1 Ponto de Roteiro Individual para resolver nos bastidores.", { grantPR: 1 }]
  ]),
  K("diplomacia", "Diplomacia", "Poder, política e negociação.", [
    ["Etiqueta Universal", "sempre", "Tensão −5 em testes sociais com líderes, embaixadores e autoridades."],
    ["Negociador", "edição", "Uma vez por Edição, refaz um Teste de Espírito ou Mente falho numa negociação tensa."],
    ["Imunidade Diplomática", "sempre", "Em situações formais, atacá-lo é grave incidente político."]
  ]),
  K("engenharia", "Engenharia", "Construções, maquinário e mecanismos.", [
    ["Engenheiro de Campo", "cena", "Uma vez por Cena, repara um objeto defeituoso (dispositivo, veículo, arma)."],
    ["Planta do Lugar", "sempre", "Com tempo, 3 de Determinação: obtém a planta de uma construção.", { cost: 3 }],
    ["Equipamento Improvisado", "sempre", "2 de Determinação: cria 1 Apetrecho de 1 uso.", { cost: 2 }]
  ]),
  K("espionagem", "Espionagem", "Infiltração, disfarce e contrainteligência.", [
    ["Mestre do Disfarce", "sempre", "Vantagem para se passar por outra pessoa."],
    ["Documentos Falsos", "edição", "Uma vez por Edição, gera documentos falsos."],
    ["Memória Eidética", "sempre", "Teste Desafiador de Mente para lembrar um detalhe visual crucial."]
  ]),
  K("estrategia", "Estratégia", "Tática e planejamento.", [
    ["Plano B", "edição", "Uma vez por Edição, ao falhar, refaz o Teste e fica com o segundo resultado."],
    ["Manobra Número 52!", "cena", "Uma vez por Cena, usa Táticas duas vezes na Rodada."],
    ["Análise Tática", "edição", "Uma vez por Edição, descobre do alvo: uma Limitação, a Determinação, um Atributo ou sua primeira Ação do Turno."]
  ]),
  K("investigacao", "Investigação", "Encontra pistas e analisa detalhes.", [
    ["Lupa na Mão", "sempre", "Vantagem para buscar pistas e seguir rastros."],
    ["Você Não Aguenta a Verdade!", "cena", "Uma vez por Cena, interrogando com frase de efeito, causa seu Dado de Dano na Determinação do alvo.", { damage: "1d@dd" }],
    ["Tenho um Palpite", "edição", "Uma vez por Edição, uma pergunta ao Editor sobre o caso: recebe uma pista útil."]
  ]),
  K("lideranca", "Liderança", "Inspira e coordena a equipe. Ordens por Edição: Tier + 1.", [
    ["Em Formação!", "sempre", "Em Resgate, Vantagem para coordenar multidões."],
    ["Comigo!", "cena", "Uma vez por Cena, usa Inspirar duas vezes na Rodada."],
    ["Controlem a Situação!", "cena", "Uma vez por Cena, reduz o Relógio do Juízo Final em 1 segmento."]
  ], { orders: "@t+1" }),
  K("medicina", "Medicina", "Artes da cura e diagnóstico.", [
    ["Primeiros Socorros", "cena", "3 Ações: limpa uma Caixa de Condição de outro personagem (até Tier alvos por Cena).", { clearCondition: 1 }],
    ["Médico de Campo", "sempre", "Em Resgate, Vantagem em Ações Heroicas de curar e socorrer."],
    ["Eu Sou o Cirurgião", "edição", "Uma vez por Edição, com recursos, procedimento de uma Cena: o alvo recupera toda a Determinação, limpa todas as Condições e Status negativos."]
  ]),
  K("mundo-do-crime", "Mundo do Crime", "Gírias, territórios e contatos do submundo.", [
    ["Eu Conheço um Cara", "edição", "Uma vez por Edição, um contato do submundo dá uma informação sigilosa, item ilegal ou pequeno favor."],
    ["Linguagem das Ruas", "sempre", "Tensão −5 em testes sociais com criminosos, capangas e informantes."],
    ["Rota de Fuga", "edição", "Uma vez por Edição, em ambiente urbano, 2 de Determinação: encontra rota de fuga secreta para você e aliados.", { cost: 2 }]
  ]),
  K("ocultismo", "Ocultismo", "Rituais, artefatos e o sobrenatural; possui um amuleto mágico. Pré-requisito de Artes Ocultas.", [
    ["Mente Arcana", "sempre", "Vantagem em Mente para rastrear criaturas mágicas, elaborar rituais e decifrar códigos arcanos."],
    ["Faro Mágico", "edição", "Uma vez por Edição, detecta criaturas, artefatos e feitiços no Local."],
    ["Amuleto Mágico", "edição", "Escolha uma Habilidade de Grau 1 de Feitiçaria ou Pacto das Trevas: uma vez por Edição, usa-a sem custo."]
  ]),
  K("pilotagem", "Pilotagem", "Carros, motos, barcos, aviões e naves.", [
    ["Piloto de Fuga", "sempre", "Vantagem para conduzir veículos."],
    ["Manobra Arriscada", "cena", "Uma vez por Cena, sucesso automático em manobra arriscada."],
    ["Cavalo de Pau Heroico", "cena", "Uma vez por Cena, ao chegar com o veículo, o alvo faz Teste Oposto de Agilidade contra sua Precisão ou sofre seu Dado de Dano e fica Caído.", { test: { attr: "precisao", vs: "agilidade", status: ["caido"], damage: "1d@dd" } }]
  ]),
  K("psicologia", "Psicologia", "Mente, comportamento e motivações.", [
    ["Leitura Comportamental", "sempre", "1 de Determinação e Teste de Mente: o Editor revela uma motivação, medo ou desejo oculto.", { cost: 1 }],
    ["Gatilho Emocional", "cena", "Uma vez por Cena, uma Ação: Teste Oposto de Espírito do alvo contra sua Mente ou fica Abalado ou Assustado até o fim do próximo Turno dele.", { test: { attr: "mente", vs: "espirito", status: ["abalado"] } }],
    ["Sessão Terapêutica", "cena", "Fora de combate, uma Cena com um aliado: remove Ferido ou inferior, ou recupera 3×Tier de Determinação.", { heal: "3*@t" }]
  ]),
  K("subterfugio", "Subterfúgio", "Passar despercebido, abrir fechaduras e evitar confrontos.", [
    ["Passar Batido", "sempre", "Vantagem em Agilidade para se esgueirar."],
    ["Escapista", "edição", "Uma vez por Edição, escapa automaticamente de prisão ou algemas."],
    ["Golpe Desprevenido", "cena", "Uma vez por Cena, ao acertar alvo desatento, +1 Dado de Dano.", { nextAttack: { dice: 1 } }]
  ]),
  K("sobrevivencia", "Sobrevivência", "Água, comida e abrigo em lugares inóspitos.", [
    ["Faro de Caçador", "sempre", "Vantagem para seguir rastros."],
    ["Encontrar Abrigo", "edição", "Uma vez por Edição, em ambiente hostil, encontra abrigo para o grupo."],
    ["Camuflagem Natural", "edição", "Uma vez por Edição, com materiais do ambiente, fica indetectável por meios comuns até atacar ou se mover bruscamente."]
  ]),
  K("tecnologia", "Tecnologia", "Eletrônica, programação e dispositivos.", [
    ["Hacker", "sempre", "Com ferramentas, Vantagem para hackear sistemas e quebrar códigos."],
    ["Rato de Tecnologia", "sempre", "Uma Cena estudando um item tecnológico: compreende seu funcionamento."],
    ["Apetrecho Tecnológico", "edição", "No começo da Edição, escolhe um Apetrecho da lista, utilizável até o fim da Edição."]
  ])
];
