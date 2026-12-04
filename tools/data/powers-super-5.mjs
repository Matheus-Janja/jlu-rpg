import { power, A } from "./helpers.mjs";

const DMG_ATTR = [{ key: "dmgAttr", label: "Atributo de Dano", options: ["potencia", "espirito"] }];

export default [
  power("voo", "Voo", "super", 4, {
    desc: "Desafia a gravidade e cruza os céus. Cada Grau concede o Escalonamento de Voo correspondente (G1 voo básico; G3 altura Afastada e combate aéreo; G4 altura Distante; G5 ignora Zonas e cruza a Cena em um Turno).",
    grades: {
      1: [
        A("Voo Tático", 1, 1, "Até o fim da Cena voa, ignorando obstáculos no solo; Vantagem em acrobacias aéreas e em resgates em locais altos.", { dur: "scene" }),
        A("Pouso de Super-Herói", "passiva", null, "Ao entrar em combate pousando na Cena, recebe +Grau na Iniciativa e aliados que o vejam recuperam Grau de Determinação.")
      ],
      2: [
        A("Extração Aérea", "passiva", null, "+5 em Agilidade em Ações Heroicas de resgate aéreo."),
        A("Evasão Aérea", "reacao", 1, "Esquiva com bônus de Grau +1; se ainda for atingido, o atacante rola o Dano com Vantagem.", { dodgeBonus: "@g+1" })
      ],
      3: [A("Mergulho de Rapina", 2, 4, "Voando, ataque corpo a corpo contra alvo Próximo com bônus no Ataque igual ao Grau; Página Dupla: +1 Dado de Dano extra.", { attack: { melee: true, reach: "proximo", type: "fisico", attr: "potencia", atk: "@g" } })],
      4: [
        A("Impacto Meteórico", 2, 6, "Mergulho que abre cratera: alvos em área Próxima fazem Teste Oposto de Resistência contra sua Potência; quem falhar sofre seu Dado de Dano, é arremessado 1 distância e fica Caído.", { test: { attr: "potencia", vs: "resistencia", status: ["caido"], damage: "1d@dd", area: true } }),
        A("Aceleração a Jato", 1, 4, "Uma vez por Cena, move-se instantaneamente a qualquer ponto do Local; a onda de choque apaga incêndios menores."),
        A("Arrebatar", 3, 6, "Uma vez por Cena, Teste Oposto de Potência ou Agilidade contra Agilidade ou Resistência do alvo: ele é levado aos céus e arremessado, marcando uma Condição e ficando Caído.", { test: { attr: "potencia", vs: "agilidade", status: ["caido"], condition: 1 } })
      ],
      5: [
        A("Supremacia Aérea", 2, 8, "Pelo resto da Cena, no ar, ganha uma Ação extra por Turno (só para movimento ou resgate)."),
        A("Voo Interplanetário", "passiva", null, "Atinge velocidade da luz no vácuo e viaja entre planetas; imune ao vácuo enquanto voa.")
      ]
    }
  }),

  power("portais", "Portais", "super", 5, {
    desc: "Abre portais que conectam dois pontos do espaço para passagem instantânea de seres e objetos.",
    grades: {
      1: [
        A("Portal Rápido", 1, 1, "Par de portais em qualquer ponto visível em alcance Próximo, só pelo instante da passagem."),
        A("Chegar com Estilo", "passiva", null, "Uma vez por Edição, chega à Cena por portal: você e a equipe recebem +Grau na Iniciativa.")
      ],
      2: [A("Portal Tático", 1, 2, "Portais em qualquer ponto visível no Local, abertos por 1 Rodada por Grau; aliados podem usá-los.")],
      3: [
        A("Portal da Salvação", 1, 4, "Em Cena de Resgate, leva um grupo de civis em perigo a um Local seguro."),
        A("Travessia Global", 2, 4, "Uma vez por Edição, conecta dois pontos de uma mesma nação sem vê-los, por uma Rodada.")
      ],
      4: [A("Caminhos Estelares", "3 Ações + 1 Rodada", 6, "Portal para qualquer Local conhecido no sistema solar, aberto enquanto se concentra (fecha se sofrer Dano).")],
      5: [A("Ruptura Dimensional", 3, 8, "Uma vez por Edição, portal para outra dimensão conhecida, aberto pela Cena ou até perder a concentração.")]
    }
  }),

  power("supersalto", "Supersalto", "super", 2, {
    desc: "Pernas capazes de saltos imensos, cruzando quarteirões em arcos.",
    grades: {
      1: [A("Salto Poderoso", 1, 1, "Uma vez por Rodada, move duas categorias de Alcance com uma Ação de Movimento.")],
      2: [A("Impacto Sísmico", 1, 2, "Ao aterrissar, alvos Próximos fazem Teste Desafiador ou ficam Caídos.", { test: { tension: "desafiador", vs: "agilidade", status: ["caido"], area: true } })],
      3: [A("Ricochete", "passiva", null, "Ao saltar, ricocheteia em uma superfície e se move uma segunda vez na mesma Ação.")],
      4: [A("Cratera de Impacto", "livre", 4, "Com Impacto Sísmico, os alvos também sofrem seu Dado de Dano.", { enhance: "impacto-sismico", test: { damage: "1d@dd" } })],
      5: [A("Salto Suborbital", 3, 8, "Salta para qualquer Local do continente em minutos; exige Teste Difícil de Resistência na reentrada.")]
    }
  }),

  power("oniromancia", "Oniromancia", "super", 5, {
    desc: "Manipula a energia dos sonhos: entra, altera e manifesta sonhos.",
    grades: {
      1: [
        A("Rastreio Empático", 1, 1, "Teste de Espírito contra a Tensão: descobre localização e emoções de qualquer alvo na área.", { test: { attr: "espirito" } }),
        A("Mergulho no Subconsciente", 1, 1, "Projeta-se nos sonhos/mente de um alvo (relutante: Teste Oposto de Espírito contra Mente) para extrair informações e se comunicar. Seu corpo fica inconsciente e o que o fere no sonho reflete nele.", { test: { attr: "espirito", vs: "mente" } })
      ],
      2: [
        A("Sonho Lúcido", 1, 2, "Manifesta até o fim da Cena um destes Poderes em Grau 1: Disparo Energético, Campo de Força ou Voo.", { options: [{ label: "Disparo Energético G1", grant: { power: "disparo-energetico", grade: 1 } }, { label: "Campo de Força G1", grant: { power: "campo-de-forca", grade: 1 } }, { label: "Voo G1", grant: { power: "voo", grade: 1 } }], dur: "scene" }),
        A("Toque de Morfeu", 2, 2, "Teste Oposto de Espírito contra Espírito ou Mente do alvo: fica Adormecido pela Cena (ou até sofrer Dano).", { test: { attr: "espirito", vs: "mente", status: ["adormecido"] } })
      ],
      3: [
        A("Monstro do Pesadelo", 2, 4, "Cria pela Cena uma criatura (20 de Determinação, 2 Condições, Defesa 10 + Espírito, 2d6 de Dano Psíquico, ataca com seu Espírito no seu Turno, comandada com suas Ações). Escolha duas: Mortal (+1d6 Dano), Alado (Voo G1), Montaria (carrega você e um aliado), Aterrorizante (acerto deixa Assustado). Se for derrotada, você marca uma Condição."),
        A("Trauma Fantasma", 1, 4, "Após acertar um ataque, o alvo faz Teste Oposto de Mente ou Espírito contra seu Espírito ou fica Assustado até o início do próximo Turno dele.", { test: { attr: "espirito", vs: "mente", status: ["assustado"] } })
      ],
      4: [
        A("Caminhar nos Sonhos", 3, 6, "Uma vez por Edição, você e aliados Adjacentes viajam pelo mundo onírico e surgem em qualquer lugar do planeta onde haja alguém dormindo."),
        A("Geografia do Pesadelo", 1, 6, "Sua Zona vira Terreno Difícil para inimigos, que rolam Mente e Espírito com Desvantagem enquanto o Poder estiver ativo.")
      ],
      5: [A("A Realidade é um Sonho", 3, 8, "Uma vez por Edição, por 1 Rodada controla o Local: inimigos testam Espírito contra seu Espírito ou ficam Adormecidos; além disso, cura 2 Condições de alvos Próximos ou causa 2d6 de Dano Psíquico a todos os inimigos do Local. Depois seu Espírito cai a 0 até descansar e você marca uma Condição.", { test: { attr: "espirito", vs: "espirito", status: ["adormecido"], area: true }, selfCondition: 1 })]
    }
  }),

  power("visao-especial", "Visão Especial", "super", 3, {
    desc: "Sentidos Aprimorados (visão). Escolha um tipo: Raio X (vê através de paredes e estruturas), Térmica (calor corporal, rastros térmicos, distingue vivos de androides), Microscópica (análise forense e de circuitos) ou Noturna (enxerga no escuro). Ativar custa 1 de Determinação. +2 por Grau em Testes de Mente com a visão; o alcance cresce por Grau (Grau 5: o mundo inteiro).",
    choices: [{ key: "sense", label: "Tipo de Visão", options: ["Raio X", "Térmica", "Microscópica", "Noturna"] }],
    grades: { 1: [A("Ativar Visão Especial", 1, 1, "Recebe os benefícios da visão escolhida; +2 por Grau em Testes de Mente que a usem.", { mods: { "skill.senses": "2*@g" }, dur: "scene" })] }
  }),

  power("audicao-especial", "Audição Especial", "super", 2, {
    desc: "Sentidos Aprimorados (audição). Escolha: Audição Seletiva (isola sons; Vantagem para perceber detalhes e rastrear em ambiente barulhento), Sonar (mapeia a Zona por eco, detecta invisíveis mesmo cego), Percepção de Frequências (rádio, infra/ultrassom, estresse estrutural) ou Detecção de Mentiras (Vantagem para detectar mentiras ou coerção). Ativar custa 1 de Determinação; +2 por Grau em Testes de Mente com a audição.",
    choices: [{ key: "sense", label: "Tipo de Audição", options: ["Audição Seletiva", "Sonar", "Percepção de Frequências", "Detecção de Mentiras"] }],
    grades: { 1: [A("Ativar Audição Especial", 1, 1, "Recebe os benefícios da audição escolhida; +2 por Grau em Testes de Mente que a usem.", { dur: "scene" })] }
  }),

  power("olfato-especial", "Olfato Especial", "super", 2, {
    desc: "Sentidos Aprimorados (olfato). Escolha: Faro Rastreador (Vantagem para seguir um alvo cujo cheiro conhece), Análise Química (identifica compostos, venenos, gases), Percepção Empática (sente emoções; Vantagem para acalmar, intimidar ou ler intenções) ou Memória Olfativa (lembra o contexto de qualquer cheiro já memorizado). Ativar custa 1 de Determinação; +2 por Grau em Testes de Mente com o olfato.",
    choices: [{ key: "sense", label: "Tipo de Olfato", options: ["Faro Rastreador", "Análise Química", "Percepção Empática", "Memória Olfativa"] }],
    grades: { 1: [A("Ativar Olfato Especial", 1, 1, "Recebe os benefícios do olfato escolhido; +2 por Grau em Testes de Mente que o usem.", { dur: "scene" })] }
  }),

  power("simbiose-urbana", "Simbiose Urbana", "super", 4, {
    desc: "Conexão sobrenatural com a cidade como organismo vivo. Limitação Inerente: só funciona em ambientes urbanos; fora deles as Habilidades ficam Anuladas.",
    grades: {
      1: [
        A("Senhor do Concreto", "passiva", null, "Vantagem em Investigação e Acrobacia pelos telhados e becos; ataques desarmados usam o ambiente e rolam Dano com Vantagem."),
        A("Voz da Cidade", 1, 1, "O Editor responde a uma pergunta sobre o Local; a cidade aponta a resposta fisicamente.")
      ],
      2: [
        A("Poltergeist Urbano", 1, 2, "Ataque à Distância (até Afastado) com a infraestrutura da cidade; também abre cofres, baixa pontes ou bloqueia cruzamentos.", { attack: { range: "afastado", type: "fisico", attr: "espirito" } }),
        A("Restauração Urbana", 3, 4, "Uma vez por Edição, aumenta a Integridade da Cidade em até o Grau; marca uma Condição por nível restaurado.")
      ],
      3: [
        A("Gárgula Viva", 1, 4, "Pela Cena: RD 5, anda em paredes e tetos e cruza a Zona pelo solo com uma Ação de Movimento.", { mods: { rd: "5" }, dur: "scene" }),
        A("Alma da Cidade", 2, 4, "Ataque em Área contra inimigos Próximos com Dado de Dano um passo acima; Página Dupla: Atordoado. Os escombros dão Cobertura (+Grau na Defesa) à equipe na Rodada seguinte.", { attack: { range: "proximo", type: "fisico", attr: "espirito", step: 1, targets: "all", onCritStatus: ["atordoado"] } })
      ],
      4: [A("Reorganização Urbana", 2, 6, "Ergue muralhas com prédios e ruas: ignora completamente um Dano dirigido a você ou à cidade (inclusive de Área) e restaura 1 nível de Integridade.", { negate: true })],
      5: [A("Sistema Nervoso Central", 2, 8, "Pela Cena, onipresença urbana: a equipe se teletransporta por portas, você vê e ouve por qualquer câmera ou reflexo e pode derrubar redes elétricas e de segurança sem rolagem. Restaura um nível de Integridade.")]
    }
  }),

  power("tecnopatia", "Tecnopatia", "super", 5, {
    desc: "O fantasma na máquina: controla tecnologia, redes e circuitos como extensões do próprio sistema nervoso.",
    grades: {
      1: [
        A("Interface Neural", "passiva", null, "Conecta-se mentalmente a dispositivos mundanos Próximos; Vantagem em testes de Conhecimento (Tecnologia)."),
        A("Comando Remoto", 1, 1, "Controle básico de máquina simples: portas, câmeras, luzes, alarmes, acelerar ou frear um veículo.")
      ],
      2: [
        A("Sobrecarga", 1, 2, "Arma tecnológica/de energia fica inutilizável na próxima Rodada; contra androide ou exoesqueleto, Ataque usando Mente no lugar de Precisão, Dano Energético e Atordoado.", { attack: { range: "proximo", type: "energetico", attr: "mente", atkAttr: "mente", status: ["atordoado"] } }),
        A("Download Relâmpago", 1, 2, "Extrai dados de um servidor acessível: sucesso automático em Testes de Mente para buscar informações.")
      ],
      3: [
        A("Fantasma na Máquina", "passiva", null, "Indetectável por câmeras, sensores e drones."),
        A("Sequestro de I.A.", 2, 4, "Teste Oposto de Mente contra Mente de robô, drone ou veículo complexo: você decide uma das Ações do próximo Turno dele.", { test: { attr: "mente", vs: "mente" } })
      ],
      4: [
        A("Exército de Silício", 2, 6, "Pela Cena, escolha: Ofensiva Tecnológica (Vantagem em seus Ataques), Exército Protetor (você e aliados Próximos com RD = Grau) ou Máquinas de Resgate (Vantagem em Ações Heroicas).", { dur: "scene" }),
        A("Mente na Rede", "passiva", null, "Uma vez por Cena, se seu corpo marcar K.O., sua mente salta para um servidor ou robô e continua agindo (sem ações físicas) até o fim da Edição.")
      ],
      5: [A("Deus Ex Machina", 3, 8, "Uma vez por Cena, controla todas as máquinas, veículos e armas tecnológicas do Local. Ganha um Ponto de Roteiro que não engatilha o Dado de Crise.", { grantPR: 1 })]
    }
  }),

  power("teletransporte", "Teletransporte", "super", 5, {
    desc: "Dobra o espaço e viaja de um ponto a outro instantaneamente, ignorando barreiras.",
    grades: {
      1: [
        A("Noção Espacial", "passiva", null, "+Grau em Testes de Agilidade para mover-se e saltar e +Grau+1 na Defesa.", { mods: { defense: "@g+1" } }),
        A("Salto Tático", "ação de movimento", 1, "Teleporta para qualquer ponto visível em alcance Próximo, ignorando terreno e sem testes para alcançar vítimas em locais precários."),
        A("Dobra Espacial", 1, 1, "Teleporta-se Adjacente a um inimigo e faz um ataque corpo a corpo com Vantagem.", { attack: { melee: true, type: "fisico", attr: "potencia", advantage: true } })
      ],
      2: [
        A("Extração Rápida", 1, 2, "Leva um aliado, civil ou objeto (até uma moto) a um ponto Distante; inimigo resiste com Teste Oposto de Agilidade contra Potência ou Agilidade.", { test: { attr: "potencia", vs: "agilidade", note: "Levado a um ponto Distante." } }),
        A("Teletransporte Evasivo", "reacao", 2, "Bloqueio ou Esquiva com bônus igual ao Grau; se o ataque errar, reaparece em qualquer ponto Próximo.", { dodgeBonus: "@g" })
      ],
      3: [
        A("Salto Longo", 3, 4, "Teleporta-se para qualquer lugar do país já visto (mesmo por foto)."),
        A("Teletransporte de Resgate", 1, 4, "Em Cena de Resgate, leva muitos civis a uma Zona segura; marca uma Condição.", { selfCondition: 1 })
      ],
      4: [
        A("Teletransporte Global", 2, 6, "Você e o que carregar vão a qualquer coordenada da Terra."),
        A("Deslocamento Hostil", 2, 6, "Ataque com Armas Brancas: ao acertar, leva o inimigo ao alto e o solta; Dado de Dano um passo acima. Página Dupla: Caído e Atordoado.", { attack: { melee: true, type: "fisico", attr: "potencia", step: 1, onCritStatus: ["caido", "atordoado"] } })
      ],
      5: [A("Tubo de Passagem", 3, 8, "Portal até o fim da Cena para outros sistemas solares, luas ou estações, por onde passam equipes, multidões ou veículos.")]
    }
  }),

  power("telepatia", "Telepatia", "super", 4, {
    desc: "Projeta e recebe ondas mentais. Ao adquirir, escolha se o Dano é feito por Espírito ou Mente.",
    choices: [{ key: "dmgAttr", label: "Atributo de Dano", options: ["espirito", "mente"] }],
    grades: {
      1: [
        A("Leitura Mental", 1, 1, "Teste Oposto de Espírito ou Mente contra a Mente do alvo: o Editor revela emoção atual, próxima ação ou responde uma pergunta direta.", { test: { attr: "@dmgAttr", vs: "mente" } }),
        A("Elo Tático", "livre", 1, "Rede telepática com até Espírito aliados no Local pela Cena; permite Ajudar à distância em Ações Heroicas.", { dur: "scene" })
      ],
      2: [
        A("Golpe Psíquico", 1, 2, "Ataque à Distância com Mente no Dano; Dano Psíquico que ignora RD física. Página Dupla: Abalado por 1 Rodada.", { attack: { range: "proximo", type: "psiquico", attr: "mente", ignoreRD: "fisico", onCritStatus: ["abalado"] } }),
        A("Ilusão Psíquica", 1, 2, "Efeitos de Ilusionismo Grau 1 contra um alvo específico."),
        A("Localização Telepática", 1, 4, "Em Cena de Resgate, localiza instantaneamente um alvo no Local.")
      ],
      3: [
        A("Sondagem Profunda", "1 Cena", 4, "Contra alvo indefeso ou imobilizado: Teste Oposto de Espírito ou Mente contra Espírito para extrair informações complexas.", { test: { attr: "@dmgAttr", vs: "espirito" } }),
        A("Sugestão Hipnótica", 1, 4, "Teste Oposto de Espírito contra Mente de alvo Próximo: obedece a um comando simples não danoso até o fim do próximo Turno dele (Página Dupla: pela Cena).", { test: { attr: "espirito", vs: "mente" } })
      ],
      4: [
        A("Projeção Astral", 2, 6, "Forma astral invisível e intangível (imune a Dano Físico e Energético), voa e atravessa obstáculos, usando só Telepatia; seu corpo fica Vulnerável. Dura a Cena."),
        A("Barreira Psíquica", "reacao", 6, "Você e aliados próximos: +5 na Defesa e na RD contra ataques mentais e imunidade a Assustado e Confuso até o fim da Cena.")
      ],
      5: [A("Transmissão Global", 3, 8, "Uma vez por Edição, mensagem psíquica a uma metrópole ou continente: Ações Heroicas de evacuação e controle de multidão dos aliados contam como Página Dupla; aliados alvos perdem Status mentais e ganham Vantagem no próximo ataque.")]
    }
  }),

  power("telecinese", "Telecinese", "super", 4, {
    desc: "Converte impulsos mentais em força cinética.",
    grades: {
      1: [
        A("Manipulação Telecinética", "livre", 1, "Em alcance Próximo, usa Mente no lugar de Potência: ataques corpo a corpo e à distância com Mente (Dano Físico) ou mover pequenos objetos.", { attack: { range: "proximo", type: "fisico", attr: "mente" } }),
        A("Cirurgião Telecinético", 1, 1, "Rola Mente em vez de Precisão, com Vantagem, para desarmar bombas, destrancar portas ou operar terminais à distância.")
      ],
      2: [
        A("Prisão Cinética", 1, 2, "Teste Oposto de Espírito contra Potência ou Agilidade do alvo: Imobilizado por 1 Rodada.", { test: { attr: "espirito", vs: "potencia", status: ["imobilizado"] } }),
        A("Levitação", 1, 2, "Voo Grau 2 até o fim da Cena; em Ações Heroicas, levita toneladas usando Mente no lugar de Potência.", { grant: { power: "voo", grade: 2 }, dur: "scene" })
      ],
      3: [
        A("Muralha Telecinética", "reacao", 4, "Você ou aliado Próximo recebe RD igual à sua Mente contra o ataque.", { rdVs: "@attr.mente" }),
        A("Cúpula de Resgate", 3, 4, "Domo hermético e indestrutível para ameaças não combatentes, pela Cena enquanto mantiver o foco: segura prédios desabando, lava, tsunamis, gás, vácuo e radiação.")
      ],
      4: [A("Campo Telecinético", 1, 6, "Até o fim da Cena, RD igual ao Grau +1.", { mods: { rd: "@g+1" }, dur: "scene" })],
      5: [A("Ponto de Ruptura", 2, 8, "Inimigos Próximos sofrem o valor máximo do Dado de Dano + Mente, ignorando RD de armadura, são arremessados ao limite da Zona e ficam Caídos e Atordoados. Limpa perigos ambientais e destrói projéteis no ar.", { attack: { range: "proximo", type: "fisico", attr: "mente", maxDamage: true, autoHit: true, targets: "all", ignoreRD: "armor", status: ["caido", "atordoado"] } })]
    }
  }),

  power("mimetismo-animal", "Mimetismo Animal", "super", 3, {
    desc: "Canaliza o Vermelho, a força da vida animal. Ativa um número de Adaptações igual ao Grau, pagando 1 de Determinação por Adaptação; duram a Cena.",
    grades: {
      1: [
        A("Garras da Fera", 1, 1, "Adaptação: ataques desarmados cortantes/perfurantes com Dado de Dano um passo acima.", { mods: { "step.unarmed": "1" }, dur: "scene" }),
        A("Couro Reforçado", 1, 1, "Adaptação: +Grau na Defesa.", { mods: { defense: "@g" }, dur: "scene" }),
        A("Força do Urso", 1, 1, "Adaptação: +Grau em testes de Potência.", { mods: { "test.potencia": "@g" }, dur: "scene" }),
        A("Agilidade Felina", 1, 1, "Adaptação: +Grau em testes de Agilidade.", { mods: { "test.agilidade": "@g" }, dur: "scene" })
      ],
      2: [
        A("Asas da Águia", 1, 1, "Adaptação: Voo com Grau igual ao seu Grau neste Poder (máx. 4).", { grant: { power: "voo", grade: "min(@g,4)" }, dur: "scene" }),
        A("Sentidos de Predador", 1, 1, "Adaptação: Vantagem em testes de olfato ou visão.", { dur: "scene" })
      ],
      3: [
        A("Forma Aquática", 1, 1, "Adaptação: respira e se move livremente debaixo d'água.", { dur: "scene" }),
        A("Forma de Enxame", 1, 1, "Adaptação: vira um enxame, passa por pequenas aberturas e recebe RD 5 física, mas não ataca.", { mods: { "rd.fisico": "5" }, dur: "scene" })
      ],
      4: [A("Tamanho Colossal", 1, 1, "Adaptação: benefícios de Forma Gigante Grau 3.", { grant: { power: "forma-gigante", grade: 3 }, dur: "scene" })],
      5: [A("Biologia Alienígena", 1, 1, "Adaptação: replica, em Grau 2, Telecinese ou um Poder de manipulação elemental à sua escolha.", { dur: "scene" })]
    }
  }),

  power("pirocinese", "Pirocinese", "super", 5, {
    desc: "Cria e manipula fogo e calor. Dano Elemental; escolha Potência ou Espírito como Atributo de Dano.",
    choices: DMG_ATTR,
    grades: {
      1: [
        A("Disparo de Fogo", 1, 2, "Ataque à Distância (Próximo) com bônus no Ataque igual ao Grau; Dano Elemental.", { attack: { range: "proximo", type: "elemental", attr: "@dmgAttr", atk: "@g" } }),
        A("Cortina de Fumaça", 2, 2, "Até o fim do seu próximo Turno, Ataques à Distância e testes visuais contra você e aliados Próximos têm Desvantagem."),
        A("Reação Incandescente", "reacao", 2, "Ao ser atingido por ataque corpo a corpo ou desarmado, causa ao atacante Dano igual ao Grau.")
      ],
      2: [
        A("Onda de Calor", 2, 4, "Todos em alcance Próximo: Teste Oposto de Resistência contra seu Atributo de Dano ou ficam Lentos até o início do seu próximo Turno (aliados com Vantagem).", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["lento"], area: true } }),
        A("Arma Flamejante", 2, 4, "Cria uma arma branca de fogo até o fim da Cena: Dano Elemental e bônus de acerto igual ao Grau; conta como arma.", { attack: { melee: true, type: "elemental", attr: "potencia", atk: "@g", weapon: true } }),
        A("Aura que Aquece", 1, 2, "Em Cenas de Resgate, +Grau em Ações Heroicas para acalmar, confortar ou orientar civis até o fim da Cena.")
      ],
      3: [
        A("Esquentar as Coisas", "livre", "1 Condição", "Marque uma Condição: +Grau+1 em Potência, Resistência e Agilidade até o fim da Cena.", { costCondition: 1, mods: { "attr.potencia": "@g+1", "attr.resistencia": "@g+1", "attr.agilidade": "@g+1" }, dur: "scene" }),
        A("Impulso Flamejante", 1, 3, "Move-se por 2 Zonas com jatos de chamas.")
      ],
      4: [
        A("Rastreamento Térmico", 1, 4, "Localiza exatamente alvos vivos no Local (soterrados ou invisíveis)."),
        A("Bola de Fogo", 2, 4, "Ataque à Distância contra até Grau alvos Próximos; Dano = Dado de Dano sem Atributo. Contra Ameaça do Arquétipo Grupo: Vantagem no ataque e soma o Atributo.", { attack: { range: "proximo", type: "elemental", attr: null, targets: "@g" } })
      ],
      5: [A("Inferno", 3, 8, "Até o fim da Cena: no início do seu Turno todos os inimigos no Local sofrem seu Dado de Dano; controla qualquer incêndio do Local; anula efeitos de gelo e reduz Dano de gelo em dois passos.", { damageAll: "1d@dd" })]
    }
  }),

  power("radiocinese", "Radiocinese", "super", 5, {
    desc: "Manipula radiação ionizante: força devastadora, degradação celular e interferência eletrônica.",
    choices: DMG_ATTR,
    grades: {
      1: [
        A("Pulso Cherenkov", 1, 1, "Ataque à Distância (Próximo), Dano Energético com Potência ou Espírito. Página Dupla: Enfraquecido por 1 Rodada.", { attack: { range: "proximo", type: "energetico", attr: "@dmgAttr", onCritStatus: ["enfraquecido"] } }),
        A("Visão de Radiação", 1, 3, "Até o fim da Cena, Vantagem em testes visuais de Mente; uma vez por Cena localiza um alvo Próximo oculto ou invisível (exceto blindado com chumbo).", { dur: "scene" }),
        A("Aura Radioativa", 2, 3, "Até o início do seu próximo Turno, quem começar ou entrar em alcance Próximo faz Teste Oposto de Resistência contra seu Atributo de Dano ou fica Enfraquecido e sofre Grau+1 de Dano Energético que ignora RD.", { test: { attr: "@dmgAttr", vs: "resistencia", status: ["enfraquecido"], damage: "@g+1", area: true } })
      ],
      2: [
        A("Dreno de Meia-Vida", 2, 2, "Contra robô, exoesqueleto ou arma de alta tecnologia Próxima: Teste Oposto de Mente ou Potência contra Mente ou Resistência; o custo dos Poderes Tecnológicos do alvo sobe Grau+1 até o fim do próximo Turno dele.", { test: { attr: "mente", vs: "mente" } }),
        A("Vanguarda Atômica", "reacao", 3, "Bloqueio com bônus Grau+1; atacantes corpo a corpo testam Resistência contra seu Atributo de Dano ou ficam Cegos.", { blockBonus: "@g+1" }),
        A("Zona de Risco", 1, 2, "Área Próxima vira Terreno Difícil por 2 Rodadas; inimigos que entram ou começam o Turno nela sofrem seu Dado de Dano e ficam Abalados.")
      ],
      3: [
        A("Propulsão Ionizante", "passiva", null, "Recebe Voo Grau 2.", { grant: { power: "voo", grade: 2 } }),
        A("Torrente de Raios Gama", 2, 4, "Linha até Afastado: até Grau alvos fazem Teste Oposto de Resistência contra sua Potência; quem falhar sofre seu Dado de Dano Energético ignorando RD.", { test: { attr: "potencia", vs: "resistencia", damage: "1d@dd", area: true } })
      ],
      4: [
        A("Sobrecarga de Massa Crítica", 1, 6, "Ataque à Distância (Afastado) com Precisão contra arma de energia ou traje tecnológico: o portador sofre Dano dobrado, o sistema fica desativado pela Cena e alvos Adjacentes ficam Caídos.", { attack: { range: "afastado", type: "energetico", attr: "@dmgAttr", diceMult: 2 } }),
        A("Absorção Radioativa", 1, 6, "Próximo a fonte de radiação: +Grau+1 em Potência, Agilidade ou Resistência.")
      ],
      5: [A("Singularidade de Fusão", 3, 8, "Uma vez por Edição: frita todos os eletrônicos mundanos do Local (inimigos cibernéticos ficam Atordoados por 1 Rodada) e irradia o Local pela Cena, deixando todos os inimigos Envoltos e Enfraquecidos.")]
    }
  }),

  power("projecao-espiritual", "Projeção Espiritual", "super", 5, {
    desc: "Estende a consciência a outras pessoas: sente pelos sentidos delas, influencia emoções e, nos Graus altos, possui seus corpos. Atributo principal: Espírito.",
    grades: {
      1: [
        A("Sexto Sentido", "passiva", null, "Percebe espíritos, entidades astrais e seres intangíveis/invisíveis sobrenaturais em alcance Próximo; Vantagem para detectar possessões e presenças sobrenaturais."),
        A("Elo Espiritual", 1, 1, "Projeta-se em alvo Próximo e vivencia seus sentidos (sem controlá-lo); você tem Desvantagem nos seus Testes enquanto ativo. Alvo desconfiado faz Teste Difícil de Espírito para perceber e pode expulsá-lo com Teste Oposto. Termina se o alvo mudar de Local ou se você ficar K.O./Atordoado.", { ward: { attr: ["espirito", "mente"], vs: "espirito", needTarget: true, disadvantage: true, endOnStun: true, endOnWin: true, check: { attr: "espirito", tension: "dificil", label: "Perceber o elo (Teste Difícil de Espírito)", win: "Com sucesso, sente a presença e pode tentar expulsá-la nos Turnos seguintes." }, action: "Expulsar (1 Ação)", win: "Expulsa o intruso, que não pode reentrar neste alvo pelo resto da Cena.", lose: "Não consegue expulsar o intruso.", text: "Vivencia os sentidos do alvo, sem controlá-lo. Termina se o alvo mudar de Local." } })
      ],
      2: [
        A("Impulso Empático", 1, 2, "Com Elo ativo, transmite uma emoção simples: o alvo faz Teste Desafiador de Espírito ou tem Desvantagem no próximo Teste contrário à emoção.", { test: { tension: "desafiador", vs: "espirito" } }),
        A("Elo Persistente", "passiva", null, "O Elo só se desfaz se o alvo passar de alcance Afastado.")
      ],
      3: [
        A("Usurpar", 2, 4, "Com Elo ativo, Teste Oposto de Espírito contra Espírito ou Mente: direciona a próxima ação física de 1 Ação do hospedeiro (usa o menor Potência/Agilidade/Precisão/Tier). O hospedeiro disputa a cada Rodada; três vitórias dele quebram o Elo.", { test: { attr: "espirito", vs: "mente" } }),
        A("Memória Muscular", "passiva", null, "Durante Usurpar, usa Potência, Agilidade, Precisão e Tier do hospedeiro se maiores, e suas perícias físicas.")
      ],
      4: [
        A("No Banco do Motorista", 2, 6, "Com Usurpar ativo, Teste Oposto de Espírito: suprime totalmente o hospedeiro pela Cena (usa as Habilidades dele que não dependam da mente). Falha: é expulso. Dano e Condições do hospedeiro também o afetam.", { test: { attr: "espirito", vs: "mente" } }),
        A("Vade Retro", 1, 6, "Contra alvo possuído: Teste Oposto de Espírito contra o Espírito da entidade para expulsá-la.", { test: { attr: "espirito", vs: "espirito" } })
      ],
      5: [
        A("Domínio Absoluto", 3, 8, "Uma vez por Edição, possessão total de alvo em alcance Afastado sem Elo prévio (Teste Oposto de Espírito). Falha: o alvo fica imune pela Cena e você marca uma Condição.", { test: { attr: "espirito", vs: "mente" } }),
        A("Espírito Errante", "livre", null, "Ao sair de um hospedeiro, faz Elo Espiritual em novo alvo Próximo sem custo.")
      ]
    }
  }),

  power("regeneracao", "Regeneração", "super", 6, {
    desc: "Recupera ferimentos, regenera membros e revitaliza-se à beira da morte.",
    grades: {
      1: [A("Regeneração Básica", "passiva", null, "No começo de cada Rodada recupera Determinação igual ao Grau +1.", { regen: "@g+1" })],
      2: [A("Metabolismo Purgante", "passiva", null, "Venenos e doenças não mágicos são curados ao fim da sua próxima Rodada.")],
      3: [A("Reconstrução Anatômica", 1, 3, "Uma vez por Cena, remove uma Condição (até Ferido); regenera membros ao longo de um Interlúdio.", { clearCondition: 1 })],
      4: [A("Resiliência Absoluta", "passiva", null, "Status negativos impostos a você duram no máximo até o fim do seu próximo Turno.")],
      5: [A("Quase Imortal", "passiva", null, "Uma vez por Edição, ao marcar K.O., no início do próximo Turno remove todas as Condições até Ferido e recupera metade da Determinação máxima (não se desintegrado). Também expurga doenças mágicas.")]
    }
  }),

  power("restauracao", "Restauração", "super", 5, {
    desc: "Manipula a energia vital: fecha ferimentos, purga toxinas e renova a força de vontade dos aliados.",
    grades: {
      1: [A("Estabilizar", 1, 1, "Aliado Adjacente recupera Determinação igual ao Dado de Dano + Espírito ou Mente.", { heal: "1d@dd+max(@attr.espirito,@attr.mente)", target: "ally" })],
      2: [A("Purificar", 1, 2, "Remove de um aliado Enfraquecido, Atordoado ou Cego (de origem química ou biológica).")],
      3: [A("Sopro da Vida", 2, 4, "Em Cenas de Resgate, cura todos os civis Próximos.")],
      4: [A("Recuperação Completa", 2, 6, "Uma vez por Cena, aliado remove até dois Status negativos e recupera metade da Determinação máxima; cura ferimentos incapacitantes.", { target: "ally" })],
      5: [A("Milagre", 3, 8, "Uma vez por Edição, salva um personagem à beira da morte (mesmo após K.O.) ou cura uma maldição cósmica/mágica tida como incurável.")]
    }
  }),

  power("hiperosmia", "Hiperosmia", "super", 3, {
    desc: "Percebe a realidade por uma rede de odores: luta no escuro, analisa o ar quimicamente e lê intenções.",
    grades: {
      1: [
        A("Rastreador Supremo", "passiva", null, "Vantagem em Investigação e Sobrevivência para rastrear; nunca se perde em Local já cheirado."),
        A("Análise Bioquímica", 1, 1, "Identifica a composição de qualquer coisa Próxima (venenos, gás, pólvora, mentira pelo suor); Vantagem na próxima interação social com o alvo.")
      ],
      2: [
        A("Visão Olfativa", "passiva", null, "Imune a Cego; sem Desvantagem contra alvos Invisíveis ou camuflados.", { immune: ["cego"] }),
        A("Radar de Adrenalina", 1, 2, "Seu próximo ataque contra o alvo causa +1 Dado de Dano.", { nextAttack: { dice: 1 } }),
        A("Faro para Problema", 2, 3, "Em Cenas de Resgate, a equipe obtém Sucesso Automático na Ação Heroica de localizar vítimas soterradas.")
      ],
      3: [
        A("Antecipação Olfativa", "reacao", 4, "+Grau na Defesa contra um ataque; se errar, Vantagem no seu próximo ataque contra esse oponente.", { dodgeBonus: "@g" }),
        A("Banco de Dados Olfativo", "passiva", null, "Reconhece a verdadeira identidade de quem já cheirou, ignorando disfarces, metamorfoses e ilusões.")
      ],
      4: [A("Sinto o Cheiro da Fraqueza!", 1, 6, "Seu próximo ataque contra o alvo, se acertar, impõe Enfraquecido.", { nextAttack: { status: ["enfraquecido"] } })],
      5: [A("O Cheiro do Mundo", 3, 8, "Uma vez por Edição, rastreia qualquer indivíduo, relíquia ou fonte de radiação no planeta; o Editor dá as coordenadas exatas.")]
    }
  }),

  power("supersopro", "Supersopro", "super", 4, {
    desc: "Rajadas poderosas de sopro: vendavais e ar congelante.",
    grades: {
      1: [A("Fôlego Inesgotável", 1, 1, "Teste Oposto de Potência contra Resistência ou Agilidade de alvo Próximo: empurrado uma categoria de alcance. Vantagem para apagar incêndios e dispersar gases; imune a asfixia e gases.", { test: { attr: "potencia", vs: "resistencia" } })],
      2: [A("Vento de Furacão", 1, 2, "Cone/linha até Afastado: inimigos fazem Teste Oposto de Resistência contra sua Potência ou ficam Caídos. Como Reação, amortece a queda de alguém.", { test: { attr: "potencia", vs: "resistencia", status: ["caido"], area: true } })],
      3: [A("Sopro Congelante", 1, 4, "Ataque à Distância em Área (cone até Afastado), Dano Elemental com Potência ou Espírito; atingidos testam Resistência contra sua Potência ou ficam Congelados até gastar uma Ação para se libertar.", { attack: { range: "afastado", type: "elemental", attr: "potencia", targets: "all", save: { attr: "potencia", vs: "resistencia", status: ["congelado"] } } })],
      4: [A("Inalação Poderosa", 1, 4, "Puxa até 3 inimigos em alcance Afastado para Adjacente; ou inala uma nuvem tóxica do Local inteiro e a armazena por uma Cena.")],
      5: [A("Sopro Cataclísmico", 3, 8, "Uma vez por Edição: Congelamento Total (Local vira Terreno Difícil; inimigos testam Agilidade contra sua Potência ou ficam Imobilizados até vencer Teste Difícil de Potência) ou Tempestade de Vento (por 1 Rodada nenhum projétil atravessa e inimigos que se aproximam são lançados para fora do Local).", { test: { attr: "potencia", vs: "agilidade", status: ["imobilizado"], area: true } })]
    }
  }),

  power("toxinas", "Toxinas", "super", 4, {
    desc: "Reator químico vivo: ácidos, venenos e gases.",
    grades: {
      1: [
        A("Toque Ácido", 1, 1, "Ataque corpo a corpo de Dano Físico ou Elemental; o alvo testa Resistência contra sua Potência ou fica Envolto por 1 Rodada.", { attack: { melee: true, type: "elemental", attr: "potencia", save: { attr: "potencia", vs: "resistencia", status: ["envolto"] } } }),
        A("Retaliação Venenosa", "passiva", null, "Quem o acerta corpo a corpo sofre 2 de Dano Elemental.")
      ],
      2: [A("Véu do Miasma", 2, 2, "Alvos Próximos testam Resistência contra seu Espírito; quem falhar sofre seu Dado de Dano e fica Enfraquecido.", { test: { attr: "espirito", vs: "resistencia", status: ["enfraquecido"], damage: "1d@dd", area: true } })],
      3: [A("Jato Corrosivo", 1, 4, "Ataque à Distância (Afastado) que ignora RD física e de armadura.", { attack: { range: "afastado", type: "elemental", attr: "potencia", ignoreRD: "fisico" } })],
      4: [A("Picada Paralisante", 1, 6, "Ataque corpo a corpo ou à distância; ao acertar, Teste Oposto de Resistência contra seu Espírito ou fica Imobilizado e Atordoado por 1 Rodada.", { attack: { range: "proximo", type: "elemental", attr: "potencia", save: { attr: "espirito", vs: "resistencia", status: ["imobilizado", "atordoado"] } } })],
      5: [A("Desastre Químico", 3, 8, "Uma vez por Edição, causa o valor máximo do Dado de Dano a cada alvo no Local, ignorando RD; pelo resto da Cena, quem começa o Turno no Local fica Envolto.", { attack: { range: "local", type: "elemental", attr: null, maxDamage: true, autoHit: true, targets: "all", ignoreRD: "all" } })]
    }
  })
];
