import { power, A } from "./helpers.mjs";

const DMG_ATTR = [{ key: "dmgAttr", label: "Atributo de Dano", options: ["potencia", "espirito"] }];

export default [
  power("forma-minuscula", "Forma Minúscula", "super", 4, {
    desc: "Encolhe até o tamanho de pequenos animais e, nos Graus altos, a níveis subatômicos. Traje e equipamentos encolhem junto.",
    grades: {
      1: [
        A("Contração Biométrica", "livre", 1, "Até o fim da Cena (ou desativar): tamanho de um rato; Vantagem em Furtividade e Acrobacia, ataques à distância contra você têm Desvantagem e +2 na Defesa.", { mods: { defense: "2" }, dur: "scene" }),
        A("Massa Condensada", "passiva", null, "Encolhido, seus ataques corpo a corpo mantêm o Dano normal e ignoram RD igual ao Grau +1.", { conditional: "Encolhido", ignoreRD: "@g+1" })
      ],
      2: [
        A("Escala de Inseto", "passiva", null, "Pode encolher ao tamanho de uma mosca ou formiga: quase indetectável a olho nu; viaja nas roupas de outros sem teste.", { enhance: "contracao-biometrica" }),
        A("Efeito Estilingue", 1, 2, "Salta encolhido e cresce no impacto: ataque corpo a corpo com o Dado de Dano um passo acima; Página Dupla deixa o alvo Caído.", { attack: { melee: true, unarmed: true, type: "fisico", attr: "potencia", step: 1, onCritStatus: ["caido"] } })
      ],
      3: [A("Escala Microscópica", 1, 4, "Tamanho de um ácaro: Invisível a olho nu, entra em frestas de máquinas, fechaduras, bombas e armaduras; Vantagem em Precisão para interagir com máquinas.", { selfStatus: ["invisivel"] })],
      4: [A("Invasão Celular", 3, 6, "Entra no corpo ou na fiação de um oponente Adjacente: ataque com Vantagem cujo Dano ignora toda a RD; se causar Dano, o alvo fica Atordoado por 1 Rodada. Você é expelido no início do seu próximo turno.", { attack: { melee: true, type: "fisico", attr: "potencia", advantage: 1, ignoreRD: "all", status: ["atordoado"] } })],
      5: [A("Mergulho Quântico", 3, 8, "Uma vez por Cena, por 1 Rodada no Microverso: imune a Dano físico, mágico ou energético, atravessa barreiras e campos de força e ressurge em qualquer Local do campo de batalha, levando até 5 aliados que o toquem.")]
    }
  }),

  power("presas-garras", "Presas/Garras", "super", 4, {
    desc: "Armas naturais (garras, presas, esporões) que tornam o corpo uma arma letal.",
    grades: {
      1: [
        A("Armas Naturais", "passiva", null, "Ataques desarmados recebem bônus de Ataque igual ao Grau; rola de novo resultados 1 no Dado de Dano com armas naturais.", { mods: { "attack.unarmed": "@g" }, rerollOnes: true }),
        A("Tudo Pode Ser Cortado", 1, 1, "Ao acertar com garras/presas: Teste Oposto de Potência contra a Resistência do alvo; se vencer, ele fica Envolto (sangramento) por 1 Rodada.", { test: { attr: "potencia", vs: "resistencia", status: ["envolto"] } })
      ],
      2: [A("Fúria Feral", 1, 2, "A penalidade de ataques múltiplos passa a ser –4 até o fim da Cena.", { map: { unarmed: 4 }, dur: "scene" })],
      3: [A("Rasgar Armadura", "passiva", null, "Ataques com armas naturais ignoram RD igual ao Grau.", { enhance: "armas-naturais", ignoreRD: "@g", appliesTo: "unarmed" })],
      4: [
        A("Armas Adaptáveis", 1, 6, "Pela Cena: Garras Inquebráveis (rasgam qualquer material) ou Presas Dilaceradoras (destrói barreiras físicas não mágicas como uma Ação)."),
        A("Garras Elementais", "passiva", null, "Escolha Fogo, Gelo ou Eletricidade: ataques causam esse Dano e, em Página Dupla, aplicam Queimado, Congelado ou Atordoado.")
      ],
      5: [A("Golpe Dilacerador", 3, 8, "Uma vez por Edição, ataque corpo a corpo; se acertar, o alvo faz Teste Oposto de Resistência contra sua Potência ou recebe imediatamente a Condição Ferido.", { attack: { melee: true, unarmed: true, type: "fisico", attr: "potencia", save: { attr: "potencia", vs: "resistencia", note: "Falha: marca a Condição Ferido." } } })]
    }
  }),

  power("geocinese", "Geocinese", "super", 5, {
    desc: "Comando estrutural e sísmico sobre terra, rocha e areia.",
    choices: DMG_ATTR,
    grades: {
      1: [
        A("Projétil de Pedra", 1, 1, "Ataque à Distância (Próximo) com Espírito ou Potência, Dano Físico. Página Dupla: alvo Caído.", { attack: { range: "proximo", type: "fisico", attr: "@dmgAttr", onCritStatus: ["caido"] } }),
        A("Bastião Tectônico", "reacao", 1, "Contra ataque físico ou energético: Bloqueio com bônus igual ao Grau +1.", { block: "@g+1" }),
        A("Sentido Sísmico", "passiva", null, "Em contato com o solo, Vantagem em Testes de Mente para rastrear criaturas até Afastado; ou 2 Ações e 4 de Determinação para localizar criatura invisível Próxima.")
      ],
      2: [
        A("Modelagem Estrutural", 1, 2, "Molda o terreno (pontes, escoras, rampas) até o fim da Cena; Vantagem em Ações Heroicas de evacuação ou estabilização."),
        A("Bastião Terrestre", 2, 2, "+Grau na Defesa até o fim da Cena.", { mods: { defense: "@g" }, dur: "scene" }),
        A("Espirais Cristalinas", 1, 2, "Teste Oposto de Espírito contra Agilidade ou Potência do alvo; se vencer, ele fica Imobilizado por 1 Rodada.", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } })
      ],
      3: [
        A("Metrô Improvisado", 1, 4, "Até o fim da Cena, desloca-se pelo subsolo (Intangibilidade G1 para chão e paredes de pedra/concreto); emergir sob um inimigo dá Vantagem no ataque."),
        A("Erupção Sísmica", 2, 4, "Inimigos em alcance Próximo fazem Teste Oposto de Resistência contra sua Potência/Espírito; quem falhar sofre seu Dado de Dano e fica Atordoado.", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["atordoado"], damage: "1d@dd", area: true } })
      ],
      4: [
        A("Carapaça Rochosa", 1, 6, "Pelo resto da Cena: RD 5 + Grau contra Dano Físico e Elemental; imune a ser arremessado ou ficar Caído.", { mods: { "rd.fisico": "5+@g", "rd.elemental": "5+@g" }, dur: "scene", immune: ["caido"] }),
        A("Mandíbula Tectônica", 2, 6, "Inimigo em alcance Afastado faz Teste Oposto de Agilidade contra seu Espírito; se falhar, sofre Dano com o Dado um passo acima e fica Imobilizado (2 Ações para se libertar).", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"], damage: "1d@dd", step: 1 } })
      ],
      5: [A("Abalo Supremo", 3, 8, "Uma vez por Edição: o Local vira Terreno Difícil; além disso, afunda uma estrutura inimiga, desloca civis para um Local Adjacente ou causa o dobro do Dado de Dano a todos os alvos no solo.", { damageAll: "2d@dd" })]
    }
  }),

  power("hidrocinese", "Hidrocinese", "super", 5, {
    desc: "Domínio da dinâmica dos fluidos, da pressão hidráulica e da purificação de líquidos. Escolha Potência ou Espírito para o Dano.",
    choices: DMG_ATTR,
    grades: {
      1: [
        A("Canhão Hidráulico", 1, 1, "Ataque à Distância (Próximo) usando Precisão, Potência ou Espírito; Dano Físico/Elemental. Página Dupla: arremessa o alvo 1 distância e o deixa Caído.", { attack: { range: "proximo", type: "elemental", attr: "@dmgAttr", onCritStatus: ["caido"] } }),
        A("Flutuabilidade dos Fluidos", 1, 1, "Alvo Próximo caminha sobre líquidos; em Resgate, faz vítimas, veículos e destroços submersos flutuarem sem teste."),
        A("Fluxo Aquático", "passiva", null, "Imune a afogamento, sem custo extra de movimento em água e +2 na Defesa em contato com água.", { mods: { defense: "2" }, conditional: "Em contato com água" })
      ],
      2: [
        A("Escudo Torrencial", "reacao", 2, "Contra ataque físico ou energético à distância: Bloqueio com bônus igual ao Grau +1.", { block: "@g+1" }),
        A("Jato de Alta Pressão", 1, 2, "Ataque à Distância (Próximo) que ignora RD igual ao Tier +2; em Resgate, corta portas de cofre e destroços.", { attack: { range: "proximo", type: "fisico", attr: "@dmgAttr", ignoreRD: "@t+2" } })
      ],
      3: [
        A("Vórtice Hidráulico", 2, 4, "Ponto Próximo: até 3 alvos testam Potência/Resistência contra seu Espírito/Potência ou ficam Imobilizados e Lentos. Em Resgate, transporta civis para Zona segura até 2 distâncias.", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["imobilizado", "lento"], targets: 3 } }),
        A("Purificação Aquática", 1, 4, "Filtra toxinas e radiação do Local: remove Envenenado ou Envolto de aliados até Próximo e neutraliza derramamentos químicos.", { removeStatus: ["envenenado", "envolto"] })
      ],
      4: [
        A("Aríete Hidráulico", 2, 6, "Muralha de água contra alvo ou grupo até Distante: Dano Físico (Dado de Dano + Atributo), derruba (Caído) e Atordoa por 1 Rodada.", { attack: { range: "distante", type: "fisico", attr: "@dmgAttr", status: ["caido", "atordoado"] } }),
        A("Isca Fluida", 2, 6, "Cópias de água: quem atacar você ou um aliado Adjacente protegido faz Teste de Mente ou acerta uma cópia e perde a Ação.")
      ],
      5: [A("Construto de Maré Viva", 2, 8, "Pelo resto da Cena, titã de água: benefícios de Forma Gigante G4; ataques corpo a corpo causam Dano Físico/Elemental e arremessam os alvos 1 distância; sustenta barragens em colapso sem teste.", { grant: { power: "forma-gigante", grade: 4 }, dur: "scene" })]
    }
  }),

  power("ilusionismo", "Ilusionismo", "super", 4, {
    desc: "Cria ilusões que alteram a percepção e os sentidos dos alvos.",
    grades: {
      1: [
        A("Criar Ilusão", 1, 1, "Ilusão visual e sonora simples em alcance Próximo (Defesa 10 + Espírito, age na sua Iniciativa com suas Ações). Quem interagir faz Teste Oposto de Mente contra você para perceber. Custa 1 de Determinação por Rodada mantida; não interage com o mundo físico.", { ward: { attr: "mente", vs: "mente", upkeep: 1, defense: "10+@attr.espirito", action: "Interagir com a ilusão", win: "Percebe que é uma ilusão.", lose: "Acredita na ilusão.", text: "Ilusão visual e sonora em alcance Próximo; age na sua Iniciativa, com as suas Ações, e não interage com o mundo físico." } }),
        A("Manto do Engano", 1, 1, "Disfarce ilusório de aparência, voz e roupas (forma semelhante); Vantagem em Subterfúgio.")
      ],
      2: [
        A("Fantasma Agressivo", 1, 2, "Com o Fantasma em campo, gaste 1 Ação para atacar: o alvo faz Teste Oposto de Mente contra sua Mente; se falhar, sofre Dano Psíquico igual ao seu Dado de Dano; se passar, fica imune até o fim da Cena.", { test: { attr: "mente", vs: "mente", damage: "1d@dd" } }),
        A("Ilusão Tranquilizante", 1, 2, "Vantagem em Ações Heroicas de guiar e conduzir civis.")
      ],
      3: [
        A("Cenário Imersivo", 2, 4, "Altera a aparência de um Local: inimigos na Zona têm Desvantagem para perceber/discernir e em ataques à distância. Manter: 1 de Determinação por Rodada."),
        A("Ilusão Autônoma", "passiva", null, "Ilusões podem ser programadas com comportamentos complexos e agem sozinhas."),
        A("Era uma Ilusão!", "reacao", 4, "Uma vez por Edição, um Ataque contra você atinge uma ilusão: efeitos anulados e você reaparece Próximo do atacante.", { negate: true })
      ],
      4: [
        A("Dano Psicossomático", "passiva", null, "O Fantasma Agressivo soma Mente ou Espírito ao Dano Psíquico e ignora RD (exceto psíquica).", { enhance: "fantasma-agressivo", test: { damage: "1d@dd+max(@attr.mente,@attr.espirito)", type: "psiquico", ignoreRD: "base" } }),
        A("Exército de Reflexos", 3, 6, "Inimigos Próximos que ataquem você ou aliados protegidos fazem Teste de Mente (Tensão Difícil do Tier) ou atingem um clone. Manter: 3 de Determinação por Rodada; dissipa se você sofrer Dano.")
      ],
      5: [A("Sobreposição de Realidade", 3, 8, "Uma vez por Cena, a ilusão se torna sólida: cria um objeto inanimado gigante ou aplica um Status a todos os inimigos de Tier inferior ao seu no Local.")]
    }
  }),

  power("intangibilidade", "Intangibilidade", "super", 6, {
    desc: "Vibra as moléculas para atravessar matéria sólida como um fantasma.",
    grades: {
      1: [A("Fase Vibracional", 1, 1, "Até o início do seu próximo turno: metade do Dano Físico de fontes mundanas, atravessa objetos sólidos, não interage fisicamente. Energia, magia e psíquico afetam normalmente.", { dur: "round", halfDamage: ["fisico"] })],
      2: [A("Intangibilidade Sustentada", 1, 2, "A intangibilidade dura Grau Rodadas, pagando apenas na ativação.", { enhance: "fase-vibracional", replaceCost: true, durRounds: "@g" })],
      3: [A("Interação Fantasma", 1, 4, "Intangível, uma vez por Rodada faz um ataque corpo a corpo ou interage com um objeto sem encerrar a intangibilidade.", { enhance: "fase-vibracional" })],
      4: [A("Resiliência Astral", "passiva", null, "Intangível, recebe RD igual ao Grau contra ataques não físicos; a intangibilidade passa a durar a Cena inteira.", { enhance: "fase-vibracional", dur: "scene", mods: { "rd.energetico": "@g", "rd.elemental": "@g", "rd.magico": "@g", "rd.psiquico": "@g" } })],
      5: [A("Domínio Astral", 1, 8, "Ao ativar: Toque Fantasma (aliados voluntários iguais à metade do Espírito ficam intangíveis pela Cena) ou Ataque Faseado (uma vez por Cena, ataque corpo a corpo que ignora RD e armadura e causa o dobro do Dano rolado).", { attack: { melee: true, type: "fisico", attr: "potencia", ignoreRD: "all", damageMult: 2 } })]
    }
  }),

  power("invisibilidade", "Invisibilidade", "super", 5, {
    desc: "Manipula a luz para se tornar invisível; em Graus altos engana sensores e todos os sentidos.",
    grades: {
      1: [A("Desaparecimento Rápido", 1, 1, "Fica Invisível até o início do seu próximo turno; termina se atacar. Ataque Surpresa: o primeiro ataque ao sair da invisibilidade tem Vantagem no Ataque e no Dano.", { selfStatus: ["invisivel"], nextAttack: { advantage: 1 } })],
      2: [A("Invisibilidade Sustentada", 1, 2, "A invisibilidade dura Grau Rodadas; Vantagem em Agilidade para se mover em silêncio ou se esconder.", { selfStatus: ["invisivel"] })],
      3: [A("Manto Invisível", 1, 3, "Toca um aliado e o torna invisível em vez de si mesmo (mesmas regras).")],
      4: [
        A("Invisibilidade de Combate", "passiva", null, "Não perde a invisibilidade ao atacar; ela termina se você sofrer Dano."),
        A("Distorção Sensorial", "passiva", null, "Engana câmeras, infravermelho e detectores comuns; só tecnologia Tier A+ ou Sentidos Aprimorados podem detectá-lo.")
      ],
      5: [
        A("Invisibilidade Perfeita", "passiva", null, "Engana todos os sentidos; só é detectado por meios mágicos, psíquicos ou com Teste de Mente oposto ao seu Espírito."),
        A("Campo de Ocultação", 1, 8, "Você e aliados iguais ao seu Espírito ficam invisíveis enquanto Próximos de você, por uma Cena.")
      ]
    }
  }),

  power("invulnerabilidade", "Invulnerabilidade", "super", 12, {
    desc: "Resistência muito além do normal, chegando à imunidade total a certos ataques.",
    choices: [{ key: "immuneType", label: "Tipo de Dano (Imunidade Parcial)", options: ["fisico", "energetico", "elemental", "magico", "psiquico"] }],
    grades: {
      1: [
        A("Corpo de Aço", "passiva", null, "+Grau em Defesa e RD.", { mods: { defense: "@g", rd: "@g" } }),
        A("Faz Cócegas", "reacao", 1, "Uma vez por Cena, anula um Ataque que seria uma Página Dupla contra você.", { negate: true })
      ],
      2: [A("Lâminas se Partem", "reacao", 2, "Se um ataque com arma corpo a corpo errar você por 10 ou mais, a arma se quebra (não afeta Artefatos).")],
      3: [A("Imunidade Parcial", "passiva", null, "Escolha um tipo de Dano: ataques desse tipo causam metade do Dano.", { resist: "@immuneType" })],
      4: [A("Corpo Fechado", "2 ações (reação)", 6, "Ao ativar um Bloqueio, seus efeitos duram até o começo do seu próximo turno.")],
      5: [A("Intocável", "passiva", null, "Imune ao tipo escolhido na Imunidade Parcial; ou, alternativamente, escolha outro tipo (Físico, Energético, Mágico ou Psíquico) para sofrer metade do Dano.", { enhance: "imunidade-parcial", immuneDamage: "@immuneType" })]
    }
  }),

  power("fotocinese", "Fotocinese", "super", 5, {
    desc: "Controle de fótons, luz sólida, refração e lasers. Escolha Precisão, Mente ou Espírito para os Testes de Ataque e Dano.",
    choices: [{ key: "dmgAttr", label: "Atributo de Ataque/Dano", options: ["precisao", "mente", "espirito"] }],
    grades: {
      1: [
        A("Lança de Fótons", 1, 1, "Ataque à Distância (Próximo) com Precisão, Mente ou Espírito; Dano Energético. Página Dupla: Cego por 1 Rodada.", { attack: { range: "proximo", type: "energetico", attr: "@dmgAttr", atkAttr: "@dmgAttr", onCritStatus: ["cego"] } }),
        A("Curvatura da Luz", 1, 1, "Você ou aliado Próximo fica Invisível até o fim do próximo turno dele ou até atacar.", { selfStatus: ["invisivel"] }),
        A("Aura Luminosa", "passiva", null, "Controla a intensidade e a cor da luz em alcance Próximo; imune a cegueira por brilho.")
      ],
      2: [
        A("Construtos de Luz", 1, 2, "Pontes, rampas, paredes ou plataformas de luz sólida em alcance Próximo até o fim da Cena: +2 de Defesa de cobertura aos aliados; Vantagem em Resgate para transpor vãos ou proteger civis."),
        A("Espelho Prismático", "reacao", 2, "Contra Ataque à Distância de Energia: Teste Oposto de Precisão/Mente contra a rolagem do atacante; se vencer, anula e reflete o ataque, causando ao atacante o Dano original.", { counter: { attr: ["precisao", "mente"], note: "O ataque é refletido: o atacante sofre o Dano original (role-o de novo contra ele ou aplique o valor do cartão)." } })
      ],
      3: [
        A("Explosão Solar", 2, 4, "Inimigos em alcance Próximo testam Resistência contra seu Espírito/Mente; quem falhar sofre seu Dado de Dano (Energético) e fica Caído, Cego e Abalado.", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["caido", "cego", "abalado"], damage: "1d@dd", area: true } }),
        A("Correntes de Luz Sólida", 1, 4, "Teste Oposto de Espírito/Precisão contra alvo Próximo; se vencer, ele fica Imobilizado.", { test: { attr: "@dmgAttr", vs: "agilidade", status: ["imobilizado"] } })
      ],
      4: [
        A("Torrente de Lasers", 1, 6, "Feixe contínuo até alcance Afastado que ignora RD igual ao Tier +3.", { attack: { range: "afastado", type: "energetico", attr: "@dmgAttr", atkAttr: "@dmgAttr", ignoreRD: "@t+3" } }),
        A("Miragem Perfeita", 2, 6, "Duplicatas de luz: inimigos que ataquem você ou aliados protegidos em alcance Próximo fazem Teste de Mente ou atacam um holograma.")
      ],
      5: [
        A("Aceleração Fotônica", 1, 8, "Teleporta-se para qualquer Zona visível do Local, dissipando fumaça no trajeto, e recebe +1 Ação no turno de chegada."),
        A("Supernova", 3, 8, "Uma vez por Edição: todos os inimigos do Local sofrem o Dano máximo do Dado de Dano + Espírito/Precisão e ficam Cegos e Atordoados; pelo resto da Cena, inimigos não se beneficiam de ocultação ou invisibilidade.", { attack: { range: "local", type: "energetico", attr: "@dmgAttr", maxDice: true, autoHit: true, status: ["cego", "atordoado"], targets: "all" } })
      ]
    }
  }),

  power("manipulacao-de-densidade", "Manipulação de Densidade", "super", 6, {
    desc: "Controla o espaço entre suas partículas: de fantasma sem peso a titã com rigidez de diamante.",
    grades: {
      1: [
        A("Deslocamento Intangível", 1, 1, "Até o fim do turno: metade do Dano físico mundano e atravessa objetos sólidos, sem interagir fisicamente.", { halfDamage: ["fisico"], dur: "turn" }),
        A("Queda sem Peso", "passiva", null, "Imune a Dano de queda e Vantagem em Testes de Agilidade de equilíbrio e acrobacias.")
      ],
      2: [
        A("Compressão de Liga", 1, 2, "Até o fim da Cena: +Grau+1 em Potência e Resistência e RD igual ao Grau contra impactos físicos.", { mods: { "attr.potencia": "@g+1", "attr.resistencia": "@g+1", "rd.fisico": "@g" }, dur: "scene" }),
        A("Queda de Bigorna", 1, 2, "Alvos Adjacentes testam Agilidade contra Tensão 10 + sua Potência ou ficam Caídos.", { test: { attr: "potencia", vs: "agilidade", fixed: 10, status: ["caido"], area: true } })
      ],
      3: [
        A("Golpe de Fricção Atômica", 1, 4, "Ataque corpo a corpo que ignora Armadura e RD física; Página Dupla: Atordoado por 1 Rodada.", { attack: { melee: true, type: "fisico", attr: "potencia", ignoreRD: "all", onCritStatus: ["atordoado"] } }),
        A("Deslocamento Molecular", 1, 4, "Com Deslocamento Intangível ativo, fica invisível para sensores, miras, radares e câmeras.", { enhance: "deslocamento-intangivel" })
      ],
      4: [
        A("Compartilhamento de Massa", 1, 6, "Concede Deslocamento Intangível a alvos voluntários Próximos iguais ao seu Espírito."),
        A("Âncora de Deslocamento", "reacao", 4, "Anula um efeito que arremessaria, arrastaria ou deixaria Caído um aliado Próximo.")
      ],
      5: [
        A("Diamante Inquebrável", 2, 8, "Uma vez por Edição: +6 em Potência e Resistência, RD 10 contra Dano físico e energético e imunidade a movimento forçado e Caído.", { mods: { "attr.potencia": "6", "attr.resistencia": "6", "rd.fisico": "10", "rd.energetico": "10" }, dur: "scene", immune: ["caido"] }),
        A("Pulso de Desintegração Molecular", 2, 8, "Armaduras, escudos, armas e portas mundanas em alcance Próximo viram pó; tecnologia avançada/Exoesqueletos fazem Teste Oposto de Resistência contra sua Potência ou param de funcionar pela Cena.", { test: { attr: "potencia", vs: "resistencia", area: true } })
      ]
    }
  }),

  power("manipulacao-de-gravidade", "Manipulação de Gravidade", "super", 6, {
    desc: "Manipula grávitons: torna objetos pesados ou leves, prende inimigos ao chão, curva luz e tempo.",
    grades: {
      1: [A("Ancoragem / Leveza", 1, 1, "Alvo Próximo. Leveza: imune a queda pela Cena e Vantagem em Agilidade (ou um aliado Adjacente tem Vantagem em Potência para erguer pesos). Ancoragem: Ataque à Distância com Espírito; se acertar (sem Dano), o alvo fica Imobilizado e Enfraquecido até o começo do seu próximo turno.", { attack: { range: "proximo", type: "energetico", attr: "espirito", atkAttr: "espirito", noDamage: true, status: ["imobilizado", "enfraquecido"] } })],
      2: [
        A("Escudo Gravitacional", "reacao", 2, "Contra Ataque à Distância: Bloqueio com bônus igual ao Grau +1.", { block: "@g+1" }),
        A("Poço Gravitacional", 2, 2, "Área Próxima: inimigos que entrarem ou começarem o turno nela testam Potência contra seu Espírito ou ficam Imobilizados até o início do próximo turno.", { test: { attr: "espirito", vs: "potencia", status: ["imobilizado"], area: true } })
      ],
      3: [
        A("Voo Gravitacional", 1, 4, "Voo Grau 3 por toda a Cena, podendo carregar dezenas de pessoas.", { grant: { power: "voo", grade: 3 }, dur: "scene" }),
        A("Esmagamento", 2, 4, "Ataque à Distância com Espírito que ignora RD física e de armaduras. Em Ações Heroicas, Vantagem e +5 para dissipar perigos em área.", { attack: { range: "proximo", type: "energetico", attr: "espirito", atkAttr: "espirito", ignoreRD: "all" } })
      ],
      4: [
        A("Órbita de Detritos", 1, 6, "Detritos orbitam como escudo: RD 5 + Grau; uma vez por turno, como Ação Livre, arremessa um detrito (Ataque à Distância Próximo, Dano + Espírito). Em Resgate, pausa Relógios ligados a desabamentos.", { mods: { rd: "5+@g" }, dur: "scene" }),
        A("Lente Gravitacional", 1, 6, "Você ou um aliado fica Invisível (até atacar), ou cria uma ilusão visual perfeita (Ilusionismo G2).", { selfStatus: ["invisivel"] })
      ],
      5: [
        A("Domínio Orbital", 2, 8, "Por 3 Rodadas no Local (você e aliados não são prejudicados): Gravidade Zero (sem Voo, mover custa o dobro), Gravidade Esmagadora (inimigos com Desvantagem em Agilidade e Potência; ninguém voa) ou Gravidade Reversa (inimigos sem Voo caem para o céu; ao desligar, alvos com RD < 10 marcam 1 Condição)."),
        A("Relatividade Geral", "reacao", 8, "Uma vez por Edição, dilata o tempo diante de um desastre e ganha 1 Ponto de Roteiro que não conta para o Dado de Crise.", { plotPoint: { amount: 1, noCrisis: true } })
      ]
    }
  })
];
