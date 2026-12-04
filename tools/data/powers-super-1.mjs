import { power, A } from "./helpers.mjs";

const DMG_ATTR = [{ key: "dmgAttr", label: "Atributo de Dano", options: ["potencia", "espirito"] }];

export default [
  power("absorcao-de-energia", "Absorção de Energia", "super", 5, {
    desc: "Absorve e redireciona energia. Carga Energética: ganha Carga ao absorver energia; máximo = 5 × Grau; dissipa no fim da Cena. A Carga alimenta as habilidades deste Poder.",
    resource: { key: "carga", label: "Carga", max: "5*@g" },
    grades: {
      1: [
        A("Absorção Cinética", "reacao", 1, "Ao sofrer Dano Físico, ignora Dano igual à sua Resistência e ganha 1 Carga para cada 5 pontos ignorados.", { absorb: { types: ["fisico"], amount: "@attr.resistencia", per: 5 } }),
        A("Rajada Energética", 1, "1 + Carga", "Ataque à Distância (Próximo) de Dano Energético. Cada Carga gasta aumenta o Dado de Dano em um passo.", { attack: { range: "proximo", type: "energetico", attr: "potencia", spendResource: "step" } })
      ],
      2: [A("Afinidade Energética", "passiva", null, "Também pode absorver Dano Energético para ganhar Carga.")],
      3: [
        A("Recarga Energética", "livre", null, "Uma vez por Cena, absorve energia de aparelhos ou da natureza e recupera uma Condição.", { clearCondition: 1 }),
        A("Aumento Físico", "livre", "4 de Carga", "Pelo resto da Cena, aumenta Potência, Agilidade ou Resistência (à escolha) em um valor igual ao Grau.", { choiceMods: ["attr.potencia", "attr.agilidade", "attr.resistencia"], value: "@g", dur: "scene", resourceCost: 4 })
      ],
      4: [A("Forma de Energia", 1, "6 de Carga", "Por Grau Rodadas, torna-se energia: Voo Grau 3, intangível, atravessa objetos sólidos; não pode atacar nem interagir fisicamente.", { grant: { power: "voo", grade: 3 }, resourceCost: 6 })],
      5: [A("Detonação Total", 3, "8 + Carga", "Explosão que atinge todos no Local (inclusive você e aliados): 1 Dado de Dano por Carga gasta (pode gastar toda a Carga). Depois, fica Exausto até o fim da Cena.", { selfStatus: ["exausto"] })]
    }
  }),

  power("absorcao-de-poderes", "Absorção de Poderes", "super", 7, {
    desc: "Absorve e copia poderes, conhecimentos e memórias de outros seres.",
    grades: {
      1: [
        A("Toque de Exaustão", 1, 1, "Junto a um Ataque Corpo a Corpo: se acertar, o alvo faz Teste Oposto de Resistência ou Agilidade (o maior) contra sua Potência ou Espírito; se falhar, você recupera Determinação igual ao dobro do Grau.", { test: { attr: "espirito", vs: "resistencia", heal: "2*@g" } }),
        A("Mimetismo de Atributo", 1, 1, "Toque: o alvo faz Teste Oposto de Resistência ou Espírito contra seu Espírito; se falhar, você absorve Potência, Agilidade ou Resistência dele (+Grau+1 para você, –Grau–1 para ele) até o fim do seu próximo turno.", { test: { attr: "espirito", vs: "resistencia" } })
      ],
      2: [
        A("Duplicação de Poder", 2, 2, "Toque em alvo Adjacente (Teste Oposto de Agilidade/Resistência contra sua Potência/Espírito): se falhar, você copia um Poder dele no Grau 1 até o fim da Cena. Apenas um poder copiado por vez.", { test: { attr: "espirito", vs: "resistencia" } }),
        A("Extração Neural", 1, 2, "Copia um Conhecimento do alvo ou descobre uma fraqueza/segredo que ele esconde.")
      ],
      3: [
        A("Supressão Ativa", "livre", 4, "Ao copiar um poder, o alvo resiste (Espírito contra Resistência); se falhar, perde o acesso ao poder enquanto você o usa e fica Enfraquecido.", { test: { attr: "espirito", vs: "resistencia", status: ["enfraquecido"] } }),
        A("Sincronia Dupla", "passiva", null, "Pode manter dois Poderes copiados ao mesmo tempo.")
      ],
      4: [
        A("Captura Remota", 1, 6, "Não precisa mais tocar: absorve Atributos ou poderes de qualquer alvo visível em alcance Próximo."),
        A("Mimetismo de Elite", "passiva", null, "As cópias alcançam poderes de Grau 4 e incluem Treinamentos Marciais.")
      ],
      5: [
        A("Protocolo de Poder Absoluto", "passiva", null, "As cópias alcançam poderes de Grau 5 e o Atributo mais alto de um alvo."),
        A("Bateria Viva", "reacao", 8, "Ao ser atingido por um ataque baseado em energia (fogo, laser, magia pura, radiação), anula todo o Dano; no seu próximo turno, o primeiro Ataque causa +1 Dado de Dano e tem Vantagem.")
      ]
    }
  }),

  power("aerocinese", "Aerocinese", "super", 5, {
    desc: "Domínio de pressão barométrica, correntes de ar, vácuo e ventos. Ao adquirir, escolha se o Dano usa Potência ou Espírito.",
    choices: DMG_ATTR,
    grades: {
      1: [
        A("Acrobacias no Ar", "passiva", null, "Vantagem em Testes de Agilidade (Acrobacia), ignora Terreno Difícil no solo e dobra a distância de salto."),
        A("Colchão de Ar", "reacao", 1, "Você ou um aliado Próximo que cair ou for arremessado: anula todo o Dano de queda e o movimento forçado."),
        A("Rajada de Pressão", 1, 1, "Ataque à Distância (Próximo) de Dano Físico/Elemental. Em Página Dupla, empurra o alvo 1 categoria de Alcance.", { attack: { range: "proximo", type: "elemental", attr: "@dmgAttr", onCrit: "Empurra o alvo 1 categoria de Alcance." } })
      ],
      2: [
        A("Selado a Vácuo", 2, 2, "Alvo Próximo faz Teste Oposto de Resistência contra sua Potência/Espírito; se falhar, fica Imobilizado e não pode falar, conjurar magias verbais ou usar poderes de vento por 1 Rodada.", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["imobilizado"] } }),
        A("Vendaval Defletor", "reacao", 2, "Contra ataque físico ou energético à distância: faz um Bloqueio com bônus igual ao Grau +1.", { block: "@g+1" })
      ],
      3: [
        A("Correntes Ascendentes", "passiva", null, "Recebe o Poder Voo no Grau 2.", { grant: { power: "voo", grade: 2 } }),
        A("Onda Sufocante", 2, 4, "Todos os alvos em alcance Próximo fazem Teste Oposto de Resistência contra seu Espírito/Potência; quem falhar sofre seu Dado de Dano (Físico) e fica Enfraquecido e Lento.", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["enfraquecido", "lento"], damage: "1d@dd", area: true } })
      ],
      4: [
        A("Corrente Sônica", 1, 4, "Move-se instantaneamente para qualquer Zona do Local; a chegada apaga chamas expostas e estilhaça vidros da Zona."),
        A("Vórtice Tornado", 2, 6, "Ciclone em ponto Próximo: até 3 alvos fazem Teste de Agilidade contra sua Potência/Espírito ou ficam Imobilizados e Caídos. Em Resgate, ergue escombros ou dissipa nuvens tóxicas de uma Zona.", { test: { attr: "@dmgAttr", vs: "agilidade", status: ["imobilizado", "caido"], targets: 3 } })
      ],
      5: [
        A("Soberania Atmosférica", 3, 8, "Uma vez por Edição, por 3 Rodadas, no início de cada turno escolha para todo o Local: Vácuo Supremo (inimigos Enfraquecidos; ataques sonoros, magias verbais e poderes de fogo falham), Trilhas a Jato (aliados movem-se a qualquer Zona como Ação Livre) ou Tempestade de Deflexão (ataques à distância/explosivos contra quem está no Local são desviados)."),
        A("Horizonte dos Ventos", 2, 8, "Controle de objetos colossais ou grupos: Deslocamento Massivo (levita um arranha-céu, segura um avião etc. sem Teste) ou Ejeção Orbital (Teste Oposto de Potência/Espírito contra a maior Resistência/Potência de um grupo de inimigos sem voo em alcance Afastado; sucesso os remove da Cena, salvo Voo 4+ ou Teletransporte).", { test: { attr: "espirito", vs: "resistencia", note: "Ejeção Orbital: removido da Cena (salvo Voo 4+ ou Teletransporte)." } })
      ]
    }
  }),

  power("ataque-supersonico", "Ataque Supersônico", "super", 3, {
    desc: "Projeta vibrações e ondas sonoras devastadoras (grito, aplauso, dispositivo). Escolha Potência ou Espírito para o Dano. Ao usar o poder em objetos (remover escombros, quebrar barreiras), recebe +2 por Grau nos testes.",
    choices: DMG_ATTR,
    grades: {
      1: [A("Impacto Sônico", 2, 1, "Ataque à Distância contra alvo Próximo. Se acertar, o alvo faz Teste Oposto de Resistência contra seu Espírito; se falhar, além do Dano é empurrado uma distância.", { attack: { range: "proximo", type: "energetico", attr: "@dmgAttr", save: { attr: "espirito", vs: "resistencia", note: "Empurrado 1 distância." } } })],
      2: [
        A("Barreira Sônica", "reacao", 2, "Ao ser alvo de um Ataque à Distância, faz um Bloqueio com bônus igual ao Grau +1.", { block: "@g+1" }),
        A("Impulso Sônico", "livre", 2, "Move-se 1 distância adicional como parte da Ação de Movimento deste turno.")
      ],
      3: [A("Canhão Sônico", 1, 4, "Neste turno o Impacto Sônico alcança Distante; alvos Adjacentes ou Próximos atingidos fazem Teste Oposto de Resistência contra sua Potência ou são empurrados 1 distância.", { attack: { range: "distante", type: "energetico", attr: "@dmgAttr", save: { attr: "potencia", vs: "resistencia", note: "Se estiver Adjacente ou Próximo: empurrado 1 distância." } } })],
      4: [A("Pulso Disruptivo", 1, 6, "Desativa dispositivos tecnológicos não militares em alcance Próximo por uma Cena. Robôs/Exoesqueletos fazem Teste Oposto de Mente contra seu Espírito ou perdem as habilidades tecnológicas por 1 Rodada.", { test: { attr: "espirito", vs: "mente" } })],
      5: [A("Som da Morte", 1, 8, "Todas as criaturas no Local (aliados inclusive) fazem Teste Oposto de Espírito contra sua Potência; quem falhar sofre Dano e fica Atordoado por 2 Rodadas.", { test: { attr: "potencia", vs: "espirito", status: ["atordoado"], damage: "1d@dd+@attr.@dmgAttr", area: true } })]
    }
  }),

  power("autossustento", "Autossustento", "super", 2, {
    desc: "Seu corpo é um sistema fechado que dispensa comida, água, ar ou sono.",
    grades: {
      1: [A("Corpo Eficiente", "passiva", null, "Não precisa comer, beber nem dormir.")],
      2: [A("Sistema Selado", "passiva", null, "Não precisa respirar; sobrevive no vácuo, em grandes profundidades e em atmosferas tóxicas.")],
      3: [A("Bateria Interna", "passiva", null, "Imune ao Status Exausto e Vantagem para resistir a efeitos que drenam Determinação ou energia vital.", { immune: ["exausto"] })],
      4: [A("Metabolismo Soberano", "passiva", null, "Imune a venenos, doenças, drogas e toxinas não mágicos.", { immune: ["envenenado"] })],
      5: [A("Unidade Autônoma", "passiva", null, "Imune a Dano contínuo e Status negativos de origem ambiental (frio absoluto, calor estelar, pressão abissal, radiação).")]
    }
  }),

  power("aquamancia", "Aquamancia", "super", 4, {
    desc: "Antiga arte atlante de manipular a água (líquida, gelo ou vapor). Ligada à magia: causa Dano Mágico.",
    grades: {
      1: [
        A("Lâminas d'Água", 2, 1, "Molda armas de água (armas corpo a corpo) até o fim da Cena: causam Dano Mágico e podem usar Espírito no lugar de Potência no Dano.", { attack: { melee: true, type: "magico", attr: "espirito", weaponLike: true } }),
        A("Respiração Aquática", 1, "1 por alvo", "Toque: o alvo (ou você) respira debaixo d'água por uma Cena.")
      ],
      2: [
        A("Construtos Aquáticos", 1, 2, "Escolha funções (mantidas por 1 de Determinação por Rodada extra; simultâneas = metade do Grau): Alcance (corpo a corpo alcança Próximo), Proteção (+Grau em Defesa e RD) ou Deslocamento (+Grau+2 em Agilidade).", { options: [{ label: "Proteção", mods: { defense: "@g", rd: "@g" } }, { label: "Deslocamento", mods: { "attr.agilidade": "@g+2" } }, { label: "Alcance" }], dur: "round" }),
        A("Prisão Aquática", 2, 2, "Teste Oposto de Espírito contra a Agilidade de alvo Próximo; se vencer, ele fica Imobilizado por 1 Rodada por Grau. Ao fim de cada Rodada ele pode escapar com Teste Oposto do atributo principal contra seu Espírito.", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } })
      ],
      3: [
        A("Onda Esmagadora", 2, 4, "Onda em linha reta até Afastado: os alvos fazem Teste Oposto de Resistência contra seu Espírito ou ficam Caídos.", { test: { attr: "espirito", vs: "resistencia", status: ["caido"], area: true } }),
        A("Hidro-Percepção", "passiva", null, "Em contato com água, percebe qualquer coisa que se mova nela ou sobre ela no mesmo Local.")
      ],
      4: [
        A("Manipulação de Estado", 1, 6, "Construtos e ataques podem ser de gelo (Página Dupla: Lento) ou vapor (Dano Elemental de fogo; Página Dupla: Cego)."),
        A("Desidratação", 1, 6, "Ataque à Distância com Espírito no Dano, ignora RD física; se acertar, o alvo fica Enfraquecido por 1 Rodada.", { attack: { range: "proximo", type: "magico", attr: "espirito", ignoreRD: "all", status: ["enfraquecido"] } })
      ],
      5: [
        A("Tsunami", 3, 8, "Uma vez por Edição: todos os inimigos do Local sofrem seu Dado de Dano e são reposicionados onde você quiser; o Local vira Terreno Difícil pelo resto da Cena.", { damageAll: "1d@dd" }),
        A("Comunhão Global", 3, 8, "Por uma Cena, sente tudo em contato com água no planeta, projeta voz/imagem por águas costeiras, ignora cobertura de quem está molhado, ataques de Aquamancia com Vantagem e pode atacar alvos em contato com grandes massas de água como se estivessem Próximos.")
      ]
    }
  }),

  power("campo-de-forca", "Campo de Força", "super", 3, {
    desc: "Gera campos de força para bloquear ataques, criar plataformas e aprisionar inimigos.",
    grades: {
      1: [
        A("Geração de Campo", "1 ou reação", 1, "Campo ao seu redor por 1 Rodada: +Grau em Defesa e RD. Se usado como Bloqueio, soma o bônus à Resistência somada na Defesa.", { mods: { defense: "@g", rd: "@g" }, dur: "round" }),
        A("Não Vou Aguentar Por Muito Tempo!", "reacao", 1, "Ao declarar dramaticamente que o campo vai ceder: +2×Grau em Defesa e RD; o campo se desfaz no fim deste turno.", { mods: { defense: "2*@g", rd: "2*@g" }, dur: "turn" }),
        A("Campo Salvador", 1, 1, "Em Cenas de Resgate, protege um pequeno grupo de civis: +2 por Grau em Ações que envolvam o campo.")
      ],
      2: [
        A("Proteção Ampliada", 1, 2, "Gera um Campo de Força em um alvo Próximo."),
        A("Plataforma", 1, 2, "Plataforma estática em ponto visível Próximo, para Espírito alvos (mín. 1), por 1 Rodada.")
      ],
      3: [
        A("Campo Reforçado", "reacao", 2, "Faz um Bloqueio usando Espírito no lugar de Resistência.", { blockAttr: "espirito" }),
        A("Prisão Energética", 1, 4, "Teste Oposto de Espírito contra a Agilidade do alvo; se vencer, ele fica Imobilizado por 1 Rodada. No turno dele, pode atacar a prisão (Defesa 10 + seu Espírito) para destruí-la.", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } })
      ],
      4: [
        A("Campo Potente", "1 ou reação", 6, "O campo concede +6 em Defesa e RD 5 por uma Cena ou até você sofrer Dano.", { mods: { defense: "6", rd: "5" }, dur: "scene" }),
        A("Plataformas Móveis", 1, 6, "Caminha no ar: Voo Grau 1 até o fim da Cena.", { grant: { power: "voo", grade: 1 }, dur: "scene" })
      ],
      5: [
        A("Campo Supremo", 2, 8, "Campo quase impenetrável por 1 Rodada (mantém pagando 8 por Rodada), além dos benefícios da Geração de Campo: imune a Páginas Duplas de Ataques; se fosse marcar uma Condição por um Ataque, pode destruir o campo em vez disso. Escolha um tipo de Dano: ataques desse tipo que superem o campo causam metade do Dano.", { mods: { defense: "@g", rd: "@g" }, dur: "round" }),
        A("Protetor da Cidade", 3, 8, "Campo que cobre uma cidade inteira por 1 Rodada (mantém pagando 8 por Rodada): impede ataques ou efeitos que reduziriam o Nível de Integridade.")
      ]
    }
  }),

  power("consciencia-cosmica", "Consciência Cósmica", "super", 5, {
    desc: "Mente sintonizada com o macrocosmo, os movimentos celestes e as anomalias do espaço-tempo.",
    grades: {
      1: [
        A("Sintonia Estelar", "passiva", null, "Detecta teletransportes, distorções da realidade e fendas dimensionais no Local antes que se manifestem; Vantagem em Testes de Mente ou Espírito sobre conhecimento cósmico, culturas alienígenas e anomalias planares."),
        A("Radar de Anomalias", 1, 1, "Localiza ameaças Invisíveis, em fase ou ocultadas magicamente em alcance Próximo, anulando suas vantagens visuais.")
      ],
      2: [
        A("Fraqueza das Estrelas", 1, 2, "Alvo visível Próximo: seu próximo Ataque contra ele tem Vantagem e, se acertar, ignora RD igual ao Tier +3.", { nextAttack: { advantage: 1, ignoreRD: "@t+3" } }),
        A("Realinhamento Celestial", "reacao", 2, "+Grau+1 na Defesa contra um único ataque.", { dodgeBonus: "@g+1" })
      ],
      3: [
        A("Âncora Espacial", 1, 4, "Alvo Próximo faz Teste Oposto de Espírito contra sua Mente; se falhar, fica preso à posição e não pode usar teletransporte, faseamento ou viagens dimensionais por 2 Rodadas.", { test: { attr: "mente", vs: "espirito" } }),
        A("Tradução Macrocósmica", "passiva", null, "Compreende instantaneamente qualquer idioma alienígena, mecânico ou cósmico; Vantagem em Testes de Tecnologia com dispositivos extraterrestres.")
      ],
      4: [A("Aviso Universal", "reacao", 6, "Quando um aliado em alcance Afastado falha em um Teste ou sofre uma Página Dupla: ele refaz o Teste ou reduz o Dano à metade.")],
      5: [A("Percepção de Metron", 3, 8, "Uma vez por Edição, escolha para a Cena: Arquivo Cósmico (descobre a vulnerabilidade, a Determinação restante e o objetivo de um Vilão importante) ou Estabilizar Realidade (por 3 Rodadas nenhum inimigo cria ilusões, entra em fase ou distorce a realidade no Local). Também recebe 1 Ponto de Roteiro que não aciona o Dado de Crise.", { plotPoint: { amount: 1, noCrisis: true } })]
    }
  }),

  power("controle-do-equilibrio", "Controle do Equilíbrio", "super", 4, {
    desc: "Manipula o ouvido interno, o equilíbrio neural e vetores magnéticos: desorienta, sequestra funções motoras e embaralha sistemas eletrônicos.",
    grades: {
      1: [
        A("Zumbido Desconcertante", 1, 1, "Ataque à Distância contra alvo Próximo: Dano Psíquico e Abalado por 1 Rodada.", { attack: { range: "proximo", type: "psiquico", attr: "mente", status: ["abalado"] } }),
        A("Deflexão Vertiginosa", "reacao", 1, "+Grau+1 na Defesa contra um Ataque corpo a corpo ou à distância.", { dodgeBonus: "@g+1" })
      ],
      2: [
        A("Perda de Equilíbrio", 1, 2, "Inimigo Próximo faz Teste Oposto de Resistência ou Agilidade contra seu Espírito; se falhar, fica Caído e Lento até o fim do próximo turno dele.", { test: { attr: "espirito", vs: "agilidade", status: ["caido", "lento"] } }),
        A("Distorção Espacial", 1, 2, "Teste Oposto de Mente contra a Mente do alvo; se vencer, ele fica Confuso por 1 Rodada.", { test: { attr: "mente", vs: "mente", status: ["confuso"] } })
      ],
      3: [
        A("Deslizamento Magnético", "passiva", null, "Recebe o Poder Voo no Grau 2.", { grant: { power: "voo", grade: 2 } }),
        A("Desorientação em Massa", 2, 4, "Inimigos em alcance Próximo fazem Teste Oposto de Resistência contra sua Mente; quem falhar fica Enfraquecido e Lento até o início do seu próximo turno.", { test: { attr: "mente", vs: "resistencia", status: ["enfraquecido", "lento"], area: true } })
      ],
      4: [
        A("Interferência Eletrônica", 1, 6, "Desativa câmeras, miras e drones em alcance Próximo. Robôs, androides ou Exoesqueletos fazem Teste de Resistência ou perdem as habilidades tecnológicas e ficam Cegos por 1 Rodada.", { test: { attr: "mente", vs: "resistencia", status: ["cego"] } }),
        A("Sequestro Sináptico", 2, 6, "Teste Oposto de Espírito contra inimigo Próximo; se vencer, controla os movimentos físicos dele no próximo turno.", { test: { attr: "espirito", vs: "espirito", status: ["controlado"] } })
      ],
      5: [A("Colapso Otolítico", 3, 8, "Uma vez por Edição: todos os inimigos no Local fazem Teste Oposto de Resistência contra seu Espírito; quem falhar fica Caído, Atordoado por 2 Rodadas e sofre Dano Psíquico no início de cada turno.", { test: { attr: "espirito", vs: "resistencia", status: ["caido", "atordoado"], area: true } })]
    }
  }),

  power("controle-de-feromonios", "Controle de Feromônios", "super", 4, {
    desc: "Gera e controla sinais químicos que influenciam emoções e instintos: acalma, enfurece, seduz ou aterroriza.",
    grades: {
      1: [
        A("Aura Empática", "passiva", null, "Vantagem em Testes sociais para acalmar ou persuadir; aliados Adjacentes têm Vantagem em Testes de Espírito contra controle mental ou medo."),
        A("Gatilho Emocional", 2, 1, "Alvo Adjacente: Acalmar (remove Assustado, Abalado ou Confuso) ou Aterrorizar (Teste Oposto de Espírito; se vencer, o alvo fica Assustado ou Imobilizado até o início do seu próximo turno).", { test: { attr: "espirito", vs: "espirito", status: ["assustado"] } }),
        A("Feromônios Calmantes", 1, 2, "Em Cena de Resgate, uma vez por Cena, obtém um sucesso automático para ordenar ou controlar multidões.")
      ],
      2: [
        A("Injeção de Adrenalina", 2, 2, "Aliado Próximo recupera 15 de Determinação e ganha +1 Ação no próximo turno (uma vez por Cena por aliado).", { healTarget: "15" }),
        A("Névoa Debilitante", 2, 2, "Inimigos em área Próxima fazem Teste Oposto de Resistência ou Espírito (o maior) contra seu Espírito; quem falhar tem Desvantagem em ataques por 1 Rodada.", { test: { attr: "espirito", vs: "resistencia", area: true } })
      ],
      3: [
        A("Camuflagem Química", 2, 4, "Até o fim da Cena, você e aliados Próximos ficam indetectáveis por sensores térmicos, máquinas, cães e supersentidos; sucesso automático em Subterfúgio contra perseguidores que não usem a visão."),
        A("Rastreio Feromônico", 2, 4, "Uma vez por Cena, revela a posição de um alvo no mesmo Local (civil sob escombros, inimigo invisível).")
      ],
      4: [
        A("Aura de Vigor", 2, 6, "Uma vez por Cena, por 3 Rodadas, aliados Próximos ganham RD 5 contra Dano Físico e Vantagem em Testes de Resistência e Potência."),
        A("Santuário Pacifista", 2, 6, "Zona de Paz (Próximo) até o início do seu próximo turno: inimigos que queiram agir com hostilidade contra alguém nela fazem Teste Oposto de Espírito contra você; se falharem, perdem a Ação.", { ward: { attr: "espirito", vs: "espirito", hostile: true, dur: "turn", win: "A ação hostil acontece normalmente.", lose: "A vontade de lutar some: perde a Ação.", text: "Zona de Paz em alcance Próximo." } })
      ],
      5: [A("Controle Mestre", 3, 8, "Afeta todos em alcance Distante (inimigos resistem com Espírito): Fugir (inimigos Confusos, recuam sem atacar), Lutar (aliados curam 1 Condição, recuperam 20 de Determinação e o próximo ataque aumenta o Dado de Dano em um passo) ou Proteger (o inimigo mais forte passa a defender você ou um aliado por 1 Rodada).")]
    }
  }),

  power("criacao-tecnologica", "Criação Tecnológica", "super", 5, {
    desc: "Fabrica em tempo real dispositivos, drones, torretas, androides e mechas.",
    grades: {
      1: [
        A("Microbôs de Reconhecimento", 1, 1, "Enxame de drones que explora até alcance Afastado: Vantagem em Testes de Mente (Investigação) na área."),
        A("Drone de Distração", 1, 1, "Inimigos Próximos do drone fazem Teste de Mente contra Tensão 10 + sua Mente ou desperdiçam o próximo ataque no chamariz."),
        A("Apetrecho Instantâneo", 2, 2, "Uma vez por Rodada, cria um Apetrecho com 1 uso que some no fim da Edição.")
      ],
      2: [
        A("Bots Utilitários", 2, 2, "Até 3 bots de suporte até o fim da Cena: arrombam fechaduras, desarmam gatilhos simples ou permitem a um aliado Adjacente limpar uma Condição."),
        A("Torreta Remota", 2, 2, "Torreta Adjacente que, ao fim de cada turno seu, ataca alvo Próximo (1d6 Físico). Defesa 18, RD 1, 2 Caixas de Condição.")
      ],
      3: [
        A("Androide de Combate", 2, 4, "Androide Tier D (Defesa 15; Potência +3, Precisão +3, Agilidade +3, Resistência +6, Espírito 0, Mente 0), 1 Caixa de Condição, compartilha sua Determinação, ataca com seu Bônus de Ataque causando 1d6 Físico; você gasta Ações para comandá-lo. Funciona em alcance Próximo de você. Recebe Aprimoramentos = Grau: Protocolo de Combate Avançado, Estrutura Robusta, Sistemas Aprimorados, Escudo de Energia, Canhão Integrado, Módulo de Voo, Blindagem Reforçada, Sincronicidade, Conexão Remota."),
        A("Sabotador de Sistemas", 1, 4, "Ataque à Distância contra máquina, veículo ou Exoesqueleto Próximo; se acertar, o alvo faz Teste de Resistência ou tem as habilidades tecnológicas desativadas por 1 Rodada.", { attack: { range: "proximo", type: "fisico", attr: null, noDamage: true } })
      ],
      4: [
        A("Full Metal Mecha", 2, 6, "Mecha bípede Tier C (RD 3, 2 Caixas de Condição), pilotado por você ou aliado como plataforma de proteção móvel."),
        A("Drone Naniteiro", 2, 6, "Repara estruturas, escora tetos ou ergue barricada em alcance Próximo que concede cobertura (+5 Defesa).")
      ],
      5: [
        A("Mecha-Golias", 3, 8, "Uma vez por Edição: plataforma robótica Tier B escala Kaiju; age na sua Iniciativa, usa Mente nos ataques, 3 Caixas de Condição, ataques de varredura em área causam o dobro do seu Dado de Dano e deixam os alvos Caídos."),
        A("Protocolo de Produção em Massa", 3, 8, "Em Cena de Resgate: milhares de bots concedem à equipe um Sucesso Automático no Relógio do Juízo Final atual.")
      ]
    }
  })
];
