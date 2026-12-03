import { ATTRIBUTES, TIERS, TENSIONS, TENSION_LEVELS, DAMAGE_TYPES, INTEGRITY, RANGES } from "./rules/tiers.mjs";

export const SYSTEM_ID = "jlu-rpg";

export const JLU = {
  attributes: Object.fromEntries(ATTRIBUTES.map(k => [k, `JLU.Attr.${k}`])),
  attributeAbbr: { potencia: "POT", precisao: "PRE", agilidade: "AGI", resistencia: "RES", espirito: "ESP", mente: "MEN" },
  tiers: TIERS,
  tensions: TENSIONS,
  tensionLevels: Object.fromEntries(TENSION_LEVELS.map(k => [k, `JLU.Tension.${k}`])),
  damageTypes: Object.fromEntries(Object.entries(DAMAGE_TYPES).map(([k, v]) => [k, v.label])),
  ranges: { adjacente: "Adjacente", proximo: "Próximo", afastado: "Afastado", distante: "Distante" },
  rangeActions: RANGES,
  integrity: INTEGRITY,
  powerCategories: { marcial: "Treinamento Marcial", super: "Superpoder", magia: "Magia", tecnologia: "Tecnologia", artefato: "Artefato" },
  traitTiers: { simples: "Simples", intermediario: "Intermediário", avancado: "Avançado", limitacao: "Limitação" },
  equipmentKinds: { weapon: "Arma", material: "Material Especial", armor: "Armadura", gadget: "Apetrecho" },
  activation: { passive: "Passiva", reaction: "Reação", free: "Livre", variable: "Variável", 1: "1 Ação", 2: "2 Ações", 3: "3 Ações", ritual: "Ritual" },
  frequency: { sempre: "Sempre", passiva: "Passiva", rodada: "1×/Rodada", cena: "1×/Cena", "edição": "1×/Edição", campanha: "1×/Campanha" },
  conditionLabels: { cansado: "Cansado", ferido: "Ferido", ko: "K.O." },
  sceneTypes: { combate: "Combate", resgate: "Resgate", interludio: "Interlúdio", investigacao: "Investigação", social: "Social" },
  attackModes: { padrao: "Padrão (1 Ação)", concentrado: "Concentrado (2 Ações, Vantagem)", total: "Total (3 Ações, d20 = 20)" },
  threatArchetypes: {
    brutamonte: "Brutamonte", capanga: "Capanga", chefao: "Chefão", furtivo: "Furtivo", general: "General", genio: "Gênio",
    gigante: "Gigante", grupo: "Grupo", "monstro-imortal": "Monstro Imortal", predador: "Predador", vilao: "Vilão"
  },
  statuses: {
    abalado: { label: "Abalado", img: "icons/svg/downgrade.svg", hint: "Desvantagem em Testes de Mente e Espírito." },
    adormecido: { label: "Adormecido", img: "icons/svg/sleep.svg", hint: "Sem Ações; acorda ao perder Determinação ou marcar Condição." },
    assustado: { label: "Assustado", img: "icons/svg/terror.svg", hint: "Desvantagem contra a fonte do medo; não se aproxima dela." },
    atordoado: { label: "Atordoado", img: "icons/svg/daze.svg", hint: "Perde 1 Ação no Turno." },
    caido: { label: "Caído", img: "icons/svg/falling.svg", hint: "Levantar custa uma Ação de Movimento; seus Ataques têm Desvantagem." },
    cego: { label: "Cego", img: "icons/svg/blind.svg", hint: "Desvantagem em Ações que dependem da visão." },
    confuso: { label: "Confuso", img: "icons/svg/stoned.svg", hint: "Início do Turno 1d6: 1–4 ataca o aliado mais próximo; 5–6 age normalmente, mas custos de Determinação dobram." },
    congelado: { label: "Congelado", img: "icons/svg/frozen.svg", hint: "Imobilizado e sofre 1 de Dano por Rodada." },
    controlado: { label: "Controlado", img: "icons/svg/padlock.svg", hint: "Age conforme a vontade de quem o controla." },
    enfraquecido: { label: "Enfraquecido", img: "icons/svg/degen.svg", hint: "Desvantagem em Testes de Potência." },
    envenenado: { label: "Envenenado", img: "icons/svg/poison.svg", hint: "Envolto e Atordoado." },
    envolto: { label: "Envolto", img: "icons/svg/acid.svg", hint: "Sofre 2 de Dano por Rodada." },
    exausto: { label: "Exausto", img: "icons/svg/cancel.svg", hint: "Não recupera Determinação; Desvantagem em Potência, Resistência e Mente." },
    imobilizado: { label: "Imobilizado", img: "icons/svg/net.svg", hint: "Não se desloca; use Libertar-se." },
    invisivel: { label: "Invisível", img: "icons/svg/invisible.svg", hint: "Ataques contra você têm Desvantagem." },
    lento: { label: "Lento", img: "icons/svg/paralysis.svg", hint: "Cada movimento custa +1 Ação." },
    queimado: { label: "Queimado", img: "icons/svg/fire.svg", hint: "Sofre 2 de Dano por Rodada." },
    sangrando: { label: "Sangrando", img: "icons/svg/blood.svg", hint: "Perde Determinação igual ao Tier no início do Turno." },
    vulneravel: { label: "Vulnerável", img: "icons/svg/hazard.svg", hint: "Qualquer Dano marca uma Condição." },
    ko: { label: "K.O.", img: "icons/svg/unconscious.svg", hint: "Fora de ação." },
    dead: { label: "Morto", img: "icons/svg/skull.svg", hint: "Derrotado com Dano Letal." }
  }
};

/** Atributos que sofrem Desvantagem por Status. */
export const STATUS_DISADVANTAGE = {
  abalado: ["mente", "espirito"],
  enfraquecido: ["potencia"],
  exausto: ["potencia", "resistencia", "mente"]
};
