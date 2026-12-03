// Equipamentos comprados com PAX.
const E = (key, name, kind, cost, desc, sys = {}) => ({
  name, type: "equipment",
  system: { key, kind, cost, description: `<p>${desc}</p>`, ...sys, source: "Livro Básico" }
});

export default [
  // Armas (dê um nome à sua arma ao comprá-la)
  E("arma-marcial-cortante", "Arma Marcial (Cortante)", "weapon", 1, "Espadas, machados, facas. +1 no Dano corpo a corpo (não acumula com outras armas).", { weaponType: "melee", damageType: "cortante", atk: 0, dmg: 1 }),
  E("arma-marcial-contundente", "Arma Marcial (Contundente)", "weapon", 1, "Martelos, maças, cassetetes, bastões. +1 no Dano corpo a corpo (não acumula).", { weaponType: "melee", damageType: "contundente", atk: 0, dmg: 1 }),
  E("arma-marcial-perfurante", "Arma Marcial (Perfurante)", "weapon", 1, "Lanças, tridentes, rapieiras. +1 no Dano corpo a corpo (não acumula).", { weaponType: "melee", damageType: "perfurante", atk: 0, dmg: 1 }),
  E("arma-a-distancia", "Arma à Distância", "weapon", 1, "Arcos, bumerangues, armas energéticas... +1 no Ataque (não acumula). Alcance efetivo Próximo; em outras distâncias, Desvantagem. Ampliar para Afastado custa +5 PAX.", { weaponType: "ranged", atk: 1, dmg: 0, range: "proximo", rangeUpgradeCost: 5 }),

  // Materiais especiais (em armas marciais fazem parte da arma; em armas à distância, são munição — Dado de Munição: ao fim da Cena role o Dado de Dano do Tier; em 1, acabou)
  E("kryptonita", "Kryptonita", "material", 10, "Fragmentos de Kryptonita tornam a arma especialmente perigosa contra Kryptonianos (que perdem os Superpoderes e ficam Vulneráveis). Em armas à distância, é munição (Dado de Munição).", { material: { vsOrigin: "kryptoniano", status: ["vulneravel"] }, ammoDie: true }),
  E("metal-enesimo", "Metal Enésimo", "material", 5, "Apenas armas marciais. Anula a gravidade: o portador recebe Voo Grau 1.", { material: { grant: { power: "voo", grade: 1 } }, meleeOnly: true }),
  E("promecio", "Promécio", "material", 7, "A liga mais resistente da Terra: a arma ignora RD do alvo igual ao Tier do portador. Em armas à distância, é munição.", { material: { ignoreRD: "@t" }, ammoDie: true }),

  // Armaduras (só uma vestida por vez; não combina com Exoesqueleto)
  E("armadura-amazona", "Armadura Amazona", "armor", 4, "+1 na Defesa, +1 em Agilidade e +1 de RD.", { armor: { defense: 1, rd: 1, attr: { agilidade: 1 } } }),
  E("armadura-apokolips", "Armadura de Batalha de Apokolips", "armor", 5, "+3 na Defesa e +3 de RD, mas −3 em todos os Testes de Agilidade.", { armor: { defense: 3, rd: 3, testPenalty: { agilidade: -3 } } }),
  E("traje-kevlar", "Traje Reforçado com Kevlar", "armor", 2, "+1 na Defesa e +1 de RD; +2 de RD extra contra projéteis físicos.", { armor: { defense: 1, rd: 1, rdVsProjectile: 2 } }),
  E("armadura-promecio", "Armadura de Promécio", "armor", 4, "Virtualmente indestrutível: +2 na Defesa e +2 de RD.", { armor: { defense: 2, rd: 2 } }),
  E("armadura-metal-enesimo", "Armadura de Metal Enésimo", "armor", 6, "Voo e Regeneração Grau 1, +1 na Defesa e +1 de RD.", { armor: { defense: 1, rd: 1, grants: [{ power: "voo", grade: 1 }, { power: "regeneracao", grade: 1 }] } }),

  // Apetrechos: 1 PAX, 3 usos que recarregam a cada Edição, cada uso custa uma Ação
  ...[
    ["arpeu", "Arpéu", "Move-se uma categoria de Alcance em qualquer direção. Puxa e Bate: Ataque à Distância contra alvo Próximo ou Afastado; se acertar, puxa-o uma categoria na sua direção."],
    ["bomba-adesiva", "Bomba Adesiva", "Alvo até Próximo faz Teste Desafiador de Agilidade ou fica Imobilizado até o fim do próximo Turno dele.", { test: { tension: "desafiador", vs: "agilidade", status: ["imobilizado"] } }],
    ["bombas-de-fumaca", "Bombas de Fumaça", "Por 1 Rodada, alvos Próximos do ponto têm Desvantagem em jogadas que dependam da visão."],
    ["gas-do-sono", "Gás do Sono", "Alvo Próximo (exceto você) faz Teste Desafiador de Resistência ou fica Adormecido até o fim do próximo Turno dele.", { test: { tension: "desafiador", vs: "resistencia", status: ["adormecido"] } }],
    ["holograma-pessoal", "Holograma Pessoal", "Até o começo do seu próximo Turno, quem tentar atacá-lo faz Teste Desafiador de Mente; se falhar, ataca o holograma e perde a Ação."],
    ["kit-medico", "Kit Médico", "Remove uma Condição de um alvo Adjacente.", { clearCondition: 1 }],
    ["mascara-alteradora", "Máscara Alteradora", "Até o fim da Cena, altera aparência e feições."],
    ["pem", "P.E.M.", "Desativa eletrônicos não militares Próximos por uma Cena; inimigos robóticos ou com armaduras tecnológicas fazem Teste Desafiador de Resistência ou perdem habilidades tecnológicas por 1 Rodada.", { test: { tension: "desafiador", vs: "resistencia", area: true } }],
    ["rastreador", "Rastreador", "Coloca um rastreador GPS numa pessoa ou objeto."],
    ["respirador", "Respirador", "Até o fim da Cena, respira debaixo d'água."],
    ["sequenciador-criptografico", "Sequenciador Criptográfico", "Vantagem num teste para hackear, desativar trava eletrônica ou decifrar mensagem."]
  ].map(([k, n, d, auto]) => E(k, n, "gadget", 1, d + " (3 usos por Edição; cada uso custa uma Ação.)", { uses: { value: 3, max: 3 }, auto: auto ?? null }))
];
