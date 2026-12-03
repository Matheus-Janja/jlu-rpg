/**
 * Cálculos da ficha de Herói (puro, sem Foundry): modificadores, derivados, PAX gasto e validação da criação.
 * Entrada: um "perfil" { tier, attributes:{k:valor}, paxBonus, detBought, bonuses:{alvo:n}, buffs:[…], selections, items:[{name,type,system}] }
 */
import { ATTRIBUTES, TIERS, COSTS, ARCHETYPE_ABILITIES, stepDie } from "./tiers.mjs";
import { evaluate } from "./formula.mjs";

export const GROUPS = {
  "@martial": ["artes-marciais", "armas-brancas", "atirador"],
  "@senses": ["visao-especial", "audicao-especial", "olfato-especial"],
  "@magic": ["feiticaria", "artes-ocultas", "pacto-das-trevas"],
  "@elemental": ["aerocinese", "criocinese", "eletrocinese", "hidrocinese", "pirocinese"]
};
const GROUP_CATEGORY = { "@artifact": "artefato", "@tech": "tecnologia", "@super": "super" };

/**
 * Entradas { alvo: expr } achatadas. O Foundry expande chaves com ponto ("attr.potencia")
 * em objetos aninhados ({ attr: { potencia } }) ao guardar os dados; aqui voltam a ser "attr.potencia".
 */
