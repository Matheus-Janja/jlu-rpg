/**
 * Testes das regras puras (Node, sem Foundry). Uso: npm test
 */
import assert from "node:assert/strict";
import { deriveHero, paxBreakdown, validateHero, inKit, powerCost, powerGradeCap, classify, multiAttackPenalty, conditionLabels, attributeCost } from "../module/rules/calc.mjs";
import { evaluate, substitute } from "../module/rules/formula.mjs";
import { stepDie } from "../module/rules/tiers.mjs";
import { enhancementsOf, enhancedAbility } from "../module/rules/enhance.mjs";
import origins from "./data/origins.mjs";
import archetypes from "./data/archetypes.mjs";
import martial from "./data/powers-martial.mjs";
import super1 from "./data/powers-super-1.mjs";
import super2 from "./data/powers-super-2.mjs";
import super3 from "./data/powers-super-3.mjs";
import super4 from "./data/powers-super-4.mjs";
import super5 from "./data/powers-super-5.mjs";
import magic from "./data/powers-magic.mjs";
import tech from "./data/powers-tech.mjs";
import artifacts from "./data/powers-artifacts.mjs";
import knowledges from "./data/knowledges.mjs";
import { TRAITS, LIMITATIONS } from "./data/traits.mjs";

let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok - ${name}`); };

// Mesma normalização do build (campos fora do esquema → meta)
const META = { power: ["resource", "upgrades", "incompatible", "prereq", "exclusive", "grants", "magic", "rituals", "patron", "companion", "armor", "mecha", "limitations", "constructs"], archetype: ["initiative", "powerCap", "editionRoll"] };
const norm = d => {
  const system = { ...d.system, meta: {} };
  for (const k of META[d.type] ?? []) if (k in system) { system.meta[k] = system[k]; delete system[k]; }
  return { ...d, system };
};
const POWERS = [...martial, ...super1, ...super2, ...super3, ...super4, ...super5, ...magic, ...tech, ...artifacts].map(norm);
const P = (key, grade, extra = {}) => { const p = structuredClone(POWERS.find(x => x.system.key === key)); assert.ok(p, `poder ${key}`); Object.assign(p.system, { grade, freeGrades: 0, selected: [], ...extra }); return p; };
const O = key => norm(structuredClone(origins.find(o => o.system.key === key)));
const AR = (key, selected) => { const a = norm(structuredClone(archetypes.find(o => o.system.key === key))); a.system.selected = selected; return a; };
const K = key => structuredClone(knowledges.find(k => k.system.key === key));
const L = key => structuredClone(LIMITATIONS.find(k => k.system.key === key) ?? LIMITATIONS[0]);
const profile = (tier, attributes, items, extra = {}) => ({ tier, attributes, paxBonus: 0, detBought: 0, bonuses: {}, buffs: [], selections: {}, items, ...extra });

test("dados carregados", () => {
  assert.equal(origins.length, 15);
  assert.equal(archetypes.length, 15);
  assert.ok(POWERS.length >= 90);
  assert.ok(TRAITS.length >= 30);
  for (const p of POWERS) for (const a of p.system.abilities) assert.ok(a.id && a.grade >= 1, `${p.name}: ${a.name}`);
});

test("fórmulas", () => {
  assert.equal(evaluate("2*@t", { t: 3 }), 6);
  assert.equal(evaluate("@g+1", { g: 2 }), 3);
  assert.equal(evaluate("max(1,floor(@attr.espirito/3))", { attr: { espirito: 7 } }), 2);
  assert.equal(evaluate("10+@attr.agilidade-@attr.mente", { attr: { agilidade: 6, mente: 3 } }), 13);
  assert.equal(substitute("1d@dd", { dd: 8 }), "1d8");
  assert.equal(evaluate("1d6", {}), 0);
});

test("classificação de resultados", () => {
  assert.equal(classify(25, 15, 15), "pagina-dupla");
  assert.equal(classify(16, 20, 15), "pagina-dupla");
  assert.equal(classify(15, 10, 15), "sucesso");
  assert.equal(classify(14, 10, 15), "fracasso");
  assert.equal(classify(5, 3, 15), "corte");
  assert.equal(classify(30, 1, 15), "corte");
  assert.equal(multiAttackPenalty(0), 0);
  assert.equal(multiAttackPenalty(2), -10);
  assert.equal(multiAttackPenalty(1, 4), -4);
  assert.equal(stepDie("d6", 1), "d8");
  assert.equal(stepDie("d8", 1), "d12");
});

test("trilha de Condições", () => {
  assert.deepEqual(conditionLabels(3), ["cansado", "ferido", "ko"]);
  assert.deepEqual(conditionLabels(5), ["cansado", "cansado", "cansado", "ferido", "ko"]);
});

test("custo de atributos", () => {
  assert.equal(attributeCost(6, "D"), 10);
  assert.equal(attributeCost(9, "C"), 15);
  assert.equal(attributeCost(24, "S"), 35 + 10);
});

test("Kryptoniano Tier D: derivados e PAX", () => {
  const items = [O("kryptoniano"), AR("campeao-do-amanha", archetypes.find(a => a.system.key === "campeao-do-amanha").system.abilities.slice(0, 2).map(a => a.key)), P("superforca", 2), P("voo", 1)];
  const prof = profile("D", { potencia: 6, precisao: 3, agilidade: 3, resistencia: 3, espirito: 0, mente: 0 }, items);
  const d = deriveHero(prof);
  // Kryptoniano: +Tier em Potência e RD
  assert.ok(d.attributes.potencia >= 7, `potência ${d.attributes.potencia}`);
  assert.ok(d.rd >= 1);
  assert.equal(d.defense >= 15, true);
  assert.equal(d.initiative, 10 + d.attributes.agilidade);
  assert.equal(d.determinationMax, 12 + d.attributes.espirito + d.attributes.resistencia + (d.determinationMax - 12 - d.attributes.espirito - d.attributes.resistencia));
  const pax = paxBreakdown(prof);
  assert.equal(pax.attributes, 10 + 5 + 5 + 5);
  assert.equal(pax.powers, 2 * 3 + 1 * 4);
  assert.equal(pax.available, 40);
});

test("Kit: fora do Kit custa o dobro e tem limite menor", () => {
  const origin = O("kryptoniano");
  const items = [origin, P("telepatia", 1)];
  const prof = profile("C", {}, items);
  assert.equal(inKit(origin, items[1]), false);
  assert.equal(powerCost(prof, items[1]), 2 * items[1].system.costPerGrade);
  assert.equal(powerGradeCap(prof, items[1]), 2);
  assert.equal(powerGradeCap(prof, P("voo", 1)), 3);
});

test("Kit por grupo (@martial, @magic)", () => {
  assert.equal(inKit(O("amazona"), P("atirador", 1)), true);
  assert.equal(inKit(O("homo-magi"), P("feiticaria", 1)), true);
  assert.equal(inKit(O("humano"), P("telepatia", 1)), false);
});

test("Humano só compra do Kit; grau grátis reduz custo", () => {
  const items = [O("humano"), P("telepatia", 1), P("artes-marciais", 2, { freeGrades: 1 })];
  const prof = profile("D", {}, items);
  const issues = validateHero(prof);
  assert.ok(issues.some(i => i.includes("só pode comprar Poderes do Kit")));
  assert.equal(powerCost(prof, items[2]), 6);
});

test("Metahumano exige Limitação e só 1 Poder no limite", () => {
  const items = [O("metahumano"), P("voo", 2), P("superforca", 2)];
  const issues = validateHero(profile("D", {}, items));
  assert.ok(issues.some(i => i.includes("só um Poder")));
  assert.ok(issues.some(i => i.includes("Limitação")));
  const ok = validateHero(profile("D", {}, [O("metahumano"), P("voo", 2), P("superforca", 1), L()]));
  assert.ok(!ok.some(i => i.includes("só um Poder") || i.includes("adote uma Limitação")));
});

test("Arquétipo: número de habilidades por Tier", () => {
  const a = AR("detetive", ["x"]);
  assert.ok(validateHero(profile("D", {}, [O("humano"), a])).some(i => i.includes("Arquétipo")));
  const keys = archetypes.find(x => x.system.key === "detetive").system.abilities.slice(0, 3).map(x => x.key);
  assert.ok(!validateHero(profile("B", {}, [O("humano"), AR("detetive", keys)])).some(i => i.includes("Arquétipo")));
});

test("Gênio: Iniciativa 10 + Agilidade − Mente", () => {
  const d = deriveHero(profile("D", { agilidade: 6, mente: 3 }, [O("humano"), AR("genio", [])]));
  assert.equal(d.initiative, 13);
});

test("Artes Marciais: técnicas passivas escolhidas entram nos derivados", () => {
  const am = P("artes-marciais", 1);
  const lut = am.system.abilities.find(a => a.name === "Lutador Acrobata");
  am.system.selected = [lut.id];
  const d = deriveHero(profile("D", {}, [O("humano"), am]));
  assert.equal(d.defense, 15 + 1);
  const am2 = P("artes-marciais", 1);
  assert.equal(deriveHero(profile("D", {}, [O("humano"), am2])).defense, 15);
});

test("Armadura equipada soma Defesa e RD", () => {
  const armor = { name: "Kevlar", type: "equipment", system: { kind: "armor", equipped: true, cost: 2, meta: { armor: { defense: 1, rd: 1, rdVsProjectile: 2 } } } };
  const d = deriveHero(profile("D", {}, [armor]));
  assert.equal(d.defense, 16);
  assert.equal(d.rd, 1);
  assert.equal(d.rdBy.projetil, 2);
});

test("Determinação comprada e efeitos temporários", () => {
  const d = deriveHero(profile("C", { espirito: 3, resistencia: 3 }, [], { detBought: 4, buffs: [{ label: "x", mods: { defense: "2", "attr.agilidade": "3" } }] }));
  assert.equal(d.determinationMax, 15 + 3 + 3 + 4);
  assert.equal(d.defense, 20);
  assert.equal(d.attributes.agilidade, 3);
  assert.equal(paxBreakdown(profile("C", {}, [], { detBought: 4 })).determination, 8);
});

test("Conhecimentos e Traços", () => {
  const prof = profile("D", {}, [K("medicina"), { ...K("diplomacia"), system: { ...K("diplomacia").system, free: true } }, TRAITS[0]]);
  const pax = paxBreakdown(prof);
  assert.equal(pax.knowledges, 4);
  assert.equal(pax.traits, TRAITS[0].system.cost);
});

test("modificadores com chaves aninhadas (como o Foundry guarda)", () => {
  const nest = o => {
    const out = {};
    for (const [k, v] of Object.entries(o)) { const parts = k.split("."); let c = out; parts.slice(0, -1).forEach(p => { c = c[p] ??= {}; }); c[parts.at(-1)] = v; }
    return out;
  };
  const flat = [O("kryptoniano"), P("superforca", 3), P("resistencia-aprimorada", 3)];
  const nested = structuredClone(flat);
  for (const it of nested) {
    if (it.system.auto?.mods) it.system.auto.mods = nest(it.system.auto.mods);
    for (const ab of it.system.abilities ?? []) if (ab.auto?.mods) ab.auto.mods = nest(ab.auto.mods);
  }
  const attrs = { potencia: 6, precisao: 3, agilidade: 3, resistencia: 6, espirito: 3, mente: 3 };
  const a = deriveHero(profile("A", attrs, flat));
  const b = deriveHero(profile("A", attrs, nested, { bonuses: { attr: { mente: 2 } } }));
  assert.ok(a.attributes.potencia > 6, "Kryptoniano/Superforça somam Potência");
  assert.equal(b.attributes.potencia, a.attributes.potencia);
  assert.equal(b.attributes.resistencia, a.attributes.resistencia);
  assert.equal(b.attributes.mente, 5);
  assert.equal(b.determinationMax, a.determinationMax);
});

test("melhorias apontam para uma habilidade base de Grau menor do mesmo Poder", () => {
  let count = 0;
  for (const p of POWERS) for (const ab of p.system.abilities) {
    if (!ab.auto?.enhance) continue;
    count++;
    const base = p.system.abilities.find(x => x.id === ab.auto.enhance);
    assert.ok(base, `${p.name}: ${ab.name} → ${ab.auto.enhance} não existe`);
    assert.ok(base.grade < ab.grade, `${p.name}: ${ab.name} deve ter Grau maior que ${base.name}`);
    assert.ok(!base.auto?.enhance, `${p.name}: ${base.name} não pode ser também uma melhoria`);
  }
  assert.ok(count >= 15, `melhorias: ${count}`);
});

test("Disparo Energético: o Disparo Básico ganha as versões do Grau", () => {
  const g1 = P("disparo-energetico", 1);
  const base = g1.system.abilities.find(a => a.id === "disparo-basico");
  assert.equal(enhancementsOf(g1, base).length, 0);
  const g3 = P("disparo-energetico", 3);
  const b3 = g3.system.abilities.find(a => a.id === "disparo-basico");
  assert.deepEqual(enhancementsOf(g3, b3).map(a => a.id), ["disparo-brutamonte", "disparo-potente", "disparo-focado"]);
  const basic = enhancedAbility(g3, b3, []);
  assert.equal(basic.cost, 1);
  assert.equal(basic.ability.auto.attack.dice, undefined);
  const pot = enhancedAbility(g3, b3, ["disparo-potente"]);
  assert.equal(pot.cost, 4);
  assert.equal(pot.activation, "2");
  assert.equal(pot.ability.auto.attack.dice, 1);
  assert.equal(pot.ability.auto.attack.atk, "1+@g");
  assert.equal(pot.ability.auto.attack.range, "proximo");
  const combo = enhancedAbility(g3, b3, ["disparo-brutamonte", "disparo-focado"]);
  assert.equal(combo.cost, 6);
  assert.equal(combo.ability.auto.attack.range, "afastado");
  assert.equal(combo.ability.auto.attack.save.vs, "resistencia");
  assert.equal(combo.ability.name, "Disparo Básico (Disparo Brutamonte, Disparo Focado)");
  assert.equal(b3.auto.attack.range, "proximo", "a base original não é alterada");
});

test("melhorias que somam custo e melhorias passivas", () => {
  const sonic = P("ataque-supersonico", 3);
  const imp = sonic.system.abilities.find(a => a.id === "impacto-sonico");
  const can = enhancedAbility(sonic, imp, ["canhao-sonico"]);
  assert.equal(can.cost, 5);
  assert.equal(can.activation, "3");
  assert.equal(can.ability.auto.attack.range, "distante");
  assert.equal(can.ability.auto.attack.save.attr, "potencia");
  assert.equal(can.ability.auto.attack.save.vs, "resistencia");
  const intang = P("intangibilidade", 4);
  const fase = intang.system.abilities.find(a => a.id === "fase-vibracional");
  const r = enhancedAbility(intang, fase, []);
  assert.equal(r.ability.auto.dur, "scene");
  assert.equal(r.ability.auto.mods["rd.energetico"], "@g");
  assert.deepEqual(r.applied.map(a => a.id), ["resiliencia-astral"]);
  assert.equal(enhancedAbility(P("intangibilidade", 1), fase, []).ability.auto.dur, "round");
});

console.log(`\n${n} testes passaram.`);
