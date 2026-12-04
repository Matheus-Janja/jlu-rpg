import { power, A } from "./helpers.mjs";

const DMG_ATTR = [{ key: "dmgAttr", label: "Atributo de Dano", options: ["potencia", "espirito"] }];

export default [
  power("criocinese", "Criocinese", "super", 5, {
    desc: "Domínio do frio absoluto e da extração de calor: congela inimigos e cria estruturas de gelo. Ao adquirir, escolha Potência ou Espírito para os ataques.",
    choices: DMG_ATTR,
    grades: {
      1: [
        A("Estilhaço de Gelo", 1, 1, "Ataque à Distância (Próximo), Dano Elemental. Página Dupla: Congelado (Imobilizado) por 1 Rodada.", { attack: { range: "proximo", type: "elemental", attr: "@dmgAttr", onCritStatus: ["congelado"] } }),
        A("Armadura Glacial", 1, 1, "RD 3 e +2 na Defesa até o início do seu próximo turno.", { mods: { rd: "3", defense: "2" }, dur: "round" }),
        A("Toque do Gelo Eterno", "passiva", null, "Seus ataques desarmados e corpo a corpo deixam o alvo Lento por 1 Rodada ao acertar.", { onMeleeHit: ["lento"] })
      ],
      2: [
        A("Construções Glaciais", 1, 2, "Rampas, pontes, muros ou degraus de gelo em alcance Próximo até o fim da Cena; em Resgate, Vantagem para transpor vãos, escorar tetos ou vedar vazamentos."),
        A("Congelamento Instantâneo", 1, 2, "Inimigo Próximo faz Teste de Agilidade contra Tensão 10 + sua Potência/Espírito ou fica Caído e Lento.", { test: { attr: "@dmgAttr", vs: "agilidade", fixed: 10, status: ["caido", "lento"] } })
      ],
      3: [
        A("Drenagem Sub-Zero", 1, 4, "Inimigo Próximo faz Teste Oposto de Resistência contra sua Potência/Espírito; se falhar, sofre Dano Elemental e fica Enfraquecido e Lento. Você recebe RD 5 pela próxima Rodada.", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["enfraquecido", "lento"], damage: "1d@dd+@attr.@dmgAttr" }, mods: { rd: "5" }, dur: "round" }),
        A("Estilhaçamento Frígido", 2, 4, "Ataque corpo a corpo ou à distância contra alvo Imobilizado ou Lento que causa o dobro do Dado de Dano.", { attack: { range: "proximo", type: "elemental", attr: "@dmgAttr", diceMult: 2 } })
      ],
      4: [
        A("Avalanche Glacial", 2, 6, "Onda de gelo até alcance Afastado: os alvos sofrem Dano Elemental (Dado de Dano + Potência/Espírito) e fazem Teste Oposto de Resistência contra sua Potência ou ficam Imobilizados (2 Ações para se desenterrar).", { test: { attr: "potencia", vs: "resistencia", status: ["imobilizado"], damage: "1d@dd+@attr.@dmgAttr", damageAlways: true, area: true } }),
        A("Estase Criogênica", 2, 6, "Aliado voluntário ou alvo incapacitado Próximo fica invulnerável a Dano físico, energético, ambiental, venenos e radiação, mas não age nem se move até você encerrar (Ação Livre).")
      ],
      5: [
        A("Campo de Zero Absoluto", 3, 8, "Uma vez por Edição, por 3 Rodadas no Local inteiro: Morte Térmica (poderes de calor e explosivos falham), Era Glacial (inimigos sem voo gastam o dobro de Ações para se mover e testam Agilidade ou ficam Caídos) e Fratura Molecular (RD dos inimigos contra ataques físicos e energéticos cai à metade pelo resto da Cena)."),
        A("Túmulo Glacial", 2, 8, "Chefe ou grupo em alcance Afastado: Teste Oposto de Potência/Espírito contra a maior Resistência/Potência deles. Capangas/Grupos: congelados e removidos (K.O.). Chefões/Vilões: estase por 1 Rodada completa (sem Ações, Reações, gasto de Determinação ou Ações de Chefe passivas).", { test: { attr: "@dmgAttr", vs: "resistencia" } })
      ]
    }
  }),

  power("disparo-energetico", "Disparo Energético", "super", 4, {
    desc: "Projeções de energia: lasers pelos olhos, rajadas pelas mãos, baforadas. Dano Energético; escolha Potência ou Espírito ao adquirir. Também é possível fazer um ataque simples à distância com o Dado de Dano sem gastar Determinação e sem os bônus do poder.",
    choices: DMG_ATTR,
    grades: {
      1: [A("Disparo Básico", 1, 1, "Ataque à Distância contra alvo Adjacente ou Próximo; Ataque e Dano recebem bônus de 1 + Grau.", { attack: { range: "proximo", type: "energetico", attr: "@dmgAttr", atk: "1+@g", dmg: "1+@g", noAdjacentPenalty: true, key: "disparo" } })],
      2: [A("Disparo Brutamonte", 1, 2, "Ao acertar um Disparo Básico, o alvo faz Teste Oposto de Resistência contra sua Potência/Espírito; se falhar, é empurrado 1 distância.", { enhance: "disparo-basico", replaceCost: true, attack: { save: { attr: "@dmgAttr", vs: "resistencia", note: "Empurrado 1 distância." } } })],
      3: [
        A("Disparo Potente", 2, 4, "Disparo com +1 Dado de Dano.", { enhance: "disparo-basico", replaceCost: true, attack: { dice: 1 } }),
        A("Disparo Focado", 1, 4, "O Disparo alcança uma distância a mais.", { enhance: "disparo-basico", replaceCost: true, attack: { range: "afastado" } })
      ],
      4: [A("Múltiplos Disparos", "passiva", null, "Com Disparos, a penalidade de ataques múltiplos é –3 por ataque (–3, –6…), substituindo outros modificadores.", { map: { power: 3 } })],
      5: [A("Disparo Supremo", 3, 8, "Uma vez por Edição: atinge alvo visível em qualquer ponto do Local, +10 no Ataque, dobro dos Dados de Dano, ignora RD e bônus de Defesa ativa (Esquiva/Bloqueio). Marque uma Condição depois.", { attack: { range: "local", type: "energetico", attr: "@dmgAttr", atk: "11+@g", dmg: "1+@g", diceMult: 2, ignoreRD: "all", ignoreDodge: true, selfCondition: 1 } })]
    }
  }),

  power("duplicacao", "Duplicação", "super", 5, {
    desc: "Cria duplicatas sencientes de si mesmo que agem de forma independente e compartilham sua consciência.",
    grades: {
      1: [A("Criar Duplicata", 1, 1, "Cria um clone Adjacente com seus Atributos e Conhecimentos, mas frágil (Capanga: destruído por qualquer Dano). Pode mover-se livremente e você pode agir a partir da posição dele. Se destruído, você perde 2 de Determinação. Até 2 clones neste Grau.")],
      2: [
        A("Mente Coletiva", "passiva", null, "Percepção compartilhada com os clones: Vantagem em Investigação e Percepção; Vantagem em ataques corpo a corpo se você e um clone estiverem Adjacentes ao mesmo oponente."),
        A("Força-Tarefa Pessoal", 2, 2, "Um grupo de clones realiza uma Ação Heroica (desarmar bombas, evacuar civis…) usando seus Atributos, enquanto você luta.")
      ],
      3: [
        A("Substituição Tática", "reacao", 2, "Ao ser atingido, troca de lugar com um clone Adjacente ou Próximo, que recebe o ataque e é destruído."),
        A("Sobrevivência da Consciência", "reacao", 4, "Uma vez por Cena, se marcar K.O., transfere a consciência para um clone ativo, que volta com a Condição Ferido e 10 de Determinação.")
      ],
      4: [
        A("Tempestade Coordenada", 2, 4, "Você e os clones fazem uma única rolagem de Ataque contra um inimigo, com +2 de Dano por Grau.", { attack: { melee: true, type: "fisico", attr: "potencia", dmg: "2*@g" } }),
        A("Absorção de Memória", "livre", null, "Desfaz um clone a qualquer distância e absorve suas memórias: Vantagem no próximo teste e recupera uma Condição. Sem custo de Determinação.", { clearCondition: 1 })
      ],
      5: [A("Legião de Um", 3, 8, "Até o fim da Cena: inimigos no Local têm Desvantagem para atacar você e aliados; cada Ação de Ataque atinge até 3 alvos; RD 10 contra Dano Físico e Energético; em Ações Heroicas com clones, resultados do d20 abaixo de 10 contam como 10.", { mods: { rd: "10" }, dur: "scene" })]
    }
  }),

  power("empatia-animal", "Empatia Animal", "super", 3, {
    desc: "Sente, comunica-se e comanda a vida animal pela conexão com o Vermelho. Cada Grau concede +2 em Testes de interação com animais.",
    grades: {
      1: [
        A("Comunicação Primitiva", "passiva", null, "Entende e se comunica por instintos com qualquer criatura do reino animal."),
        A("Calma Natural", 1, 1, "Apazigua um animal ou pequeno grupo assustado ou hostil até o fim da Cena, salvo provocação.")
      ],
      2: [
        A("Comando Animal", 1, 2, "Dá um comando simples a um animal ou grupo; eles obedecem com bônus igual ao Grau até o fim da Cena."),
        A("Olhos da Natureza", 1, 2, "Elo mental com criatura voluntária visível: vê e ouve por ela pelo resto da Cena enquanto estiver no mesmo Local (no Grau 5, em todo o planeta).")
      ],
      3: [A("Líder da Matilha", 1, 4, "Mobiliza animais da região: Cães Farejadores (localiza um alvo no Local), Animais de Carga (remove vítimas de área de risco), Pássaros Vigilantes (mapa básico com locais e civis) ou Bichos Mateiros (passagem por região difícil).")],
      4: [A("Vínculo Totêmico", 1, 6, "Pelo resto da Cena, canaliza um totem. Águia: Dano desarmado +metade do Grau (para cima), mergulhos de grande altura +1 Dado de Dano, Sentidos Aprimorados (Visão) G4, Voo G4. Lobo: +3 Potência e Resistência, RD 3, Ajudar como Ação Livre 1/Rodada, Sentidos Aprimorados (Olfato) G4, Vantagem para se esgueirar e o Conhecimento Subterfúgio.", { options: [{ label: "Totem da Águia", mods: { "damage.unarmed": "ceil(@g/2)" }, grant: { power: "voo", grade: 4 } }, { label: "Totem do Lobo", mods: { "attr.potencia": "3", "attr.resistencia": "3", rd: "3" } }], dur: "scene" })],
      5: [
        A("Avatar do Vermelho", "passiva", null, "Empatia e Comando funcionam em qualquer criatura de origem biológica (mística, alienígena, pré-histórica, morta-viva). Em áreas com vida animal: +5 Iniciativa, +3 Mente e Espírito e +Tier+1 na Defesa.", { mods: { initiative: "5", "attr.mente": "3", "attr.espirito": "3", defense: "@t+1" }, conditional: "Em áreas com vida animal" }),
        A("Consciência Planetária", 1, 8, "Uma vez por Edição, pergunta ao Editor a localização de qualquer criatura ou pessoa no planeta.")
      ]
    }
  }),

  power("elasticidade", "Elasticidade", "super", 5, {
    desc: "Corpo maleável que se estica, achata e molda à vontade.",
    grades: {
      1: [
        A("Corpo Maleável", "passiva", null, "Passa por frestas; RD igual ao Grau contra Dano Físico.", { mods: { "rd.fisico": "@g" } }),
        A("Alcance Esticado", 1, 1, "Alcance corpo a corpo até Próximo; +1 de Determinação por Rodada mantida."),
        A("Forma de Paraquedas", 1, 1, "Plana com segurança de qualquer altura carregando aliados iguais à sua Mente.")
      ],
      2: [
        A("Amortecedor Vivo", "reacao", null, "Ao ser alvo de um Ataque, vira uma bola: é arremessado 1 distância e sofre metade do Dano. Sem custo.", { halfDamage: true }),
        A("Contenção Elástica", 1, 2, "Envolve alvo Adjacente, que fica Imobilizado; para escapar, Teste Oposto de Potência contra sua Resistência (+Grau).", { test: { attr: "resistencia", vs: "potencia", bonus: "@g", status: ["imobilizado"] } }),
        A("\"Você só pode estar de brincadeira!\"", 1, 2, "Uma vez por Cena, ataque ridículo com Vantagem; o alvo faz Teste Oposto de Espírito contra seu Espírito ou fica Abalado até o início do próximo turno dele.", { attack: { melee: true, type: "fisico", attr: "potencia", advantage: 1, save: { attr: "espirito", vs: "espirito", status: ["abalado"] } } })
      ],
      3: [
        A("Metamorfose Simples", 1, 4, "Altera feições, cria roupas ou vira objetos simples; Vantagem em Subterfúgio para disfarce."),
        A("Ricochete Humano", "livre", 4, "Ao usar uma Ação de Movimento para se impulsionar, a próxima jogada de Ataque tem Vantagem e +1 Dado de Dano.", { nextAttack: { advantage: 1, dice: 1 } })
      ],
      4: [
        A("Efeito Estilingue", 1, 6, "Arremessa um aliado Adjacente até 2 distâncias; se ele atacar no arremesso, tem Vantagem e +1 Dado de Dano."),
        A("Mestre da Extensão", "passiva", null, "Alcance de ataque e interação até Afastado; RD contra Dano Físico aumenta em +Tier.", { mods: { "rd.fisico": "@t" } })
      ],
      5: [
        A("Metamorfose Complexa", 1, 8, "Até o fim da Cena, vira formas complexas e funcionais (carro, jaula, espada empunhável, imitar alguém perfeitamente sem as habilidades)."),
        A("Gigante Elástico", 2, 8, "Por uma Cena: +6 em Potência, Resistência, Ataque e Defesa; atravessa 2 distâncias por Ação de Movimento.", { mods: { "attr.potencia": "6", "attr.resistencia": "6", attack: "6", defense: "6" }, dur: "scene" })
      ]
    }
  }),

  power("empatia-sombria", "Empatia Sombria", "super", 3, {
    desc: "Para-raios das emoções: absorve, redireciona e impõe dor, medo e raiva.",
    grades: {
      1: [
        A("O Fardo da Empatia", "passiva", null, "Vantagem em Testes de Espírito ou Mente para perceber mentiras, ler auras e descobrir fraquezas emocionais de quem está Próximo."),
        A("Mantra de Contenção", 1, 1, "Toque: remove Assustado, Abalado ou Confuso do alvo (ou de si).", { removeStatus: ["assustado", "abalado", "confuso"] })
      ],
      2: [
        A("Absorver a Dor", 1, "Especial", "Toque em aliado: cura até 10 de Determinação ou limpa 1 Condição (até Ferido); você perde a mesma Determinação ou marca a mesma Condição."),
        A("Heroísmo Sombrio", "passiva", null, "Uma vez por Cena, em Resgate, marque uma Condição para obter sucesso automático em uma Ação Heroica.")
      ],
      3: [A("Projeção do Eu-Espiritual", 2, 4, "Teste Oposto de Espírito contra o Espírito de alvo Próximo; se vencer, ele sofre seu Dado de Dano aumentado em um passo e fica Assustado por 1 Rodada.", { test: { attr: "espirito", vs: "espirito", status: ["assustado"], damage: "1d@dd", step: 1 } })],
      4: [A("Guardião de Sombras", "reacao", 6, "Quando você ou um aliado Adjacente sofrer Dano: metade do Dano do aliado é anulada e transferida a você (ignora sua RD); o agressor perde a mesma quantidade de Determinação.")],
      5: [A("Manto Espiritual", 3, 8, "Uma vez por Edição, até o fim da Cena, trevas cobrem o Local: Santuário Sombrio (+5 em Ações Heroicas para evacuar, proteger ou estabilizar civis), Supressão de Fúria (Teste de Espírito contra o Espírito de todos os inimigos; quem falhar não usa poderes que custem Determinação na próxima Rodada e fica Abalado) e O Fardo (Reação: um aliado não marca Condição e você sofre 1 Dado de Dano sem proteção).", { test: { attr: "espirito", vs: "espirito", status: ["abalado"], area: true } })]
    }
  }),

  power("eletrocinese", "Eletrocinese", "super", 5, {
    desc: "Gera e controla bioeletricidade, arcos voltaicos, campos eletromagnéticos e impulsos neurais. Escolha Potência ou Espírito para o Dano.",
    choices: DMG_ATTR,
    grades: {
      1: [
        A("Descarga em Arco", 1, 1, "Ataque à Distância (Próximo) usando Precisão, Potência ou Espírito; Dano Elemental (Elétrico). Página Dupla: Atordoado por 1 Rodada.", { attack: { range: "proximo", type: "elemental", attr: "@dmgAttr", onCritStatus: ["atordoado"] } }),
        A("Estímulo Voltaico", 1, 1, "Você ou aliado Adjacente: remove Lento ou Atordoado, ou recebe +Grau de Iniciativa pelo resto da Cena.", { removeStatus: ["lento", "atordoado"] }),
        A("Camada Estática", "passiva", null, "Quem o acerta corpo a corpo sofre 2 de Dano Elemental (Elétrico); 4 se usar armadura metálica ou for de metal.")
      ],
      2: [
        A("Relâmpago em Cadeia", 1, 2, "Ataque à Distância (Próximo); se acertar, um arco salta para um segundo alvo Próximo do primeiro, que sofre metade do Dano.", { attack: { range: "proximo", type: "elemental", attr: "@dmgAttr", note: "Arco secundário: segundo alvo sofre metade do Dano." } }),
        A("Cabo Eletromagnético", 1, 2, "Teste Oposto de Espírito/Potência contra Agilidade ou Resistência de alvo Próximo: desarma uma arma metálica ou o deixa Imobilizado por 1 Rodada.", { test: { attr: "@dmgAttr", vs: "agilidade", status: ["imobilizado"] } })
      ],
      3: [
        A("Pulso de Sobrecarga", 2, 4, "Desativa dispositivos não militares em alcance Próximo pelo resto da Cena; robôs/Exoesqueletos testam Resistência contra Tensão 10 + seu Espírito/Potência ou perdem habilidades tecnológicas e ficam Atordoados por 1 Rodada.", { test: { attr: "@dmgAttr", vs: "resistencia", fixed: 10, status: ["atordoado"] } }),
        A("Passo Relâmpago", 1, 4, "Vira eletricidade: Voo Grau 2 por 1 Rodada; se terminar Adjacente a um inimigo, o próximo ataque contra ele tem Vantagem.", { grant: { power: "voo", grade: 2 }, dur: "round" })
      ],
      4: [
        A("Plasma Trovejante", 2, 6, "Raio contra alvo Afastado: ele e os inimigos Adjacentes a ele sofrem Dano Energético (Dado de Dano + Potência/Espírito). Ignora a RD de armaduras metálicas do alvo principal.", { attack: { range: "afastado", type: "energetico", attr: "@dmgAttr", note: "Inimigos adjacentes ao alvo também sofrem o Dano." } }),
        A("Controle Remoto", 2, 6, "Teste Oposto de Espírito/Mente (o maior) contra Espírito/Resistência (o maior) de alvo Próximo; se vencer, controla as funções motoras dele no próximo turno.", { test: { attr: "espirito", vs: "espirito", status: ["controlado"] } })
      ],
      5: [
        A("Manifestação do Relâmpago", 3, 8, "Uma vez por Edição, por 3 Rodadas no Local: Onipresença (salta para qualquer Zona como Ação Livre), Retorno Voltaico (inimigos que agem ou usam poderes com custo sofrem 1d12 de Dano Energético) e Apagão (redes e sistemas não heroicos do Local são destruídos)."),
        A("Sobrescrita Sináptica", 2, 8, "Teste Oposto de Espírito/Mente contra todos os inimigos do Local; quem falhar fica Atordoado e Imobilizado por 2 Rodadas. Você recupera uma Condição.", { test: { attr: "espirito", vs: "resistencia", status: ["atordoado", "imobilizado"], area: true }, clearCondition: 1 })
      ]
    }
  }),

  power("explosao", "Explosão", "super", 5, {
    desc: "Explosões de energia, calor ou força bruta para mover-se, causar Dano e destruir obstáculos. Escolha Dano Físico ou Energético ao adquirir.",
    choices: [{ key: "dmgType", label: "Tipo de Dano", options: ["fisico", "energetico"] }],
    grades: {
      1: [
        A("Detonação Focada", 1, 1, "Ataque à Distância contra um alvo Próximo.", { attack: { range: "proximo", type: "@dmgType", attr: "potencia" } }),
        A("Golpes Explosivos", 1, 1, "Ataque corpo a corpo; se acertar, +Grau+1 de Dano.", { attack: { melee: true, unarmed: true, type: "@dmgType", attr: "potencia", dmg: "@g+1" } })
      ],
      2: [A("Explosão Cinética", 1, 2, "Detonação de controle: em vez de Dano, o alvo faz Teste Oposto de Potência contra sua Potência ou é arremessado 1 distância; ou mira os pés para se mover 1 distância adicional.", { enhance: "detonacao-focada", replaceCost: true, attack: { noDamage: true, save: { attr: "potencia", vs: "potencia", note: "Arremessado 1 distância." } } })],
      3: [A("Explosão em Área", 1, 4, "Ataque contra todos os alvos (aliados e inimigos) em alcance Próximo de você.", { attack: { range: "proximo", type: "@dmgType", attr: "potencia", targets: "all", note: "Atinge aliados também." } })],
      4: [A("Implosão", 1, 6, "Ponto visível: inimigos Próximos dele fazem Teste Oposto contra sua Potência ou são puxados para Adjacente ao ponto.", { test: { attr: "potencia", vs: "potencia", area: true } })],
      5: [A("Sobrecarga Máxima", 3, 8, "Dano a todos no Local com o Dado de Dano no valor máximo; você fica Atordoado por uma Rodada e construções não reforçadas ao redor são destruídas.", { attack: { range: "local", type: "@dmgType", attr: "potencia", maxDice: true, targets: "all" }, selfStatus: ["atordoado"] })]
    }
  }),

  power("forca-de-aceleracao", "Força de Aceleração", "super", 12, {
    desc: "Uma das forças fundamentais do universo: movimento e velocidade além de qualquer velocista. Exclusiva de Velocistas e incompatível com Velocidade Sobre-Humana. Feitos de velocidade compatíveis com o Escalonamento de Poder do Grau acontecem com um Teste simples. Cada Grau também concede o Escalonamento de Supervelocidade correspondente.",
    exclusive: "velocista", incompatible: ["velocidade-sobre-humana"],
    grades: {
      1: [
        A("Conexão Cinética", "passiva", null, "+3 em Agilidade por Grau neste poder.", { mods: { "attr.agilidade": "3*@g" } }),
        A("Resgate Relâmpago", 1, 6, "Em Cena de Resgate, salva todos os civis do Local em um piscar de olhos."),
        A("Mente Acelerada", 1, 1, "Absorve uma fonte de dados em uma fração de segundo: Vantagem no próximo Teste de Mente sobre aquele tópico."),
        A("Movimento Acelerado", 1, 1, "Pode realizar uma Ação de Movimento como Reação (Escalonamento G1).")
      ],
      2: [
        A("É pra Já!", "passiva", null, "Uma vez por Edição, obtém um item comum importante no mesmo Local. O Grau também concede uma Ação de Movimento gratuita por turno, antes ou depois do Ataque (Escalonamento G2)."),
        A("Soco Instantâneo", 1, 2, "Ataque corpo a corpo contra alvo até alcance Afastado.", { attack: { melee: true, unarmed: true, type: "fisico", attr: "potencia", reach: "afastado" } }),
        A("Tornado Escarlate", 1, 2, "Ataque contra todos os alvos Próximos causando Dano igual à metade da Agilidade; ou puxa/empurra os alvos 1 distância.", { attack: { range: "proximo", type: "fisico", attr: null, fixedDamage: "floor(@attr.agilidade/2)", targets: "all" } })
      ],
      3: [
        A("Vibração Molecular", "1 ação de movimento", 4, "Atravessa uma barreira sólida como parte do movimento. O Grau também faz cada Ação de Movimento atravessar 2 Zonas e mudar de elevação correndo (Escalonamento G3)."),
        A("Varredura Completa", 1, 4, "Percorre o Local: o Editor revela um detalhe importante, uma pista ou a posição de todos os inimigos."),
        A("Tô Aqui!", "reacao", 4, "Uma vez por Rodada, ao ser alvo de um Ataque, anula o Dano e reaparece Próximo da fonte.", { negate: true })
      ],
      4: [A("Emprestar Velocidade", 1, 6, "Uma vez por Cena, um aliado tocado recebe uma Ação de Movimento adicional e Vantagem em Testes de Agilidade pela próxima Rodada. O Grau também faz cada Ação de Movimento atravessar 3 Zonas e permite mover-se antes/depois de cada Ataque (Escalonamento G4).")],
      5: [
        A("Salto Temporal", "reacao", 8, "Uma vez por Edição, reage a um evento e recebe 1 Ponto de Roteiro (não aciona o Dado de Crise) para usar imediatamente. O Grau também ignora Zonas (Escalonamento G5).", { plotPoint: { amount: 1, noCrisis: true } }),
        A("Viagem Dimensional", 3, 8, "Uma vez por Saga, abre fenda para outra dimensão levando aliados iguais à sua Agilidade."),
        A("Soco de Massa Infinita", 2, 8, "Uma vez por Edição: ataque corpo a corpo que ignora RD e faz o alvo marcar duas Condições. Depois, você fica Enfraquecido até o fim da Cena. Página Dupla por herói Tier S: alvo removido da Cena e K.O.", { attack: { melee: true, unarmed: true, type: "fisico", attr: "potencia", ignoreRD: "all", conditions: 2 }, selfStatus: ["enfraquecido"] })
      ]
    }
  }),

  power("forma-gigante", "Forma Gigante", "super", 5, {
    desc: "Aumenta de tamanho, de alguns metros a proporções de kaiju, crescendo em força, resistência e massa. Cada Grau concede o Escalonamento de Tamanho correspondente.",
    grades: {
      1: [A("Gigantificação", 1, 2, "Na Forma Gigante: +2 Potência e Resistência por Grau e +1 RD por Grau. Manter custa 1 de Determinação no fim de cada turno. Escalonamento G1: ocupa sua Zona, alcance até Próximo.", { mods: { "attr.potencia": "2*@g", "attr.resistencia": "2*@g", rd: "@g" }, dur: "scene", upkeep: 1 })],
      2: [A("Alcance Esmagador", "passiva", null, "Ataques corpo a corpo atingem alvos Próximos. Escalonamento G2: Próximo é efetivamente Adjacente.")],
      3: [A("Impacto Gigante", 1, 4, "Alvos no chão em alcance Próximo fazem Teste Oposto de Agilidade contra sua Potência ou ficam Caídos. Escalonamento G3: apanha objetos Afastados.", { test: { attr: "potencia", vs: "agilidade", status: ["caido"], area: true } })],
      4: [A("Arremesso Colossal", 1, 6, "Ataque à Distância até Afastado com objeto enorme: dobro do Dado de Dano (triplo em Página Dupla) + Potência. Escalonamento G4: alcance até Afastado.", { attack: { range: "afastado", type: "fisico", attr: "potencia", diceMult: 2, critDiceMult: 3 } })],
      5: [A("Aura Gigante", "passiva", null, "Move-se para outro Local com uma Ação de Movimento; Distante fica ao seu alcance (Escalonamento G5). Capangas ficam Assustados em sua presença.")]
    }
  })
];
