import { power, A } from "./helpers.mjs";

// Artefatos: obtidos pelo Traço Portador ou por uma Origem. Concedem poderes enquanto portados; desarmado, perde tudo.
// Sintonia: o Portador usa sem testes; outros precisam de Teste Impossível de Espírito.
// Desarme: só em Página Dupla sofrida ou K.O.; a ação Desarmar tem Desvantagem contra o Portador.
const RULES = "Artefato: só funciona enquanto portado (desarmado, perde os poderes). Sintonia: o Portador usa tudo sem testes; qualquer outro precisa de Teste Impossível de Espírito. Desarme: o Portador só pode ser desarmado ao sofrer Página Dupla ou marcar K.O., e Desarmar tem Desvantagem contra ele. Os poderes mantêm os custos normais de Determinação.";

const g = (key) => ({ power: key, grade: "@g" });

const CONSTRUCT_TRAITS = "Construtos: 2 de Determinação + 1 Ação para criar, +1 por característica, +1 por Rodada ativo. Máximo de características = Grau. O construto usa sua jogada de Ataque, tem metade da sua Defesa e 1 Caixa de Condição; você usa suas Ações para atacar, mover ou usá-lo.\nCaracterísticas: Arma (conta como arma), Armadura (RD = Grau), Autômato (segue ordem simples), Encarcerador (prende 2×Grau alvos; 10×Grau capangas/civis), Ferramenta (+2×Grau fora de combate), Gigante (Grau×5 metros), Móvel (carrega 2×Grau pessoas), Parrudo (RD = Grau), Perigoso (+Grau no Dano).";

/** Características de Construto: [chave, nome, efeito, mods aplicados ao criador enquanto o construto existe]. */
const CONSTRUCT_BASE = [
  ["arma", "Arma", "O construto é uma arma branca (espada, bastão, luvas de boxe…) e conta como arma para Poderes e Traços."],
  ["armadura", "Armadura", "Veste o criador: +Grau na RD.", { rd: "@g" }],
  ["automato", "Autômato", "Age sozinho seguindo uma ordem simples (proteja, procure, conserte…)."],
  ["encarcerador", "Encarcerador", "Prende até 2×Grau alvos (10×Grau capangas ou civis)."],
  ["ferramenta", "Ferramenta", "Ferramenta (picareta, chave inglesa…): +2×Grau em usos fora de combate."],
  ["gigante", "Gigante", "Tem Grau×5 metros."],
  ["movel", "Móvel", "Plataforma ou veículo: carrega 2×Grau pessoas."],
  ["parrudo", "Parrudo", "O construto tem RD igual ao Grau."],
  ["perigoso", "Perigoso", "+Grau no Dano dos ataques com o construto."]
];
const construct = (unique) => ({ construct: { traits: CONSTRUCT_BASE, unique } });
const CONSTRUCT_ATTACK = A("Atacar com o Construto", 1, 0, "Usa sua Ação para atacar com o construto ativo (jogada de Ataque do criador, Dano Energético com Espírito; +Grau no Dano se for Perigoso). O construto tem metade da sua Defesa e 1 Caixa de Condição.", { constructAttack: true, attack: { range: "proximo", type: "energetico", attr: "espirito" } });