export function modEntries(mods, prefix = "") {
  const out = [];
  for (const [k, v] of Object.entries(mods ?? {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) out.push(...modEntries(v, key));
    else out.push([key, v]);
  }
  return out;
}

/** O poder faz parte do Kit da Origem? */
export function inKit(origin, power) {
  if (!origin) return true;
  const key = power.system?.key ?? power.key;
  const cat = power.system?.category ?? power.category;
  for (const k of origin.system.kit ?? []) {
    if (k === key) return true;
    if (k === "@template") return true;
    if (GROUPS[k]?.includes(key)) return true;
    if (GROUP_CATEGORY[k] && GROUP_CATEGORY[k] === cat) return true;
  }
  return false;
}

/** A habilidade do poder está ativa (Grau alcançado e, se for Técnica/Melhoria, escolhida)? */
export function abilityActive(power, ab) {
  const g = Number(power.system.grade) || 0;
  if (ab.grade > g) return false;
  if (ab.technique || ab.auto?.upgrade) return (power.system.selected ?? []).includes(ab.id);
  return true;
}

/** Lista de modificadores passivos: [{target, expr, g, source}]. */
export function collectMods(profile) {
  const out = [];
  const t = TIERS[profile.tier]?.n ?? 1;
  const push = (mods, source, g = 0) => { for (const [target, expr] of modEntries(mods)) out.push({ target, expr, g, t, source }); };
  for (const it of profile.items) {
    const s = it.system;
    if (it.type === "origin") {
      push(s.auto?.mods, it.name);
      for (const [ck, map] of Object.entries(s.auto?.choiceEffects ?? {})) {
        const sel = profile.selections?.[ck] ?? s.selections?.[ck];
        if (sel && map[sel]?.mods) push(map[sel].mods, it.name);
      }
    } else if (it.type === "power") {
      const g = Number(s.grade) || 0;
      if (!g) continue;
      for (const ab of s.abilities ?? []) {
        if (!ab.auto?.mods || !abilityActive(it, ab)) continue;
        if (ab.activation !== "passive" || ab.auto.dur) continue;
        push(ab.auto.mods, `${it.name}: ${ab.name}`, g);
      }
    } else if (it.type === "trait") {
      if (s.auto?.mods && !s.auto.dur && !s.auto.cost) push(s.auto.mods, it.name);
    } else if (it.type === "equipment" && s.equipped && s.kind === "armor") {
      const a = s.meta?.armor ?? {};
      if (a.defense) out.push({ target: "defense", expr: a.defense, t, source: it.name });
      if (a.rd) out.push({ target: "rd", expr: a.rd, t, source: it.name });
      for (const [k, v] of Object.entries(a.attr ?? {})) out.push({ target: `attr.${k}`, expr: v, t, source: it.name });
      if (a.rdVsProjectile) out.push({ target: "rd.projetil", expr: a.rdVsProjectile, t, source: it.name });
    } else if (it.type === "archetype") {
      for (const ab of s.abilities ?? []) if ((s.selected ?? []).includes(ab.key) && ab.auto?.mods) push(ab.auto.mods, `${it.name}: ${ab.name}`);
    }
  }
  for (const b of profile.buffs ?? []) push(b.mods, b.label, b.g ?? 0);
  return out;
}

/** Soma numérica dos modificadores por alvo (ignora os que têm dados — esses entram na rolagem). */
export function sumMods(mods, ctx) {
  const sums = {};
  const dice = {};
  for (const m of mods) {
    const isDice = /\d*d(\d+|@dd)/.test(String(m.expr));
    if (isDice) { (dice[m.target] ??= []).push(m); continue; }
    const v = evaluate(m.expr, { ...ctx, g: m.g, t: m.t });
    sums[m.target] = (sums[m.target] ?? 0) + v;
  }
  return { sums, dice };
}

/** Atributos fixados por poderes (ex.: Sistemas de Força do Exoesqueleto). */
function setAttrs(profile, t) {
  const out = {};
  for (const it of profile.items) {
    if (it.type !== "power") continue;
    for (const ab of it.system.abilities ?? []) {
      if (!ab.auto?.setAttr || !abilityActive(it, ab)) continue;
      for (const [k, expr] of Object.entries(ab.auto.setAttr)) out[k] = Math.max(out[k] ?? -99, evaluate(expr, { g: it.system.grade, t }));
    }
  }
  return out;
}

/** Valores derivados do Herói. */
export function deriveHero(profile) {
  const tier = TIERS[profile.tier] ?? TIERS.D;
  const t = tier.n;
  const mods = collectMods(profile);
  const bonus = Object.fromEntries(modEntries(profile.bonuses));
  // 1ª passada: atributos (modificadores que não dependem de atributos)
  const { sums: s1 } = sumMods(mods.filter(m => m.target.startsWith("attr.")), { t });
  const fixed = setAttrs(profile, t);
  const attr = {};
  for (const k of ATTRIBUTES) {
    const base = Number(profile.attributes?.[k]) || 0;
    const v = base + (s1[`attr.${k}`] ?? 0) + (Number(bonus[`attr.${k}`]) || 0);
    attr[k] = fixed[k] !== undefined ? Math.max(v, fixed[k] + (s1[`attr.${k}`] ?? 0)) : v;
  }
  const ctx = { t, attr, dd: Number(tier.die.slice(1)) };
  const { sums, dice } = sumMods(mods.filter(m => !m.target.startsWith("attr.")), ctx);
  const get = k => (sums[k] ?? 0) + (Number(bonus[k]) || 0);

  const archetype = profile.items.find(i => i.type === "archetype");
  const initFormula = archetype?.system?.meta?.initiative ?? archetype?.system?.initiative;
  const initiative = (initFormula ? evaluate(initFormula, ctx) : 10 + attr.agilidade) + get("initiative");

  const rdBy = {};
  for (const [k, v] of Object.entries(sums)) if (k.startsWith("rd.")) rdBy[k.slice(3)] = v;

  const conditionBoxes = 3 + get("conditionBoxes");
  return {
    tier: profile.tier, t, tierData: tier,
    attributes: attr,
    determinationMax: tier.det + attr.espirito + attr.resistencia + (Number(profile.detBought) || 0) + get("determination"),
    defense: tier.def + get("defense"),
    rd: get("rd"), rdBy,
    initiative,
    attackBonus: tier.atk + get("attack"),
    attackBy: { melee: get("attack.melee"), ranged: get("attack.ranged"), unarmed: get("attack.unarmed") },
    damageBonus: get("damage"),
    damageBy: { melee: get("damage.melee"), ranged: get("damage.ranged"), unarmed: get("damage.unarmed"), natural: get("damage.natural") },
    damageDie: tier.die,
    unarmedDie: stepDie(tier.die, get("step.unarmed")),
    block: get("block"), dodge: get("dodge"),
    testBy: Object.fromEntries(ATTRIBUTES.map(k => [k, get(`test.${k}`)])),
    conditionBoxes,
    diceMods: dice,
    mods
  };
}

/** Custo de atributo comprado. */
export function attributeCost(value, tierKey) {
  const steps = Math.max(0, Math.floor((Number(value) || 0) / 3));
  const capSteps = Math.floor(TIERS.S.attrCap / 3);
  if (tierKey === "S") return Math.min(steps, capSteps) * COSTS.attributeStep + Math.max(0, steps - capSteps) * COSTS.attributeStepOverCap;
  return steps * COSTS.attributeStep;
}

/** Custo em PAX de um Poder para este perfil. */
export function powerCost(profile, power) {
  const s = power.system;
  const origin = profile.items.find(i => i.type === "origin");
  const grade = Number(s.grade) || 0;
  const paid = Math.max(0, grade - (Number(s.freeGrades) || 0));
  let per = Number(s.costPerGrade) || 0;
  if (s.limited && s.category !== "artefato") per = Math.max(2, per - 1);
  if (origin?.system.auto?.magicDiscount && s.category === "magia" && (profile.selections?.tradicao ?? origin.system.selections?.tradicao) === s.key) per -= origin.system.auto.magicDiscount;
  const kit = s.outOfKitAllowed ? true : inKit(origin, power);
  if (!kit) per *= 2;
  return paid * per + (Number(s.extraTechniques) || 0) * COSTS.extraTechnique;
}

/** PAX gasto por categoria. */
export function paxBreakdown(profile) {
  const tier = TIERS[profile.tier] ?? TIERS.D;
  const b = { attributes: 0, powers: 0, knowledges: 0, traits: 0, determination: 0, equipment: 0 };
  for (const k of ATTRIBUTES) b.attributes += attributeCost(profile.attributes?.[k], profile.tier);
  for (const it of profile.items) {
    const s = it.system;
    if (it.type === "power") b.powers += powerCost(profile, it);
    else if (it.type === "knowledge" && !s.free) b.knowledges += Number(s.cost ?? COSTS.knowledge);
    else if (it.type === "trait" && !s.free) b.traits += Number(s.cost ?? COSTS.trait[s.tier] ?? 0);
    else if (it.type === "equipment" && !s.free) b.equipment += Number(s.cost || 0) * Math.max(1, Number(s.quantity) || 1);
  }
  b.determination = (Number(profile.detBought) || 0) * COSTS.determinationPer;
  const spent = Object.values(b).reduce((a, v) => a + v, 0);
  const available = tier.pax + (Number(profile.paxBonus) || 0);
  return { ...b, spent, available, remaining: available - spent };
}

/** Grau máximo permitido para um poder. */
export function powerGradeCap(profile, power) {
  const tier = TIERS[profile.tier] ?? TIERS.D;
  const origin = profile.items.find(i => i.type === "origin");
  let cap = tier.powerCap;
  if (origin?.system.auto?.kitMaxGrade) cap = Math.min(cap, origin.system.auto.kitMaxGrade);
  return inKit(origin, power) ? cap : cap - 1;
}

/** Problemas de criação/avanço (lista de textos). */
export function validateHero(profile) {
  const issues = [];
  const tier = TIERS[profile.tier] ?? TIERS.D;
  const origin = profile.items.find(i => i.type === "origin");
  const archetype = profile.items.find(i => i.type === "archetype");
  const powers = profile.items.filter(i => i.type === "power");
  const keys = new Set(profile.items.map(i => i.system?.key));
  if (!origin) issues.push("Escolha uma Origem.");
  if (!archetype) issues.push("Escolha um Arquétipo.");
  for (const k of ATTRIBUTES) {
    const v = Number(profile.attributes?.[k]) || 0;
    if (v % 3) issues.push(`${k}: atributos são comprados em múltiplos de 3.`);
    if (v > tier.attrCap && profile.tier !== "S") issues.push(`${k}: acima do limite do Tier (+${tier.attrCap}).`);
  }
  let atCap = 0;
  for (const p of powers) {
    const g = Number(p.system.grade) || 0;
    const cap = powerGradeCap(profile, p);
    if (g > cap) issues.push(`${p.name}: Grau ${g} acima do limite (${cap}).`);
    if (g >= tier.powerCap) atCap++;
    if (origin?.system.kitOnly && !inKit(origin, p) && !p.system.granted) issues.push(`${p.name}: ${origin.name} só pode comprar Poderes do Kit.`);
    for (const inc of p.system.meta?.incompatible ?? []) if (keys.has(inc)) issues.push(`${p.name} é incompatível com ${inc}.`);
    const pre = p.system.meta?.prereq;
    if (pre?.knowledge && !keys.has(pre.knowledge)) issues.push(`${p.name}: requer o Conhecimento ${pre.knowledge}.`);
    if (pre?.origin && origin?.system.key !== pre.origin && !p.system.granted) issues.push(`${p.name}: exclusivo da Origem ${pre.origin}.`);
    if (p.system.meta?.exclusive && origin?.system.key !== p.system.meta.exclusive && !p.system.granted) issues.push(`${p.name}: exclusivo da Origem ${p.system.meta.exclusive}.`);
    if (p.system.techniques && g) {
      const max = g + 1 + (Number(p.system.extraTechniques) || 0);
      const sel = (p.system.selected ?? []).length;
      if (sel > max) issues.push(`${p.name}: ${sel} Técnicas escolhidas (máx. ${max}).`);
    }
    const up = p.system.meta?.upgrades;
    if (up && g) {
      const max = up.base + up.perGrade * (g - 1);
      if ((p.system.selected ?? []).length > max) issues.push(`${p.name}: Melhorias acima do permitido (${max}).`);
    }
  }
  const pc = archetype?.system.meta?.powerCap;
  if (pc) {
    const except = new Set(pc.except.flatMap(k => GROUPS[k] ?? []));
    const exceptCat = pc.except.map(k => GROUP_CATEGORY[k]).filter(Boolean);
    for (const p of powers) {
      if (except.has(p.system.key) || exceptCat.includes(p.system.category) || p.system.category === "marcial") continue;
      if ((Number(p.system.grade) || 0) > pc.max) issues.push(`${p.name}: ${archetype.name} limita outros Poderes ao Grau ${pc.max}.`);
    }
  }
  if (origin?.system.metaLimit && atCap > 1) issues.push("Metahumano: só um Poder pode estar no limite do Tier.");
  if (origin?.system.metaLimit && !profile.items.some(i => i.type === "trait" && i.system.tier === "limitacao")) issues.push("Metahumano: adote uma Limitação.");
  if (archetype) {
    const need = ARCHETYPE_ABILITIES[profile.tier] ?? 2;
    const have = (archetype.system.selected ?? []).length;
    if (have !== need) issues.push(`Arquétipo: escolha ${need} habilidades (escolhidas: ${have}).`);
  }
  const pax = paxBreakdown(profile);
  if (pax.remaining < 0) issues.push(`PAX excedido em ${-pax.remaining}.`);
  return issues;
}

/** Faixa da Trilha de Condições: rótulos de cada caixa. */
export function conditionLabels(boxes) {
  const n = Math.max(3, boxes);
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? "ko" : i === n - 2 ? "ferido" : "cansado"));
}

/** Classificação de um resultado de Teste/Ataque. */
export function classify(total, natural, target) {
  if (natural === 1 || total <= target - 10) return "corte";
  if ((natural === 20 && total >= target) || total >= target + 10) return "pagina-dupla";
  if (total >= target) return "sucesso";
  return "fracasso";
}

/** Penalidade de Ataques Múltiplos (o 1º ataque é 0). */
export function multiAttackPenalty(index, step = 5) { return index > 0 ? -index * step : 0; }
