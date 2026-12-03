import { power, T, A } from "./helpers.mjs";

const TECH_NOTE = "No Grau 1 escolha 2 Técnicas (no máximo 1 Passiva); a cada novo Grau, escolha mais 1 Técnica de Grau igual ou inferior. Custo de Ativação por Grau da Técnica: G1 1, G2 2, G3 4, G4 6, G5 8 de Determinação.";

export default [
  power("artes-marciais", "Artes Marciais", "marcial", 6, {
    sub: "artesMarciais", techniques: true,
    desc: `Combate desarmado: o corpo é a arma. As Técnicas só funcionam com as mãos livres.\n\n${TECH_NOTE}`,
    grades: {
      1: [
        T("Artista Marcial", "passiva", "Some seu Grau em Artes Marciais ao Espírito e aos Testes de Ataque desarmado.", { mods: { "attr.espirito": "@g", "attack.unarmed": "@g" } }),
        T("Guarda Alta", 1, "Seu próximo Bloqueio recebe bônus igual ao Grau em Artes Marciais +1.", { mods: { block: "@g+1" }, dur: "round" }),
        T("Golpe Preciso", 1, "Seu próximo Ataque desarmado soma o seu Dado de Dano ao Teste de Ataque.", { mods: { "attack.unarmed": "1d@dd" }, dur: "turn" }),
        T("Jab-Direto", "passiva", "Com ataques desarmados, a penalidade de Ataques Múltiplos passa a ser –4 (em vez de –5).", { map: { unarmed: 4 } }),
        T("Lutador Acrobata", "passiva", "Some seu Grau em Artes Marciais à Defesa.", { mods: { defense: "@g" } }),
        T("Pugilista", "passiva", "Some seu Grau em Artes Marciais à Potência e ao Dano desarmado.", { mods: { "attr.potencia": "@g", "damage.unarmed": "@g" } })
      ],
      2: [
        T("Chutes Acrobáticos", 1, "Move-se uma Zona e faz um único Teste de Ataque contra até Grau+1 alvos na Zona; acerto causa Dado de Dano + Tier. Com o Conhecimento Acrobacia, o ataque tem Vantagem.", { attack: { melee: true, type: "fisico", attr: null, dmg: "@t", targets: "@g+1", advIfKnowledge: "acrobacia" } }),
        T("Faixa Preta", "passiva", "Vantagem em Testes sociais quando usa a autoridade de sua seita, clã ou linhagem marcial."),
        T("Fortificação Corporal", "passiva", "Some seu Grau em Artes Marciais à RD e à Determinação total.", { mods: { rd: "@g", determination: "@g" } }),
        T("Punhos de Aço", 1, "Até o fim do turno, ataques desarmados causam Dano adicional igual ao Grau +1.", { mods: { "damage.unarmed": "@g+1" }, dur: "turn" }),
        T("Rasteira Veloz", 1, "Até 3 inimigos Adjacentes fazem Teste Oposto de Agilidade contra sua Potência; quem falhar fica Caído. Não causa Dano.", { test: { attr: "potencia", vs: "agilidade", status: ["caido"], targets: 3 } })
      ],
      3: [
        T("Arremesso de Judô", 1, "Teste Oposto de Agilidade contra a Resistência de um alvo Adjacente; se vencer, arremessa-o contra outro inimigo Próximo e causa seu Dado de Dano (sem atributo) em ambos.", { test: { attr: "agilidade", vs: "resistencia", damage: "1d@dd" } }),
        T("Pontos de Pressão", 1, "Até o fim do turno, ataques desarmados ignoram Defesa e RD do alvo iguais ao Grau +1.", { mods: { "attack.unarmed": "@g+1" }, ignoreRD: "@g+1", dur: "turn" }),
        T("Redirecionar Ataque", "reacao", "Ao ser atingido corpo a corpo, sofre metade do Dano e redireciona: o agressor faz Teste Oposto de Potência contra sua Agilidade; se falhar, sofre o próprio Dado de Dano.", { test: { attr: "agilidade", vs: "potencia" } })
      ],
      4: [
        T("Golpe Martelo", 2, "Ataque desarmado com +1 Dado de Dano. Se acertar, o alvo faz Teste Oposto de Resistência contra sua Potência; se falhar, fica Abalado por 1 Rodada e o próximo ataque contra ele tem Vantagem.", { attack: { melee: true, unarmed: true, type: "fisico", attr: "potencia", dice: 1, save: { attr: "potencia", vs: "resistencia", status: ["abalado"] } } }),
        T("Nocautes em Série", 3, "Recebe 2 Ações de Movimento e 3 Ataques neste turno, com penalidade de ataques múltiplos –3. Cada Capanga derrotado concede 1 ataque extra (máx. metade do Grau).", { map: { all: 3 }, dur: "turn" })
      ],
      5: [
        T("Corpo Perfeito", "passiva", "+1 Caixa de Condição, ignora as penalidades de Ferido e recebe RD igual ao Grau em Artes Marciais.", { mods: { conditionBoxes: "1", rd: "@g" }, ignoreWounded: true }),
        T("O Golpe dos Cinco Pontos", 1, "Ataque desarmado sem Dano imediato: no início de cada um dos próximos 5 turnos do alvo, ele sofre Dano Físico igual à sua Potência, ignorando RD e Defesa.", { attack: { melee: true, unarmed: true, type: "fisico", noDamage: true, note: "Dano tardio: Potência por turno, 5 turnos." } })
      ]
    }
  }),

  power("armas-brancas", "Armas Brancas", "marcial", 6, {
    sub: "armasBrancas", techniques: true,
    desc: `Domínio de armas de combate corpo a corpo (espadas, bastões, tridentes…). As Técnicas só funcionam empunhando uma arma branca.\n\n${TECH_NOTE}`,
    grades: {
      1: [
        T("Arma Emblemática", "passiva", "Lutando com um único tipo de arma corpo a corpo, some seu Grau em Armas Brancas aos Testes de Ataque e à Defesa.", { mods: { "attack.melee": "@g", defense: "@g" } }),
        T("Ataque Preciso", 1, "Seu próximo Ataque soma seu Dado de Dano ao Teste de Ataque.", { mods: { "attack.melee": "1d@dd" }, dur: "turn" }),
        T("Ataque Violento", 1, "Ataque com arma com bônus de Dano igual ao dobro do Grau, mas com Desvantagem no Teste de Ataque.", { attack: { melee: true, weapon: true, type: "fisico", attr: "potencia", dmg: "2*@g", disadvantage: 1 } }),
        T("Investida Súbita", 1, "Após uma Ação de Movimento, o ataque tem Vantagem e bônus de Dano igual ao Grau +1.", { attack: { melee: true, weapon: true, type: "fisico", attr: "potencia", dmg: "@g+1", advantage: 1 } }),
        T("Luta com Duas Armas", "passiva", "Com uma arma branca em cada mão, a penalidade de ataques múltiplos passa a ser –4.", { map: { melee: 4 } }),
        T("Ritmo Afiado", "passiva", "Some seu Grau em Armas Brancas à Potência e ao Dano com armas brancas.", { mods: { "attr.potencia": "@g", "damage.melee": "@g" } }),
        T("Postura Defensiva", 1, "Seu próximo Bloqueio recebe bônus igual ao Grau em Armas Brancas.", { mods: { block: "@g" }, dur: "round" })
      ],
      2: [
        T("Aparar Golpe", "passiva", "Portando uma arma branca, seu Bloqueio recebe bônus igual ao Grau neste Poder.", { mods: { block: "@g" } }),
        T("Ataque em Arco", 2, "Uma jogada de Ataque contra 3 alvos Adjacentes; se acertar, cada um recebe metade do Dano rolado.", { attack: { melee: true, weapon: true, type: "fisico", attr: "potencia", targets: 3, half: true } }),
        T("Saque Rápido", "passiva", "Bônus na Iniciativa igual ao Grau; seu primeiro Teste de Ataque em cada Cena tem Vantagem.", { mods: { initiative: "@g" }, firstAttackAdvantage: true }),
        T("Saraivada de Golpes", 2, "Três ataques em rápida sucessão, cada um com penalidade de ataques múltiplos de –3.", { map: { melee: 3 }, dur: "turn" })
      ],
      3: [
        T("Mestre do Impacto", "passiva", "Com armas contundentes, os ataques ignoram RD igual ao Grau em Armas Brancas.", { weaponKind: "contundente", ignoreRD: "@g" }),
        T("Mestre da Lâmina", "passiva", "Com armas cortantes, recebe bônus em Agilidade igual ao Grau em Armas Brancas.", { weaponKind: "cortante", mods: { "attr.agilidade": "@g" } }),
        T("Mestre da Perfuração", "passiva", "Com armas perfurantes, recebe bônus em Precisão e Dano iguais ao Grau em Armas Brancas.", { weaponKind: "perfurante", mods: { "attr.precisao": "@g", "damage.melee": "@g" } })
      ],
      4: [
        T("Destruir Defesa", 1, "Ataque com arma que ignora toda a RD do inimigo; até o início do seu próximo turno, a RD dele é reduzida pelo seu Grau.", { attack: { melee: true, weapon: true, type: "fisico", attr: "potencia", ignoreRD: "all" } }),
        T("Fama de Duelista", "passiva", "Escolha uma arma: empunhando-a, tem Vantagem em Testes sociais de reputação; em duelo contra quem conhece sua lenda, o primeiro Ataque da Cena recebe bônus igual ao Grau."),
        T("Golpe Debilitante", 1, "Se o ataque acertar, o alvo faz Teste Oposto de Resistência contra sua Potência; se falhar: Contundente = Atordoado, Cortante = Sangrando, Perfurante = Lento.", { attack: { melee: true, weapon: true, type: "fisico", attr: "potencia", save: { attr: "potencia", vs: "resistencia", statusByWeapon: { contundente: "atordoado", cortante: "sangrando", perfurante: "lento" } } } })
      ],
      5: [
        T("Dança da Lâmina", 3, "Uma vez por Cena: move-se sua distância normal e ataca cada inimigo Adjacente em qualquer ponto do movimento, cada ataque com –2.", { attack: { melee: true, weapon: true, type: "fisico", attr: "potencia", atk: "-2", note: "Um ataque contra cada inimigo adjacente durante o movimento." } }),
        T("Mestre das Armas", "passiva", "Não pode ser desarmado por meios não mágicos e pode gastar 1 Ponto de Roteiro para declarar que carrega uma arma branca mundana preparada.")
      ]
    }
  }),

  power("atirador", "Atirador", "marcial", 6, {
    sub: "atirador", techniques: true,
    desc: `Domínio de armas à distância (arcos, armas de fogo, projéteis de energia). As Técnicas só funcionam com armas à distância.\n\n${TECH_NOTE}`,
    grades: {
      1: [
        T("Munição Especial", "livre", "No início do turno, declare Munição Especial (usos por Cena = Grau; não é Material Especial). Próximo ataque: Tiro Impactante (empurra o alvo 1 alcance) ou Tiro Fixante (alvo fica Lento por 1 Rodada).", { uses: "@g" }),
        T("Mira Mortífera", "passiva", "Some seu Grau em Atirador à Precisão e ao Dano de ataques com armas à distância.", { mods: { "attr.precisao": "@g", "damage.ranged": "@g" } }),
        T("Tiro com Ricochete", 1, "Ataque contra um alvo; se acertar, o projétil atinge um segundo alvo Próximo do primeiro, que sofre metade do Dano.", { attack: { ranged: true, weapon: true, type: "fisico", attr: null, note: "Ricochete: um segundo alvo Próximo sofre metade do Dano." } })
      ],
      2: [
        T("Atirador Instintivo", "passiva", "Pode atacar à distância alvos Adjacentes sem Desvantagem.", { noAdjacentPenalty: true }),
        T("Chuva de Balas", 2, "Escolha um ponto: ataque contra até 3 alvos Próximos dele; cada um sofre metade do Dano rolado.", { attack: { ranged: true, weapon: true, type: "fisico", attr: null, targets: 3, half: true } }),
        T("Munição Especial Aprimorada", 1, "Novas opções de Munição Especial: Disparo de Fumaça (alvos Adjacentes ao impacto ficam Cegos até o início do seu próximo turno) e Disparo de Luva de Boxe (alvo faz Teste Oposto de Resistência contra sua Precisão ou fica Atordoado até o fim do próximo turno dele). Usar faz o Disparo de Luva de Boxe; a Fumaça é aplicada à mão.", { attack: { range: "proximo", type: "fisico", save: { attr: "precisao", vs: "resistencia", status: ["atordoado"], note: "Luva de Boxe: Atordoado até o fim do próximo Turno do alvo." } } })
      ],
      3: [
        T("Disparos Múltiplos", 2, "Atira em até 3 alvos diferentes; a penalidade de ataques múltiplos nesta Rodada é –3.", { map: { ranged: 3 }, dur: "round" }),
        T("Tiro às Cegas", 2, "Ataca um inimigo cuja posição conhece mas sem linha de visão, sem Desvantagem."),
        T("Tiro Elemental", "passiva", "Escolha um elemento: com uma Ação Livre, sua arma passa a causar Dano Elemental desse tipo. Pode ser comprada várias vezes.")
      ],
      4: [
        T("Franco-Atirador", "passiva", "O alcance das armas à distância aumenta uma categoria e você recebe +2 no ataque por categoria de distância além de Próximo.", { rangeSteps: 1 }),
        T("Tiro Certeiro", 2, "Próximo Ataque à Distância nesta Rodada com Vantagem e, se acertar, +Tier+1 de Dano.", { attack: { ranged: true, weapon: true, type: "fisico", attr: null, advantage: 1, dmg: "@t+1" } })
      ],
      5: [
        T("Mestre Atirador", "passiva", "Com sua arma favorita, ataques à distância obtêm Página Dupla ao superar a Defesa por 9 ou mais (em vez de 10).", { critMargin: 9 }),
        T("Tiro Perfeito", 1, "Uma vez por Cena: ataque que ignora cobertura, RD e qualquer bônus de Defesa vindo de Agilidade.", { attack: { ranged: true, weapon: true, type: "fisico", attr: null, ignoreRD: "all", ignoreDodge: true } })
      ]
    }
  }),

  power("treinamento-adicional", "Treinamento Adicional", "marcial", 3, {
    sub: "adicional",
    desc: "Você aprende uma Técnica adicional de qualquer Treinamento Marcial que já possua. Pode ser adquirido várias vezes (cada compra = 1 Técnica; use o campo Grau como número de compras).",
    grades: {}
  })
];