export default [
  power("ampulheta-do-homem-hora", "Ampulheta do Homem-Hora", "artefato", 10, {
    desc: "Ampulheta com Miraclo que concede poderes de semideus por pouco tempo.\n\n" + RULES,
    grades: {
      1: [
        A("A Hora Dourada", 1, null, "Pelo resto da Cena, Superforça, Resistência Aprimorada e Velocidade Sobre-Humana com Grau igual ao Artefato.", { grants: [g("superforca"), g("resistencia-aprimorada"), g("velocidade-sobre-humana")], dur: "scene" }),
        A("Resiliência Cronal", "passiva", null, "Com a Hora Dourada ativa: +2 na Defesa e imunidade a Lento e Enfraquecido.", { mods: { defense: "2" }, immune: ["lento", "enfraquecido"] }),
        A("O Colapso dos Sessenta Minutos", "passiva", null, "Limitação Inerente: ao fim da Cena de uso, os poderes caem a 0, sua Determinação vai a 1 e você marca Cansado e Ferido. Só pode reativar na próxima Edição.")
      ]
    }
  }),

  power("anel-lanterna-verde", "Anel do Lanterna Verde", "artefato", 12, {
    desc: "Arma dos Guardiões de Oa: construtos movidos a força de vontade. O portador entra para a Tropa e recebe as Limitações O Dever Chama, Bateria (perde os poderes do Anel sem Determinação) e Força Letal (perde os poderes se causar Dano Letal).\n\n" + CONSTRUCT_TRAITS + "\nCaracterísticas Únicas (exigem Conhecimento): Armamento Pesado (Estratégia), Construção Civil (Acadêmico: Arquitetura; 8 de Determinação mantém por um dia), Veículo (Engenharia), Tecnológico (Tecnologia), Aparato Cirúrgico (Medicina; uma Cena de cuidados recupera metade do Grau em Condições e remove um Status).\n\n" + RULES,
    limitations: ["o-dever-chama", "bateria", "forca-letal"],
    constructs: true,
    grades: {
      1: [
        A("Voo", "livre", 1, "Voo com Grau igual ao do Anel até o fim da Cena.", { grant: g("voo"), dur: "scene" }),
        A("Linguagem Universal", "passiva", null, "Compreende qualquer língua conhecida do universo."),
        A("Banco de Dados", "livre", 3, "Até três perguntas ao Editor sobre uma espécie, planeta, indivíduo ou fato histórico."),
        A("Disparo de Energia", 1, "@g", "Ataque à Distância (Próximo) com bônus igual ao Grau, Dano Energético com Espírito. Custa Determinação igual ao Grau.", { costFormula: "@g", attack: { range: "proximo", type: "energetico", attr: "espirito", atk: "@g" } }),
        A("Criar Construto", 1, 2, "Cria um construto com até Grau características: 2 de Determinação + 1 por característica, e 1 por Rodada para mantê-lo ativo.", construct([
          ["armamento-pesado", "Armamento Pesado", "Recria armamento especializado (ex.: fuzil de precisão); conta como arma para Treinamento Marcial e Traços.", null, "estrategia"],
          ["construcao-civil", "Construção Civil", "Uma construção completa (casa, prédio, torre); com 8 de Determinação dura um dia inteiro e serve para repouso.", null, "academico"],
          ["veiculo", "Veículo", "Um veículo completo e funcional.", null, "engenharia"],
          ["tecnologico", "Tecnológico", "Replica a função de um aparelho tecnológico.", null, "tecnologia"],
          ["aparato-cirurgico", "Aparato Cirúrgico", "Uma Cena de cuidados recupera metade do Grau em Condições e remove um Status.", null, "medicina"]
        ])),
        CONSTRUCT_ATTACK
      ]
    }
  }),

  power("anel-lanterna-violeta", "Anel da Lanterna Violeta", "artefato", 12, {
    desc: "Anel das Zamaronas movido pelo Amor (requisito: capacidade de amar ou vínculo profundo). O portador entra para as Safiras Estrela e recebe as Limitações Bateria e Volatilidade Emocional.\n\n" + CONSTRUCT_TRAITS + "\nRegra do Espectro: construtos com Armadura ou Parrudo protegendo inocentes, entes queridos ou aliados ganham RD extra igual ao Grau. Estilhaços Afiados: construtos com Arma ou Perigoso impõem Sangramento ao acertar.\nCaracterísticas Únicas: Aprisionamento Cristalino (Psicologia; Teste Oposto de Resistência contra Espírito → Imobilizado e Atordoado num cristal com RD 10; Libertar-se com Potência), Ligação do Coração (Psicologia; ancora o alvo em alcance Próximo e Lento, ou intercepta metade do Dano de um aliado ligado), Farol do Amor Verdadeiro (Estratégia; 4 de Determinação: localiza e teleporta até alguém amado), Preservação Harmônica (Estratégia; Ações Heroicas de Espírito em Resgate viram Página Dupla e reduz o Relógio do Juízo Final ou restaura Integridade).\n\n" + RULES,
    limitations: ["bateria", "volatilidade-emocional"],
    constructs: true,
    grades: {
      1: [
        A("Voo", "livre", 1, "Voo com Grau igual ao do Anel até o fim da Cena.", { grant: g("voo"), dur: "scene" }),
        A("Linguagem Universal", "passiva", null, "Compreende qualquer língua conhecida."),
        A("Ler o Coração", "livre", 3, "Até três perguntas sobre os sentimentos e lealdades de um alvo; Vantagem em Testes de Mente ou Espírito contra ele depois."),
        A("Descarga Energética", 1, "@g", "Ataque à Distância com bônus igual ao Grau, Dano Energético ou Psíquico. Página Dupla: Abalado por 1 Rodada.", { costFormula: "@g", attack: { range: "proximo", type: "energetico", attr: "espirito", atk: "@g", onCritStatus: ["abalado"] } }),
        A("Criar Construto", 1, 2, "Cria um construto com até Grau características: 2 de Determinação + 1 por característica, e 1 por Rodada para mantê-lo ativo. Com Armadura ou Parrudo protegendo outros, +Grau de RD; com Arma ou Perigoso, impõe Sangramento ao acertar.", construct([
          ["aprisionamento-cristalino", "Aprisionamento Cristalino", "Teste Oposto de Resistência contra seu Espírito: o alvo fica Imobilizado e Atordoado num cristal com RD 10 (libertar-se com Potência).", null, "psicologia"],
          ["ligacao-do-coracao", "Ligação do Coração", "Ancora um alvo Próximo (Lento) ou intercepta metade do Dano de um aliado ligado.", null, "psicologia"],
          ["farol-do-amor", "Farol do Amor Verdadeiro", "4 de Determinação: localiza e teleporta até alguém amado.", null, "estrategia"],
          ["preservacao-harmonica", "Preservação Harmônica", "Ações Heroicas de Espírito em Resgate viram Página Dupla; reduz o Relógio do Juízo Final ou restaura Integridade.", null, "estrategia"]
        ])),
        CONSTRUCT_ATTACK
      ]
    }
  }),

  power("armadura-egide", "Armadura Égide", "artefato", 12, {
    desc: "Armadura cósmica inquebrável que absorve forças apocalípticas para proteger os vulneráveis.\n\n" + RULES,
    armor: true,
    grades: {
      1: [
        A("Impenetrável", "passiva", null, "Resistência Aprimorada, Campo de Força e Invulnerabilidade com Grau igual ao do Artefato.", { grants: [g("resistencia-aprimorada"), g("campo-de-forca"), g("invulnerabilidade")] }),
        A("Ressonador Defletor", "passiva", null, "+Grau na RD.", { mods: { rd: "@g" } }),
        A("Âncora Cinética", "reacao", 2, "Ao Bloquear: imune a movimento forçado, arremesso e Caído até o início do seu próximo Turno.")
      ]
    }
  }),

  power("braceletes-da-submissao", "Braceletes da Submissão", "artefato", 5, {
    desc: "Braceletes das Amazonas (requisito: Amazona).\n\n" + RULES,
    prereq: { origin: "amazona" },
    grades: {
      1: [
        A("Defletir", "reacao", 2, "Requer Velocidade Sobre-Humana. Uma vez por Rodada, contra Ataque à Distância: +2×Tier+1 na Defesa.", { dodgeBonus: "2*@t+1", requires: "velocidade-sobre-humana" }),
        A("Onda de Choque", 1, 3, "Requer Superforça. Alvos Adjacentes fazem Teste Oposto de Resistência contra sua Potência ou sofrem seu Dado de Dano e ficam Caídos.", { requires: "superforca", test: { attr: "potencia", vs: "resistencia", status: ["caido"], damage: "1d@dd", area: true } })
      ]
    }
  }),

  power("cajado-cosmico", "Cajado Cósmico", "artefato", 12, {
    desc: "Armazena energia estelar: gravidade, rajadas e voo.\n\n" + RULES,
    grades: { 1: [A("Poderes do Cajado", "passiva", null, "Campo de Força, Disparo Energético, Manipulação de Gravidade, Resistência Aprimorada e Voo com Grau igual ao do Artefato.", { grants: [g("campo-de-forca"), g("disparo-energetico"), g("manipulacao-de-gravidade"), g("resistencia-aprimorada"), g("voo")] })] }
  }),

  power("espada-ceifadora-de-almas", "Espada Ceifadora de Almas", "artefato", 12, {
    desc: "Katana amaldiçoada que aprisiona a alma das vítimas.\n\n" + RULES,
    grades: {
      1: [
        A("Lâmina Ceifadora", "passiva", null, "Cada Grau concede 1 Grau em Armas Brancas e Projeção Espiritual.", { grants: [g("armas-brancas"), g("projecao-espiritual")] }),
        A("Colheita Neural", "passiva", null, "Ao deixar um Vilão ou Capanga K.O. com a espada, copia um Conhecimento ou Traço Simples dele até o fim da Edição."),
        A("Guarda Espectral", "passiva", null, "Com a espada desembainhada: +2 na Iniciativa e na Defesa.", { mods: { initiative: "2", defense: "2" } })
      ]
    }
  }),

  power("elmo-do-destino", "Elmo do Destino", "artefato", 12, {
    desc: "Abriga Nabu, um Senhor da Ordem; o portador corre o risco de ser dominado.\n\n" + RULES,
    grades: {
      1: [
        A("Conhecimento Mágico", "passiva", null, "Recebe o Conhecimento Ocultismo.", { grantKnowledge: "ocultismo" }),
        A("Magia do Destino", "passiva", null, "Cada Grau concede 1 Grau em uma Tradição Mágica (geralmente Feitiçaria). Quem já usa Magia desbloqueia todos os Graus de Magia.", { grant: g("feiticaria") }),
        A("Voo", "passiva", null, "Voo com Grau igual ao do Artefato.", { grant: g("voo") }),
        A("Conselho de Nabu", "livre", null, "Uma vez por Edição, pede conselho a Nabu (o Editor responde em enigmas)."),
        A("Perda de Controle", "passiva", null, "Até Grau vezes por Edição, ao obter Corte Editorial, Nabu assume o personagem até o fim da Cena.")
      ]
    }
  }),

  power("laco-da-verdade", "Laço da Verdade", "artefato", 12, {
    desc: "Laço inquebrável forjado por Hefesto (requisito: Amazona). Arma branca de alcance Próximo; não pode ser destruído.\n\n" + RULES,
    prereq: { origin: "amazona" },
    grades: {
      1: [
        A("Ataque com o Laço", 1, null, "Ataque corpo a corpo (Próximo); ao acertar, Teste Oposto de Agilidade contra sua Precisão ou Imobilizado até o fim do próximo Turno dele.", { attack: { melee: true, reach: "proximo", type: "fisico", attr: "potencia", save: { attr: "precisao", vs: "agilidade", status: ["imobilizado"] } } }),
        A("Compreensão da Alma", "passiva", null, "Comunica-se fluentemente com quem toca o Laço."),
        A("Revelar a Verdade", "passiva", null, "Quem é tocado pelo Laço responde com a verdade a até Grau perguntas.")
      ],
      2: [A("Ordem de Contenção", 1, null, "Alvo Imobilizado pelo Laço realiza uma Ação básica ordenada que não contrarie sua natureza.")],
      3: [
        A("Liberte-se!", 1, null, "Teste de Ataque com o Laço contra a Defesa de quem tem um Status negativo: se acertar, remove o Status."),
        A("Laço Protetor", "passiva", null, "+Grau no Bloqueio.", { mods: { block: "@g" } })
      ],
      4: [A("Revelação da Verdade", "passiva", null, "Até o fim da Cena, acertos com o Laço dissipam ilusões e invisibilidade.")],
      5: [A("Domínio da Alma", "livre", null, "Uma vez por Saga: um alvo preso fica Vulnerável, ou um aliado tocado recupera toda a Determinação e desmarca todas as Condições.")]
    }
  }),

  power("garra-de-horus", "Garra de Hórus", "artefato", 12, {
    desc: "Manopla de Metal Enésimo alinhada ao núcleo magnético da Terra.\n\n" + RULES,
    grades: {
      1: [
        A("O Peso do Mundo", "passiva", null, "Invulnerabilidade, Magnetismo e Superforça com Grau igual ao do Artefato.", { grants: [g("invulnerabilidade"), g("magnetismo"), g("superforca")] }),
        A("Feita de Metal Enésimo", "passiva", null, "Voo G1; se já tiver Voo de outra fonte, +1 Grau.", { grant: { power: "voo", grade: 1 } }),
        A("Golpe do Núcleo", 1, null, "Uma vez por Edição, ataque corpo a corpo com Potência e Vantagem: dobro do Dado de Dano, ignora RD; alvo de Tier menor marca K.O. Você marca uma Condição.", { attack: { melee: true, type: "fisico", attr: "potencia", advantage: true, diceMult: 2, ignoreRD: "all" }, selfCondition: 1 })
      ]
    }
  }),

  power("lanca-do-destino", "Lança do Destino", "artefato", 15, {
    desc: "Relíquia capaz de derrotar deuses e dominar metahumanos, mas amaldiçoada.\n\n" + RULES,
    grades: {
      1: [
        A("Lâmina Matadora de Deuses", "passiva", null, "Cada Grau concede 1 Grau em Feitiçaria e Armas Brancas. Ataques com a lança causam Dano Mágico e ignoram barreiras místicas, campos de força e invulnerabilidades espirituais.", { grants: [g("feiticaria"), g("armas-brancas")] }),
        A("Dominação Metahumana", 2, 4, "Alvo com metagene ou Poder Mágico faz Teste Oposto de Espírito ou fica sob seu controle por 1 Rodada (ataques comuns ou movimento).", { test: { attr: "espirito", vs: "espirito" } }),
        A("A Mácula da Loucura", "passiva", null, "Ao obter Página Dupla com a lança ou usar Ponto de Roteiro num Teste com ela, Teste de Mente contra 20 + Grau; falha: o Editor controla o herói até o fim da Cena.")
      ]
    }
  }),

  power("livro-do-destino", "Livro do Destino", "artefato", 12, {
    desc: "Livro acorrentado à realidade que contém tudo o que existiu, existe e existirá.\n\n" + RULES,
    grades: {
      1: [
        A("Conhecer a Própria Morte", "passiva", null, "Imune a Assustado; Vantagem em Testes de Resistência para sobreviver a ataques que o deixariam K.O.", { immune: ["assustado"] }),
        A("Roteiro do Destino", "passiva", null, "Cada Grau concede 1 Grau em Precognição e as Habilidades Percepção Acelerada, Revisão de Evento e Ficou no Passado (Manipulação Cronal) no mesmo Grau.", { grant: g("precognicao") }),
        A("Onisciência Crônica", "livre", 3, "Até três perguntas sinceras sobre uma pessoa, Local oculto ou anomalia histórica."),
        A("A Linha Acorrentada", "passiva", null, "Só pode ser desarmado se você estiver K.O.; Desvantagem em Agilidade para furtividade e acrobacias.")
      ]
    }
  }),

  power("anel-coracao-estelar", "Anel do Coração Estelar", "artefato", 12, {
    desc: "Anel de energia mística esmeralda.\n\n" + RULES,
    grades: {
      1: [
        A("Disparo Esmeralda", 1, 1, "Ataque à Distância com Espírito (longo alcance), Dano Mágico/Energético.", { attack: { range: "afastado", type: "magico", attr: "espirito", atkAttr: "espirito" } }),
        A("Imunidade a Metal", "passiva", null, "Imune a Dano físico de balas, estilhaços e lâminas de aço mundanas.")
      ],
      2: [
        A("Construções de Luz Sólida", 1, 2, "Objeto sólido até o fim da Cena: Vantagem em testes físicos ou Imobilizado (Espírito contra Agilidade).", { test: { attr: "espirito", vs: "agilidade", status: ["imobilizado"] } }),
        A("Escudo Supremo", "reacao", 2, "Soma Espírito à Defesa contra um ataque.", { dodgeBonus: "@attr.espirito" })
      ],
      3: [A("Faseamento", 1, 4, "Intangível: atravessa paredes e ignora ataques físicos, mas não ataca.")],
      4: [A("Projeções Massivas", 2, 6, "Construção maciça varre o Local: ataca todos os inimigos ou interage com todos os civis.", { attack: { range: "local", type: "energetico", attr: "espirito", targets: "all" } })],
      5: [A("Portal da Realidade", 3, 8, "Uma vez por Edição, viaja até 24 h no passado ou futuro ou altera maciçamente a realidade local; recebe um Ponto de Roteiro para usar imediatamente.")]
    }
  }),

  power("tridente-de-poseidon", "Tridente de Poseidon", "artefato", 10, {
    desc: "Arma mítica de soberania sobre os mares.\n\n" + RULES,
    grades: {
      1: [
        A("Soberano dos Mares", "passiva", null, "Aquamancia, Armas Brancas e Empatia Animal com Grau igual ao do Artefato.", { grants: [g("aquamancia"), g("armas-brancas"), g("empatia-animal")] }),
        A("Elo com as Profundezas", "passiva", null, "Empatia Animal funciona com toda vida marinha; Vantagem em rastreamento e interação social com ela."),
        A("Explosão das Águas", "livre", 2, "Após acerto corpo a corpo com o tridente: +Dado de Dano Físico e Teste Oposto de Potência contra seu Espírito ou Caído.", { extraDamage: "1d@dd", save: { attr: "espirito", vs: "potencia", status: ["caido"] } })
      ]
    }
  }),

  power("orbe-de-ra", "Orbe de Rá", "artefato", 12, {
    desc: "Esfera alquímica ligada ao deus solar; reorganiza a composição molecular do portador.\n\n" + RULES,
    grades: {
      1: [
        A("Carne Alquímica", "passiva", null, "Cada Grau concede 1 Grau em Metamorfose Corporal, Toxinas e Regeneração.", { grants: [g("metamorfose-corporal"), g("toxinas"), g("regeneracao")] }),
        A("Escudo Metamórfico", "reacao", 2, "Uma vez por Cena, RD 10 contra um ataque físico ou energético.", { rdVs: "10" })
      ]
    }
  }),

  power("pedra-filosofal", "Pedra Filosofal", "artefato", 12, {
    desc: "Relíquia que une pensamento e criação, alterando ligações subatômicas. (Custo não indicado no livro; assumido 12 PAX/Grau como os demais Artefatos.)\n\n" + RULES,
    grades: {
      1: [
        A("Núcleo da Criação", "passiva", null, "Criação Tecnológica e Geocinese com Grau igual ao do Artefato.", { grants: [g("criacao-tecnologica"), g("geocinese")] }),
        A("Transmutação Irrestrita", 2, 4, "Altera a estrutura de qualquer coisa não viva até escala Kaiju."),
        A("Catalisador Alquímico", 1, "dobro", "Conjura qualquer efeito de Grau 1 de Feitiçaria ou Artes Ocultas pelo dobro do custo, mesmo sem a tradição."),
        A("Vício Retroalimentável", "passiva", null, "Ao usar Ponto de Roteiro numa ação com a Pedra, o Editor recebe dois Pontos de Edição em vez de um.")
      ]
    }
  }),

  power("totem-tantu", "Totem Tantu", "artefato", 12, {
    desc: "Totem ancestral que liga o portador ao Vermelho.\n\n" + RULES,
    grades: { 1: [A("Espírito Animal", "passiva", null, "Cada Grau concede 1 Grau em Empatia Animal, Mimetismo Animal, Resistência Aprimorada e Sentidos Aprimorados.", { grants: [g("empatia-animal"), g("mimetismo-animal"), g("resistencia-aprimorada")] })] }
  }),

  power("o-escaravelho", "O Escaravelho", "artefato", 15, {
    desc: "Tecnologia alienígena senciente em simbiose com o portador; não pode ser removido por meios comuns.\n\n" + RULES,
    grades: {
      1: [
        A("Ativar o Escaravelho", 3, null, "Ativa por 1 de Determinação por Rodada (desliga com 0): Disparo Energético, Resistência Aprimorada, Superforça, Velocidade Sobre-Humana e Voo com Grau = Grau do Artefato −1 (mín. 1).", { grants: ["disparo-energetico", "resistencia-aprimorada", "superforca", "velocidade-sobre-humana", "voo"].map(p => ({ power: p, grade: "max(@g-1,1)" })), upkeep: 1 }),
        A("Mente Simbiótica", "passiva", null, "Ao sofrer Página Dupla ou obter Corte Editorial, Teste de Mente contra 21 + Grau; falha: o Escaravelho controla o herói até o fim do próximo Turno. Some no Grau 5.")
      ]
    }
  })
];

// Equipamento Único: Arma, Armadura ou Apetrecho com um único Poder (exceto Artefatos, Força de Aceleração e Magia).
// Custo = custo do Poder +2 PAX por Grau. Limite de itens com superpoderes: Espírito/3 (mín. 1).
export const UNIQUE_EQUIPMENT = { surcharge: 2, excluded: ["artefato", "magia", "forca-de-aceleracao"], carry: "max(1,floor(@attr.espirito/3))" };
