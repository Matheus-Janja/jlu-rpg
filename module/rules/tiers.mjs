/**
 * Tabelas fixas do Livro Básico (sem dependência do Foundry — usadas também nos testes em Node).
 */
export const ATTRIBUTES = ["potencia", "precisao", "agilidade", "resistencia", "espirito", "mente"];

export const TIERS = {
  D: { n: 1, name: "Ano Um", pax: 40, det: 12, def: 15, atk: 1, die: "d6", attrCap: 6, powerCap: 2 },
  C: { n: 2, name: "Herói Local", pax: 60, det: 15, def: 18, atk: 2, die: "d6", attrCap: 9, powerCap: 3 },
  B: { n: 3, name: "Titãs", pax: 100, det: 20, def: 21, atk: 3, die: "d8", attrCap: 12, powerCap: 4 },
  A: { n: 4, name: "Os Melhores do Mundo", pax: 150, det: 30, def: 25, atk: 4, die: "d8", attrCap: 18, powerCap: 5 },
  S: { n: 5, name: "Lendas", pax: 250, det: 50, def: 30, atk: 5, die: "d12", attrCap: 21, powerCap: 99 }
};
export const TIER_KEYS = ["D", "C", "B", "A", "S"];

/** Tensão por Tier: Rotineiro / Desafiador / Difícil / Heroico / Impossível. No Tier S soma-se ao atributo base. */
export const TENSION_LEVELS = ["rotineiro", "desafiador", "dificil", "heroico", "impossivel"];
export const TENSIONS = {
  D: [12, 15, 18, 21, 26],
  C: [15, 18, 21, 24, 28],
  B: [18, 21, 24, 27, 31],
  A: [21, 25, 29, 33, 36],
  S: [5, 8, 10, 15, 20]
};

/** Ameaças (Capítulo 10). */
export const THREAT_TIERS = {
  E: { n: 0, det: 5, def: 12, atk: 0, die: "d6" },
  D: { n: 1, det: 12, def: 15, atk: 1, die: "d6" },
  C: { n: 2, det: 15, def: 18, atk: 2, die: "d6" },
  B: { n: 3, det: 20, def: 21, atk: 3, die: "d8" },
  A: { n: 4, det: 30, def: 25, atk: 4, die: "d8" },
  S: { n: 5, det: 50, def: 30, atk: 5, die: "d12" }
};

/** Passos do Dado de Dano. */
export const DIE_STEPS = ["d3", "d6", "d8", "d12", "d20"];
export function stepDie(die, steps = 0) {
  const i = DIE_STEPS.indexOf(die);
  if (i < 0) return die;
  return DIE_STEPS[Math.max(0, Math.min(DIE_STEPS.length - 1, i + steps))];
}

/** Arquétipo: quantas habilidades por Tier. */
export const ARCHETYPE_ABILITIES = { D: 2, C: 2, B: 3, A: 3, S: 4 };

/** Custos em PAX. */
export const COSTS = {
  attributeStep: 5,          // por +3
  attributeStepOverCap: 10,  // Tier S acima de +21
  knowledge: 4,
  trait: { simples: 4, intermediario: 6, avancado: 12, limitacao: 0 },
  determinationPer: 2,       // +1 Determinação a cada 2 PAX
  extraTechnique: 3          // Treinamento Adicional
};

/** Ações para mover entre categorias de Alcance. */
export const RANGES = { adjacente: 0, proximo: 1, afastado: 2, distante: 3 };

/** Atributo de Dano por tipo (corpo a corpo). À distância, físico/elemental não somam atributo. */
export const DAMAGE_TYPES = {
  fisico: { label: "Físico", melee: "potencia", ranged: null },
  elemental: { label: "Elemental", melee: "potencia", ranged: null },
  energetico: { label: "Energético", melee: "potencia", ranged: "potencia" },
  magico: { label: "Mágico", melee: "espirito", ranged: "espirito" },
  psiquico: { label: "Psíquico", melee: "mente", ranged: "mente" }
};

/** Medidor de Integridade (10 → 1). */
export const INTEGRITY = {
  10: "Intacto", 9: "O Primeiro Grito", 8: "Início do Caos", 7: "Estruturas Danificadas", 6: "Interdição",
  5: "Alerta Vermelho", 4: "Crise Urbana", 3: "Terra de Ninguém", 2: "Cidade Fantasma", 1: "Colapso"
};
