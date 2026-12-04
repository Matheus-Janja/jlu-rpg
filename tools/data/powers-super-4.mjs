import { power, A } from "./helpers.mjs";

const DMG_ATTR = [{ key: "dmgAttr", label: "Atributo de Dano", options: ["potencia", "espirito"] }];

export default [
  power("matriz-nuclear", "A Matriz Nuclear", "super", 15, {
    desc: "Reator vivo de fusão nascido da união de duas psiques: decompõe e reorganiza partículas e projeta energia nuclear.\n\nRestrição Orgânica (Limitação Inerente): tentar transmutar ou alterar diretamente um alvo orgânico falha e deixa você Enfraquecido.\n\nBenefícios da Matriz (no Grau 1, quando transformado): Fusão de Duas Mentes — recebe o Traço Forma Alternativa (transformar-se custa 1 Ação) e Vantagem para resistir a controle mental, ilusões e invasões psíquicas; Fisiologia Nuclear — Autossustento Grau 2 e imunidade a calor e frio extremos e radiação mundana.",
    choices: DMG_ATTR,
    grants: [{ power: "autossustento", grade: 2 }, { trait: "forma-alternativa" }],
    grades: {
      1: [
        A("Pirocinese Nuclear", 1, 1, "Ataque à Distância (Próximo) com Espírito ou Potência no Dano; Dano Energético. Página Dupla: Queimado.", { attack: { range: "proximo", type: "energetico", attr: "@dmgAttr", onCritStatus: ["queimado"] } }),
        A("Visão de Quarks", 1, 1, "Pelo resto da Cena, enxerga através de paredes, no espectro térmico e em escala celular; Vantagem em Testes de Mente para investigar objetos inanimados.")
      ],
      2: [
        A("Transmutação Atômica", 1, 2, "Transforma um objeto não vivo (até o tamanho de uma moto) em alcance Próximo em outro elemento ou composto de estado físico semelhante."),
        A("Propulsão Nuclear", 1, 1, "Voa até o fim da Cena, ignorando obstáculos no solo; Vantagem em Agilidade para manobras aéreas e Ações Heroicas em alturas.", { grant: { power: "voo", grade: 1 }, dur: "scene" })
      ],
      3: [
        A("Faseamento Subatômico", 1, 4, "Por Grau Rodadas: metade do Dano físico mundano e atravessa barreiras, sem interagir fisicamente.", { halfDamage: ["fisico"] }),
        A("Reconstrução da Matriz", 1, 4, "Remove uma Condição marcada (até Ferido).", { clearCondition: 1 })
      ],
      4: [
        A("Absorção Quântica", "reacao", 6, "Uma vez por Rodada, anula um ataque de Dano Elemental ou Energético e recupera Determinação igual ao seu Dado de Dano.", { negate: true, heal: "1d@dd" }),
        A("Poder Nuclear", "passiva", null, "+3 em Potência e Resistência e RD 3 contra Dano Físico.", { mods: { "attr.potencia": "3", "attr.resistencia": "3", "rd.fisico": "3" } })
      ],
      5: [A("A Equação Gênesis", 3, 8, "Uma vez por Edição, reescreve o ambiente do Local pelo resto da Cena (neutraliza arma de destruição em massa, dissolve blindados, cria um bunker) e obtém um Sucesso Automático em Relógio do Juízo Final de destruição ambiental.")]
    }
  }),

  power("o-verde", "O Verde", "super", 5, {
    desc: "Voz do Verde, a força vital que conecta toda a vida vegetal: plantas viram armas, armadura e servos.",
    grades: {
      1: [
        A("Conexão Natural", "passiva", null, "Uma vez por Cena, em contato com a natureza, o custo de ativação de O Verde cai em 1 (mín. 1). Em ambientes sem natureza (centro de uma metrópole), o custo aumenta em 1 por Grau em O Verde."),
        A("Toque Verdejante", 1, 1, "Ataque corpo a corpo com alcance Próximo usando Espírito; ou, em vez de Dano, o alvo faz Teste Oposto de Agilidade contra seu Espírito ou fica Imobilizado por 1 Rodada (use \"Toque Verdejante: Prender\").", { attack: { melee: true, reach: "proximo", type: "fisico", attr: "espirito", atkAttr: "espirito" } }),
        A("Toque Verdejante: Prender", 1, 1, "Em vez de Dano, plantas prendem o alvo Próximo: Teste Oposto de Agilidade contra seu Espírito ou fica Imobilizado por 1 Rodada.", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } }),
        A("Sussurros do Verde", 1, 1, "Faz uma pergunta simples às plantas próximas; a resposta vem de forma sensorial ou simbólica.")
      ],
      2: [A("Crescimento Tático", 1, 2, "Escolha: Muralha de Espinhos (cobertura +2 Defesa; quem a ataca corpo a corpo sofre 2 de Dano), Projéteis de Espinhos (Ataque à Distância contra todos os alvos Próximos) ou Campo de Raízes (Vantagem em Ações Heroicas com raízes).", { attack: { range: "proximo", type: "fisico", attr: "espirito", targets: "all", note: "Opção Projéteis de Espinhos." } })],
      3: [
        A("Domínio Verdejante", 3, 4, "Pelo resto da Cena, o Local vira vegetação hostil. Escolha: Vinhas Constritoras (Imobilizado — Agilidade contra seu Espírito), Espinhos Perfurantes (quem se move no solo testa Resistência contra seu Espírito ou sofre Dano = Grau) ou Pólen Alucinógeno (Confuso — Resistência contra seu Espírito; acalma multidões com Vantagem).", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"], area: true } }),
        A("Invocar Cria do Verde", 1, 4, "Elemental de plantas Tier D luta ao seu lado pela Cena (comandado com suas Ações).")
      ],
      4: [A("Fisiologia Botânica", "passiva", null, "RD igual ao Grau e benefícios de Regeneração G2 (cura venenos e doenças mundanas). Limitação: sofre Dano dobrado de fogo.", { mods: { rd: "@g" }, grant: { power: "regeneracao", grade: 2 }, vulnerable: ["fogo"] })],
      5: [
        A("Caminhos do Verde", 3, 8, "Funde-se à rede vegetal e emerge em qualquer Local com vegetação abundante do planeta, levando uma pessoa por ponto de Espírito."),
        A("Erguer o Colosso", 3, 8, "Uma vez por Edição, a flora do Local forma um elemental colossal Tier B que luta ao seu lado pela Cena.")
      ]
    }
  }),

  power("manipulacao-de-sombras", "Manipulação de Sombras", "super", 4, {
    desc: "Comanda a escuridão, moldando sombras em armas e esconderijos.",
    grades: {
      1: [
        A("Manto Sombrio", "ação de movimento", 1, "Na penumbra fica Invisível (termina ao atacar, entrar em luz intensa ou sofrer Dano); Vantagem para se esgueirar.", { selfStatus: ["invisivel"] }),
        A("Mãos Sombrias", 1, 1, "Ataque à Distância (Próximo) com Espírito, Dano Físico ou Mágico. Em Resgate, pode usar Espírito no lugar de Potência em Ações Heroicas.", { attack: { range: "proximo", type: "magico", attr: "espirito", atkAttr: "espirito" } })
      ],
      2: [
        A("Amarras Sombrias", 1, 2, "Teste Oposto de Espírito contra Agilidade ou Espírito (o maior) do alvo; se vencer, Imobilizado por 1 Rodada.", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } }),
        A("Véu de Proteção", "reacao", 2, "Você ou aliado Próximo atacado recebe +Grau na Defesa contra o golpe; se errar, o protegido ganha uma Ação de Movimento livre.", { dodgeBonus: "@g" })
      ],
      3: [
        A("Passo Umbral", 1, 3, "Teleporta-se entre sombras no Local; marca uma Condição ao final.", { selfCondition: 1 }),
        A("Cúpula de Penumbra", 2, 4, "Domo de escuridão: de fora não se vê o interior e ataques à distância que o cruzem têm Desvantagem; cria uma Zona Segura para civis.")
      ],
      4: [A("Sombras Vivas", 2, 6, "Até o fim do seu próximo turno, inimigos Próximos ficam Lentos; ataques de aliados contra eles têm Vantagem e os deles têm Desvantagem.")],
      5: [A("O Abismo", 2, 8, "Uma vez por Edição, Teste Oposto de Espírito: o alvo é banido para a Dimensão das Sombras (pode tentar voltar com Teste Oposto de Espírito; senão retorna ao fim da Rodada) e volta marcando uma Condição e Assustado.", { test: { attr: "espirito", vs: "espirito", status: ["assustado"] } })]
    }
  }),

  power("magnetismo", "Magnetismo", "super", 5, {
    desc: "Gera e controla campos magnéticos: domínio sobre metais e, em níveis altos, sobre o espectro eletromagnético.",
    grades: {
      1: [
        A("Telecinese Metálica", 1, 1, "Ataque à Distância (Próximo) com Espírito em vez de Potência, Dano Físico. Vantagem para erguer carros, vigas e portas de cofre em resgates.", { attack: { range: "proximo", type: "fisico", attr: "espirito" } }),
        A("Escudo de Sucata", "reacao", 1, "RD 5 contra um ataque físico, balístico ou de energia (RD 10 se for puramente metálico).", { rdVs: "5" })
      ],
      2: [
        A("Desarmamento em Massa", 1, 2, "Teste Oposto de Espírito contra a Potência de todos os inimigos armados em área Próxima: quem falhar perde a arma (inutilizada).", { test: { attr: "espirito", vs: "potencia", area: true } }),
        A("Prisão Metálica", 1, 2, "Teste Oposto de Espírito contra Agilidade ou Potência do alvo; se vencer, Imobilizado por 1 Rodada e sofre seu Dado de Dano (Físico).", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"], damage: "1d@dd" } })
      ],
      3: [
        A("Levitação Eletromagnética", 1, 4, "Voo Grau 3 por toda a Cena; pode levitar um veículo inteiro junto.", { grant: { power: "voo", grade: 3 }, dur: "scene" }),
        A("Manipulação Férrea", 2, 4, "Ataque (Próximo) que ignora RD física e mágica, Dano Energético; o alvo testa Resistência contra seu Espírito ou fica Enfraquecido e Lento. Pode estancar sangramento e recuperar uma Condição de alvo Ferido.", { attack: { range: "proximo", type: "energetico", attr: "espirito", ignoreRD: "all", save: { attr: "espirito", vs: "resistencia", status: ["enfraquecido", "lento"] } } })
      ],
      4: [A("Domo Magnético", 2, 6, "Domo ao seu redor, de um aliado ou de uma área: RD 10 contra ataques físicos e energéticos que o cruzem (mantido pagando o custo a cada Rodada).", { mods: { "rd.fisico": "10", "rd.energetico": "10" }, dur: "round" })],
      5: [A("Tempestade Magnética", 3, 8, "Ciborgues, robôs, androides e vilões em armaduras tecnológicas em alcance Distante sofrem seu Dado de Dano Físico e Energético (rolados separadamente) e ficam Atordoados.", { damageAll: "1d@dd" })]
    }
  }),

  power("manipulacao-climatica", "Manipulação Climática", "super", 6, {
    desc: "O olho da tempestade: ventos violentos, pressão atmosférica, relâmpagos e padrões climáticos globais.",
    grades: {
      1: [
        A("Rajada de Zéfiro", 1, 1, "Ataque à Distância (Próximo); em vez de Dano, pode arremessar o alvo 1 distância (se colidir com algo sólido, sofre seu Dado de Dano Físico).", { attack: { range: "proximo", type: "fisico", attr: "espirito" } }),
        A("Vento Defletor", "reacao", 1, "+Grau na Defesa contra um Ataque à Distância; ou afasta fumaça e vapores tóxicos de você e aliados.", { dodgeBonus: "@g" })
      ],
      2: [
        A("Raio de Zeus", 1, 2, "Ataque à Distância (Próximo) de Dano Energético; contra alvo com metal, Vantagem no Ataque e no Dano.", { attack: { range: "proximo", type: "energetico", attr: "espirito" } }),
        A("Cortina de Névoa", 1, 2, "Neblina em Zona Próxima: inimigos nela ficam Cegos para além de Adjacente; você e aliados têm Vantagem em Subterfúgio nela.")
      ],
      3: [
        A("Domar o Relâmpago", "passiva", null, "Recebe Voo com Grau igual ao seu Grau em Manipulação Climática –1.", { grant: { power: "voo", grade: "@g-1" } }),
        A("Controle de Vórtice", 2, 4, "Teste Oposto de Potência contra seu Espírito; se falhar, o alvo é erguido e fica Imobilizado. Em Resgate, ergue destroços ou civis e reduz a Tensão da Cena em um nível.", { test: { attr: "espirito", vs: "potencia", status: ["imobilizado"] } })
      ],
      4: [
        A("Fechou o Tempo", 3, 6, "Tempestade no Local pelo resto da Cena: apaga incêndios e gases; ao fim de cada turno seu, Ação Livre para atacar qualquer alvo no Local com Dano Energético igual ao seu Espírito, ignorando Esquiva e Bloqueio.", { attack: { range: "local", type: "energetico", attr: null, fixedDamage: "@attr.espirito", ignoreDodge: true } }),
        A("Controle de Desastres", 3, 6, "Uma vez por Edição, reduz o Impacto e o Número-Alvo de uma Catástrofe climática em valor igual ao Grau.")
      ],
      5: [A("Apocalipse Atmosférico", 3, 8, "Uma vez por Edição, manipula o clima de uma metrópole ou litoral. Em combate, atinge todos os inimigos até Distante com o dobro do Dado de Dano e os deixa Atordoados e Cegos.", { attack: { range: "distante", type: "energetico", attr: "espirito", diceMult: 2, targets: "all", status: ["atordoado", "cego"] } })]
    }
  }),

  power("manipulacao-cronal", "Manipulação Cronal", "super", 12, {
    desc: "Controle da quarta dimensão: desacelera, acelera ou pausa o universo ao seu redor.",
    grades: {
      1: [
        A("Percepção Acelerada", "passiva", null, "Some o Grau na Iniciativa e na Defesa.", { mods: { initiative: "@g", defense: "@g" } }),
        A("Impulso Temporal", 2, 2, "Alvo tocado (ou você) ganha uma Ação de Movimento extra imediata e Vantagem no próximo Teste de Agilidade.")
      ],
      2: [
        A("Campo de Inércia", 1, 2, "Teste Oposto de Espírito contra Espírito ou Agilidade do alvo (à sua escolha); se falhar, Imobilizado até o início do próximo turno dele.", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } }),
        A("Revisão de Evento", "reacao", 2, "Uma vez por Cena, quando você ou alguém Próximo falha em um Teste: refaz com bônus igual ao Grau, ou recebe metade do Dano de um Ataque.")
      ],
      3: [
        A("Salto no Fluxo", 1, 4, "Sai do tempo e reaparece na Rodada seguinte em qualquer lugar até Afastado (invisível e invulnerável enquanto fora); marca uma Condição ao voltar.", { selfCondition: 1 }),
        A("Ficou No Passado", 2, 4, "Remove uma Condição de um alvo Adjacente."),
        A("Restauração", 2, 6, "Restaura um objeto a um estado anterior (prédio, relíquia, dados apagados).")
      ],
      4: [
        A("Dreno de Momento", 2, 6, "Alvo faz Teste Oposto de Agilidade contra seu Espírito; se falhar, perde uma Ação no próximo turno. Página Dupla: você ganha uma Ação extra.", { test: { attr: "espirito", vs: "agilidade", status: ["atordoado"] } }),
        A("Zona de Dilatação", 1, 4, "Alvos Adjacentes fazem Teste Oposto de Agilidade contra seu Espírito ou ficam Lentos até o início do próximo turno deles.", { test: { attr: "espirito", vs: "agilidade", status: ["lento"], area: true } }),
        A("Degradação", 2, 6, "Envelhece objetos (portas apodrecem, armas falham). Ofensivo: ataque corpo a corpo de Dano Energético que ignora RD.", { attack: { melee: true, type: "energetico", attr: "espirito", ignoreRD: "all" } })
      ],
      5: [
        A("Parada no Tempo", 3, 8, "Uma vez por Edição, se não sofrer Dano durante a ativação, ao fim da Rodada o tempo para: você tem um turno extra com 4 Ações, ataques com Vantagem cujo Dano é aplicado todo de uma vez quando o tempo volta."),
        A("Eu de Outro Tempo", 2, 8, "Duplicata sua age na sua Iniciativa com 1 Ação, metade da sua Determinação atual e seus poderes até Grau 3; some no fim da Cena ou com 0 de Determinação. Se for derrotada, você marca duas Condições.")
      ]
    }
  }),

  power("metamorfose-corporal", "Metamorfose Corporal", "super", 4, {
    desc: "Altera completamente a própria forma, criando, expandindo e modificando o corpo.",
    grades: {
      1: [
        A("Enrijecimento Celular", "passiva", null, "RD contra Dano Físico igual ao Grau +1.", { mods: { "rd.fisico": "@g+1" } }),
        A("Elasticidade", 1, 1, "Até o fim da Cena, ataques corpo a corpo alcançam Próximo.")
      ],
      2: [
        A("Arsenal Orgânico", "livre", 2, "Até o fim da Cena, ataques desarmados têm o Dado de Dano um passo acima e contam como Armas.", { mods: { "step.unarmed": "1" }, dur: "scene" }),
        A("Camuflagem Camaleônica", 1, 2, "Imita o ambiente ou o rosto e a voz de outro humanoide do mesmo tamanho; Vantagem em Furtividade e Testes sociais com a forma.")
      ],
      3: [
        A("Expansão de Massa", 1, 4, "Até o fim da Cena, benefícios de Forma Gigante G1 ou Forma Minúscula G1.", { options: [{ label: "Forma Gigante G1", grant: { power: "forma-gigante", grade: 1 } }, { label: "Forma Minúscula G1", grant: { power: "forma-minuscula", grade: 1 } }], dur: "scene" }),
        A("Anatomia Viscosa", "reacao", 4, "Uma vez por Cena, ignora efeitos e Dano físico de um Ataque; passa por frestas impossíveis.", { negate: true })
      ],
      4: [
        A("Evolução Espontânea", "reacao", 6, "Diante de Status ou Condição de origem ambiental, desenvolve pela Cena: asas (Voo G3), guelras (nado com Vantagem em Agilidade) ou pele imune a vácuo, radiação e temperaturas extremas."),
        A("Dispersão Gasosa", 3, 6, "Forma de névoa: Voo G1, atravessa frestas, imune a Dano Físico (ataques Elementais têm Vantagem contra você), não ataca; pode envolver alvo Adjacente (Teste Oposto de Espírito contra Resistência: Envolto). Custa 1 de Determinação por Rodada.", { test: { attr: "espirito", vs: "resistencia", status: ["envolto"] } })
      ],
      5: [A("Criação Perfeita", 2, 8, "Uma vez por Cena, transforma parte do corpo em um material raro (Kryptonita, Metal Enésimo…) até o fim do seu próximo turno, recebendo suas propriedades (definir com o Editor).")]
    }
  }),

  power("superforca", "Superforça", "super", 3, {
    desc: "Feitos hercúleos: erguer veículos, remover escombros enormes e derrubar paredes com socos.",
    grades: {
      1: [
        A("Força Bruta", "passiva", null, "+2 em Potência por Grau em Superforça.", { mods: { "attr.potencia": "2*@g" } }),
        A("Golpe Poderoso", 1, 1, "Ativado junto a um ataque corpo a corpo: se acertar, +1 Dado de Dano.", { nextAttack: { dice: 1, melee: true } })
      ],
      2: [A("Força Salvadora", 1, 2, "Em Cenas de Resgate, Vantagem em Ações Heroicas usando a Superforça.")],
      3: [
        A("Arremesso Poderoso", 1, 4, "Ataque à Distância com objetos grandes contra alvo Próximo ou Afastado, com bônus no Ataque igual ao Grau e +1 Dado de Dano.", { attack: { range: "afastado", type: "fisico", attr: "potencia", atk: "@g", dice: 1 } }),
        A("Empurrão Poderoso", 1, 2, "Ao acertar um ataque corpo a corpo, antes do Dano: o alvo faz Teste Oposto de Resistência contra sua Potência ou é arremessado 1 distância (se bater em um objeto, seu Dano tem Vantagem).", { test: { attr: "potencia", vs: "resistencia" } })
      ],
      4: [A("Aplauso Hercúleo", 1, 6, "Todos em alcance Próximo fazem Teste Desafiador de Resistência (do seu Tier) ou ficam Atordoados até o início do próximo turno.", { test: { tension: "desafiador", vs: "resistencia", status: ["atordoado"], area: true } })],
      5: [A("Super-Soco", 1, 8, "Ataque corpo a corpo com bônus de Ataque e Dano iguais ao dobro do Grau; ignora RD e, se o alvo falhar em Teste Oposto de Potência, é arremessado até Distante.", { attack: { melee: true, type: "fisico", attr: "potencia", atk: "2*@g", dmg: "2*@g", ignoreRD: "all", save: { attr: "potencia", vs: "potencia", note: "Arremessado até Distante." } } })]
    }
  }),

  power("resistencia-aprimorada", "Resistência Aprimorada", "super", 3, {
    desc: "Corpo mais resistente que o normal: pele enrijecida, placas metálicas, escamas, armadura cibernética ou constituição sobre-humana.",
    grades: {
      1: [
        A("Corpo Robusto", "passiva", null, "Por Grau: +2 em Resistência e +1 em RD e Defesa.", { mods: { "attr.resistencia": "2*@g", rd: "@g", defense: "@g" } }),
        A("Aguentar o Tranco", 2, 1, "Até o início do seu próximo turno, soma o Grau à RD contra o próximo ataque.", { mods: { rd: "@g" }, dur: "round" })
      ],
      2: [A("Vigor Sobre-Humano", "passiva", null, "Imune a venenos e doenças não mágicos; prende a respiração por horas; resiste a frio e calor extremos.", { immune: ["envenenado"] })],
      3: [A("Inabalável", "reacao", 4, "Anula um efeito que o moveria contra a vontade, o derrubaria ou o deixaria Atordoado.")],
      4: [A("Ignorar a Dor", "passiva", null, "Não sofre as penalidades da Condição Ferido.", { ignoreWounded: true })],
      5: [A("Titã Indomável", "reacao", null, "Uma vez por Edição, ao marcar K.O., recebe um turno imediato imune a Dano e com 1 de Determinação; depois marca K.O.")]
    }
  }),

  power("precognicao", "Precognição", "super", 5, {
    desc: "Vislumbres momentâneos do futuro.",
    grades: {
      1: [A("Dado do Destino", "passiva", null, "No começo da Edição, role 1d20 e guarde: até o fim da Edição, pode substituir qualquer rolagem do jogo por ele (gasta ao usar).", { destinyDice: 1 })],
      2: [
        A("Encruzilhada do Destino", "passiva", null, "Passa a ter 2 Dados do Destino.", { enhance: "dado-do-destino", destinyDice: 2 }),
        A("Visão Guiada", "livre", 2, "Uma vez por Cena, a qualquer momento, um aliado recebe Vantagem na próxima jogada.")
      ],
      3: [
        A("Tríplice Destino", "passiva", null, "Passa a ter 3 Dados do Destino.", { enhance: "dado-do-destino", destinyDice: 3 }),
        A("Visão da Catástrofe", "reacao", 4, "Ao falhar em uma Ação Heroica de resgate direto de pessoas, refaz o Teste e fica com o segundo resultado.")
      ],
      4: [A("Vislumbre da Morte", "reacao", 6, "Uma vez por Edição, ao ir marcar K.O., anula o golpe.", { negate: true })],
      5: [A("Futuro Possível", "reacao", 8, "Uma vez por Edição, todos os acontecimentos desta Rodada são anulados e todos voltam ao estado do início da Rodada; você marca uma Condição.", { selfCondition: 1 })]
    }
  }),

  power("velocidade-sobre-humana", "Velocidade Sobre-Humana", "super", 3, {
    desc: "Rapidez sobre-humana: quebra a barreira do som e desvia de balas. Incompatível com Força de Aceleração. Cada Grau concede o Escalonamento de Supervelocidade correspondente.",
    incompatible: ["forca-de-aceleracao"],
    grades: {
      1: [
        A("Reflexos Aprimorados", "passiva", null, "+5 na Iniciativa e Vantagem em Testes de Agilidade para desviar de obstáculos ou fazer acrobacias.", { mods: { initiative: "5" } }),
        A("Disparada", "passiva", null, "Pode realizar uma Ação de Movimento como Reação (Escalonamento G1).")
      ],
      2: [
        A("Apanhar Projéteis", "reacao", 2, "Contra Ataque à Distância com projétil físico: Teste Oposto de Agilidade contra a jogada de ataque; se vencer, anula o Dano e segura o projétil (pode devolvê-lo). Escalonamento G2: Ação de Movimento gratuita por turno.", { counter: { attr: "agilidade", note: "Projétil apanhado: o Dano é anulado e você pode devolvê-lo." } }),
        A("Arranque Veloz", 1, 2, "Teste Oposto de Agilidade contra Agilidade ou Potência do alvo: arranca um item das mãos dele (Desvantagem contra Artefatos) ou resgata um refém Próximo.", { test: { attr: "agilidade", vs: "agilidade" } })
      ],
      3: [
        A("Corro Mais Rápido que a Gravidade!", "passiva", null, "Usando a Disparada, corre por paredes e sobre líquidos, terminando em terreno sólido.", { enhance: "disparada" }),
        A("Impacto de Momentum", 1, 4, "Corre até inimigo Próximo e faz ataque corpo a corpo com o Dado de Dano um passo acima. Escalonamento G3: cada movimento atravessa 2 Zonas.", { attack: { melee: true, type: "fisico", attr: "potencia", step: 1 } })
      ],
      4: [
        A("Ciclone de Velocidade", 2, 6, "Alvos Próximos do vórtice fazem Teste Oposto de Agilidade contra sua Potência; quem falhar fica Caído, é puxado ao centro e sofre seu Dado de Dano. Extingue incêndios e gases. Escalonamento G4.", { test: { attr: "potencia", vs: "agilidade", status: ["caido"], damage: "1d@dd", area: true } }),
        A("Resgate Relâmpago", "reacao", 6, "Diante de um perigo letal de área, tira você e 2 pessoas por Grau para uma área segura Afastada, anulando o Dano.")
      ],
      5: [A("Velocidade Máxima", 3, 8, "Investida em linha reta por todo o Local destruindo barreiras mundanas: um Teste de Ataque contra todos os inimigos no Local com o Dado de Dano um passo acima. Em Resgate, Testes de Agilidade têm sucesso automático. Escalonamento G5.", { attack: { melee: true, type: "fisico", attr: "potencia", step: 1, targets: "all" } })]
    }
  })
];
