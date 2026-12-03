/**
 * Criação Guiada de Herói (Capítulo 4): Conceito e Tier → Origem → Arquétipo → Atributos → Poderes →
 * Conhecimentos, Traços, Limitações e Equipamento → Revisão. Calcula PAX e valida em tempo real.
 */
import { JLU, SYSTEM_ID } from "../config.mjs";
import { ATTRIBUTES, TIERS, ARCHETYPE_ABILITIES, COSTS } from "../rules/tiers.mjs";
import { paxBreakdown, validateHero, inKit, powerCost, powerGradeCap, attributeCost, deriveHero } from "../rules/calc.mjs";

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;

const STEPS = ["Conceito e Tier", "Origem", "Arquétipo", "Atributos", "Poderes", "Conhecimentos, Traços e Equipamento", "Revisão"];
const PACKS = { origins: "origens", archetypes: "arquetipos", powers: "poderes", knowledges: "conhecimentos", traits: "tracos", equipment: "equipamentos" };
const pretty = s => String(s).replace(/^@/, "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
const strip = h => String(h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

let CACHE = null;
export async function loadData() {
  if (CACHE) return CACHE;
  const out = {};
  for (const [k, p] of Object.entries(PACKS)) {
    const pack = game.packs.get(`${SYSTEM_ID}.${p}`);
    out[k] = pack ? (await pack.getDocuments()).sort((a, b) => a.name.localeCompare(b.name)) : [];
  }
  out.byKey = {};
  for (const k of Object.keys(PACKS)) for (const d of out[k]) out.byKey[`${d.type}:${d.system.key}`] = d;
  CACHE = out;
  return out;
}

export class CharacterCreator extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(options = {}) {
    super(options);
    this.actor = options.actor;
    const s = this.actor.system;
    this.state = {
      step: 0, tier: s.tier ?? "D", name: this.actor.name, alias: s.details.alias, realName: s.details.realName,
      concept: s.details.concept, identity: s.identity,
      originId: null, originSel: {}, freeKitPower: "",
      archetypeId: null, archetypeSel: [], archetypeChoices: {},
      attributes: Object.fromEntries(ATTRIBUTES.map(k => [k, 0])),
      powers: [], knowledges: [], specialty: {}, traits: [], limitations: [], equipment: [], detBought: 0,
      powerFilter: "kit", powerSearch: "", powerCat: ""
    };
  }

  static DEFAULT_OPTIONS = {
    classes: ["jlu", "chargen"],
    window: { title: "Criação Guiada de Herói", icon: "fa-solid fa-wand-magic-sparkles", resizable: true },
    position: { width: 980, height: 820 },
    actions: {
      goto: CharacterCreator.#goto, next: CharacterCreator.#next, prev: CharacterCreator.#prev,
      pickOrigin: CharacterCreator.#pickOrigin, pickArchetype: CharacterCreator.#pickArchetype,
      archAbility: CharacterCreator.#archAbility, attr: CharacterCreator.#attr,
      addPower: CharacterCreator.#addPower, removePower: CharacterCreator.#removePower, powerGrade: CharacterCreator.#powerGrade,
      powerSelect: CharacterCreator.#powerSelect, toggleList: CharacterCreator.#toggleList,
      det: CharacterCreator.#det, finish: CharacterCreator.#finish, show: CharacterCreator.#show
    }
  };

  static PARTS = { main: { template: `systems/${SYSTEM_ID}/templates/apps/chargen.hbs`, scrollable: [".pane"] } };

  get title() { return `Criação Guiada — ${this.actor.name}`; }

  /* ---------- Montagem dos itens a partir das escolhas ---------- */

  buildItems(data) {
    const st = this.state;
    const items = [];
    const origin = data.origins.find(o => o.id === st.originId);
    const archetype = data.archetypes.find(a => a.id === st.archetypeId);
    const clone = d => { const o = d.toObject(); delete o._id; o.flags = { ...(o.flags ?? {}), [SYSTEM_ID]: { chargen: true, sourceId: d.uuid } }; return o; };
    if (origin) { const o = clone(origin); o.system.selections = { ...st.originSel }; items.push(o); }
    if (archetype) { const a = clone(archetype); a.system.selected = [...st.archetypeSel]; a.system.selections = { ...st.archetypeChoices }; items.push(a); }

    // Poderes comprados
    const powers = new Map();
    for (const p of st.powers) {
      const doc = data.powers.find(x => x.id === p.id);
      if (!doc) continue;
      const o = clone(doc);
      Object.assign(o.system, { grade: p.grade, selected: [...p.selected], selections: { ...p.selections }, extraTechniques: p.extraTechniques ?? 0, limited: !!p.limited, freeGrades: 0 });
      if (st.freeKitPower === doc.system.key) o.system.freeGrades = 1;
      powers.set(doc.system.key, o);
    }
    // Concessões da Origem
    const grant = (key, grade, by) => {
      const ex = powers.get(key);
      if (ex) { ex.system.freeGrades = Math.max(ex.system.freeGrades, grade); ex.system.grade = Math.max(ex.system.grade, grade); ex.system.granted = true; ex.system.grantedBy = by; return; }
      const doc = data.byKey[`power:${key}`];
      if (!doc) return;
      const o = clone(doc);
      Object.assign(o.system, { grade, freeGrades: grade, granted: true, grantedBy: by, selected: [] });
      powers.set(key, o);
    };
    const auto = origin?.system.auto ?? {};
    for (const g of auto.grants ?? []) grant(g.power, Number(g.grade) || 1, origin.name);
    if (auto.choiceGrant && st.originSel[auto.choiceGrant.key]) grant(st.originSel[auto.choiceGrant.key], auto.choiceGrant.grade ?? 1, origin.name);
    items.push(...powers.values());

    // Conhecimentos
    const freeKn = new Set();
    if (auto.grantKnowledge) freeKn.add(auto.grantKnowledge);
    for (const [ck, map] of Object.entries(auto.choiceEffects ?? {})) { const e = map[st.originSel[ck]]; if (e?.grantKnowledge) freeKn.add(e.grantKnowledge); }
    let freePicks = (Number(auto.freeKnowledge) || 0) + (Number(auto.grantKnowledgeChoice) || 0);
    const knIds = new Set(st.knowledges);
    for (const key of freeKn) { const d = data.byKey[`knowledge:${key}`]; if (d && !knIds.has(d.id)) { const o = clone(d); o.system.free = true; o.system.grantedBy = origin.name; items.push(o); } }
    for (const id of st.knowledges) {
      const d = data.knowledges.find(x => x.id === id); if (!d) continue;
      const o = clone(d);
      if (freeKn.has(d.system.key)) { o.system.free = true; o.system.grantedBy = origin?.name ?? ""; }
      else if (freePicks > 0) { o.system.free = true; o.system.grantedBy = origin?.name ?? ""; freePicks--; }
      if (st.specialty[id]) o.system.specialtyText = st.specialty[id];
      items.push(o);
    }
    // Traços e Limitações
    const freeTraits = new Set(auto.grantTraits ?? []);
    let freeSimple = Number(auto.freeSimpleTrait) || 0;
    const trIds = new Set(st.traits);
    for (const key of freeTraits) { const d = data.byKey[`trait:${key}`]; if (d && !trIds.has(d.id)) { const o = clone(d); o.system.free = true; o.system.grantedBy = origin.name; items.push(o); } }
    for (const id of [...st.traits, ...st.limitations]) {
      const d = data.traits.find(x => x.id === id); if (!d) continue;
      const o = clone(d);
      if (freeTraits.has(d.system.key)) { o.system.free = true; o.system.grantedBy = origin?.name ?? ""; }
      else if (freeSimple > 0 && d.system.tier === "simples") { o.system.free = true; o.system.grantedBy = origin?.name ?? ""; freeSimple--; }
      items.push(o);
    }
    for (const id of st.equipment) { const d = data.equipment.find(x => x.id === id); if (d) items.push(clone(d)); }
    return items;
  }

  profile(data, items = this.buildItems(data)) {
    const st = this.state;
    return { tier: st.tier, attributes: { ...st.attributes }, paxBonus: this.actor.system.paxBonus, detBought: st.detBought, bonuses: {}, buffs: [], selections: st.originSel, items: items.map(i => ({ name: i.name, type: i.type, system: i.system })) };
  }

  /* ---------- Contexto ---------- */

  async _prepareContext() {
    const data = await loadData();
    const st = this.state;
    const tier = TIERS[st.tier];
    const items = this.buildItems(data);
    const profile = this.profile(data, items);
    const pax = paxBreakdown(profile);
    const issues = validateHero(profile);
    const derived = deriveHero(profile);
    const origin = data.origins.find(o => o.id === st.originId);
    const archetype = data.archetypes.find(a => a.id === st.archetypeId);
    const ctx = {
      st, steps: STEPS.map((label, i) => ({ i, label, active: i === st.step, done: i < st.step })), stepLabel: STEPS[st.step],
      is: Object.fromEntries(STEPS.map((_, i) => [`s${i}`, i === st.step])), first: st.step === 0, last: st.step === STEPS.length - 1,
      pax, paxPct: Math.min(100, Math.round(100 * pax.spent / Math.max(1, pax.available))), issues, derived, tier,
      tiers: Object.entries(TIERS).map(([k, v]) => ({ k, ...v, selected: k === st.tier, capLabel: v.powerCap > 10 ? "sem limite" : `G${v.powerCap}` })),
      identities: { publica: "Identidade Pública", secreta: "Identidade Secreta" }
    };

    // Origem
    ctx.origins = data.origins.map(o => ({ id: o.id, name: o.name, img: o.img, selected: o.id === st.originId, summary: strip(o.system.description), kit: o.system.kit.map(pretty).join(", ") }));
    if (origin) {
      ctx.origin = {
        name: origin.name, description: origin.system.description, features: origin.system.features, kit: origin.system.kit.map(pretty).join(", "),
        kitOnly: origin.system.kitOnly, metaLimit: origin.system.metaLimit,
        choices: (origin.system.choices ?? []).filter(c => c.options).map(c => ({ ...c, value: st.originSel[c.key] ?? "", opts: c.options.map(o => ({ v: o, label: pretty(o), sel: st.originSel[c.key] === o })) })),
        textChoices: (origin.system.choices ?? []).filter(c => !c.options).map(c => ({ ...c, value: st.originSel[c.key] ?? "" }))
      };
    }
    // Arquétipo
    const need = ARCHETYPE_ABILITIES[st.tier];
    ctx.archNeed = need;
    ctx.archetypes = data.archetypes.map(a => ({ id: a.id, name: a.name, img: a.img, selected: a.id === st.archetypeId, summary: strip(a.system.description), limitation: a.system.limitation?.name }));
    if (archetype) {
      ctx.archetype = {
        name: archetype.name, description: archetype.system.description, limitation: archetype.system.limitation,
        abilities: archetype.system.abilities.map(ab => ({ key: ab.key, name: ab.name, frequency: JLU.frequency[ab.frequency] ?? ab.frequency, description: ab.description, checked: st.archetypeSel.includes(ab.key) })),
        choices: (archetype.system.choices ?? []).filter(c => c.options).map(c => ({ ...c, opts: c.options.map(o => ({ v: o, label: o, sel: st.archetypeChoices[c.key] === o })) }))
      };
    }
    ctx.archCount = st.archetypeSel.length;

    // Atributos
    ctx.attributes = ATTRIBUTES.map(k => ({ k, label: game.i18n.localize(JLU.attributes[k]), value: st.attributes[k], total: derived.attributes[k], cost: attributeCost(st.attributes[k], st.tier), atCap: st.attributes[k] >= tier.attrCap && st.tier !== "S" }));
    ctx.derivedStats = { det: derived.determinationMax, def: derived.defense, init: derived.initiative, atk: derived.attackBonus + derived.attributes.precisao, rd: derived.rd };

    // Poderes
    const originDoc = origin ? { system: origin.system } : null;
    const chosenKeys = new Set(st.powers.map(p => data.powers.find(x => x.id === p.id)?.system.key));
    const q = st.powerSearch.toLowerCase();
    ctx.availablePowers = data.powers.filter(p => {
      if (chosenKeys.has(p.system.key)) return false;
      if (st.powerFilter === "kit" && origin && !inKit(originDoc, p)) return false;
      if (st.powerCat && p.system.category !== st.powerCat) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    }).map(p => ({ id: p.id, name: p.name, img: p.img, cost: p.system.costPerGrade, cat: JLU.powerCategories[p.system.category], kit: inKit(originDoc, p), summary: strip(p.system.description).slice(0, 220) }));
    ctx.categories = { "": "Todas", ...JLU.powerCategories };
    ctx.powerFilters = { kit: "Só do Kit", all: "Todos (fora do Kit: custo dobrado)" };
    ctx.chosenPowers = st.powers.map((p, i) => {
      const doc = data.powers.find(x => x.id === p.id);
      const it = items.find(x => x.type === "power" && x.system.key === doc.system.key);
      const sel = doc.system.techniques || !!doc.system.meta?.upgrades;
      const up = doc.system.meta?.upgrades;
      return {
        i, id: p.id, name: doc.name, grade: p.grade, cap: powerGradeCap(profile, it), cost: powerCost(profile, it), kit: inKit(originDoc, doc),
        freeKit: st.freeKitPower === doc.system.key, key: doc.system.key, granted: it.system.granted,
        selectable: sel, selectLabel: doc.system.techniques ? `Técnicas (${p.selected.length}/${p.grade + 1 + (p.extraTechniques ?? 0)})` : up ? `Melhorias (${p.selected.length}/${up.base + up.perGrade * (p.grade - 1)})` : "",
        options: sel ? doc.system.abilities.filter(ab => (ab.technique || ab.auto?.upgrade) && ab.grade <= p.grade).map(ab => ({ id: ab.id, name: ab.name, grade: ab.grade, passive: ab.activation === "passive", checked: p.selected.includes(ab.id), description: ab.description })) : [],
        choices: (doc.system.choices ?? []).filter(c => c.options).map(c => ({ ...c, opts: c.options.map(o => ({ v: o, label: pretty(o), sel: p.selections[c.key] === o })) })),
        limited: p.limited, techniques: doc.system.techniques, extraTechniques: p.extraTechniques ?? 0
      };
    });
    ctx.grantedPowers = items.filter(i => i.type === "power" && i.system.granted && !st.powers.some(p => data.powers.find(x => x.id === p.id)?.system.key === i.system.key)).map(i => `${i.name} G${i.system.grade}`);
    ctx.kitFreeOptions = ctx.chosenPowers.filter(p => p.kit).map(p => ({ key: p.key, name: p.name, sel: p.freeKit }));

    // Conhecimentos / Traços / Equipamento
    const autoO = origin?.system.auto ?? {};
    ctx.originFreebies = [
      autoO.grantKnowledge ? `Conhecimento grátis: ${pretty(autoO.grantKnowledge)}` : "",
      autoO.freeKnowledge ? `${autoO.freeKnowledge} Conhecimento(s) à escolha grátis` : "",
      autoO.grantKnowledgeChoice ? `${autoO.grantKnowledgeChoice} Conhecimento à escolha grátis` : "",
      autoO.freeSimpleTrait ? `${autoO.freeSimpleTrait} Traço Simples grátis` : "",
      (autoO.grantTraits ?? []).length ? `Traços: ${autoO.grantTraits.map(pretty).join(", ")}` : ""
    ].filter(Boolean);
    const free = new Set(items.filter(i => i.system.free).map(i => `${i.type}:${i.system.key}`));
    ctx.knowledges = data.knowledges.map(k => ({ id: k.id, name: k.name, checked: st.knowledges.includes(k.id), free: free.has(`knowledge:${k.system.key}`), specialty: k.system.specialty, specialtyText: st.specialty[k.id] ?? "", summary: strip(k.system.description) }));
    const traitRow = t => ({ id: t.id, name: t.name, cost: t.system.cost, checked: st.traits.includes(t.id) || st.limitations.includes(t.id), free: free.has(`trait:${t.system.key}`), summary: strip(t.system.description).slice(0, 240), prereq: t.system.prereq ? Object.entries(t.system.prereq).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join(", ") : "" });
    ctx.traitGroups = ["simples", "intermediario", "avancado"].map(tt => ({ label: `${JLU.traitTiers[tt]} (${COSTS.trait[tt]} PAX)`, list: data.traits.filter(t => t.system.tier === tt).map(traitRow) }));
    ctx.limitations = data.traits.filter(t => t.system.tier === "limitacao").map(traitRow);
    ctx.equipment = data.equipment.map(e => ({ id: e.id, name: e.name, cost: e.system.cost, kind: JLU.equipmentKinds[e.system.kind], checked: st.equipment.includes(e.id), summary: strip(e.system.description) }));
    ctx.detBought = st.detBought;

    // Revisão
    ctx.review = items.map(i => ({ type: game.i18n.localize(`TYPES.Item.${i.type}`), name: i.name, extra: i.type === "power" ? `Grau ${i.system.grade}${i.system.freeGrades ? ` (${i.system.freeGrades} grátis)` : ""}` : i.system.free ? "grátis" : "" }));
    return ctx;
  }

  _onRender(ctx, opts) {
    super._onRender?.(ctx, opts);
    const st = this.state;
    const el = this.element;
    el.querySelectorAll("[data-field]").forEach(inp => inp.addEventListener("change", ev => {
      const f = ev.currentTarget.dataset.field;
      const t = ev.currentTarget;
      const v = t.type === "checkbox" ? t.checked : t.type === "number" ? Number(t.value) : t.value;
      foundry.utils.setProperty(st, f, v);
      if (f === "tier") { st.archetypeSel = st.archetypeSel.slice(0, ARCHETYPE_ABILITIES[v]); }
      this.render();
    }));
    const search = el.querySelector("input[data-search]");
    if (search) search.addEventListener("input", foundry.utils.debounce(ev => { st.powerSearch = ev.target.value; this.render().then(() => { const s = this.element.querySelector("input[data-search]"); s?.focus(); s?.setSelectionRange(s.value.length, s.value.length); }); }, 300));
  }

  /* ---------- Ações ---------- */
  static #goto(ev, el) { this.state.step = Number(el.dataset.i); this.render(); }
  static #next() { this.state.step = Math.min(STEPS.length - 1, this.state.step + 1); this.render(); }
  static #prev() { this.state.step = Math.max(0, this.state.step - 1); this.render(); }
  static #pickOrigin(ev, el) {
    if (this.state.originId !== el.dataset.id) { this.state.originSel = {}; this.state.freeKitPower = ""; }
    this.state.originId = el.dataset.id; this.render();
  }
  static #pickArchetype(ev, el) {
    if (this.state.archetypeId !== el.dataset.id) { this.state.archetypeSel = []; this.state.archetypeChoices = {}; }
    this.state.archetypeId = el.dataset.id; this.render();
  }
  static #archAbility(ev, el) {
    const k = el.dataset.key; const sel = this.state.archetypeSel;
    const need = ARCHETYPE_ABILITIES[this.state.tier];
    if (sel.includes(k)) sel.splice(sel.indexOf(k), 1);
    else if (sel.length < need) sel.push(k);
    else ui.notifications.warn(`Neste Tier o Arquétipo concede ${need} habilidades.`);
    this.render();
  }
  static #attr(ev, el) {
    const k = el.dataset.k; const d = Number(el.dataset.d) * 3;
    const cap = TIERS[this.state.tier].attrCap;
    const v = Math.max(0, this.state.attributes[k] + d);
    if (d > 0 && v > cap && this.state.tier !== "S") return ui.notifications.warn(`Limite de compra do Tier: +${cap}.`);
    this.state.attributes[k] = v; this.render();
  }
  static async #addPower(ev, el) {
    const data = await loadData();
    const doc = data.powers.find(p => p.id === el.dataset.id);
    const origin = data.origins.find(o => o.id === this.state.originId);
    if (origin?.system.kitOnly && !inKit({ system: origin.system }, doc)) return ui.notifications.warn(`${origin.name} só pode comprar Poderes do próprio Kit.`);
    this.state.powers.push({ id: doc.id, grade: 1, selected: [], selections: {}, extraTechniques: 0, limited: false });
    this.render();
  }
  static #removePower(ev, el) { this.state.powers.splice(Number(el.dataset.i), 1); this.render(); }
  static async #powerGrade(ev, el) {
    const p = this.state.powers[Number(el.dataset.i)];
    p.grade = Math.max(1, p.grade + Number(el.dataset.d));
    this.render();
  }
  static #powerSelect(ev, el) {
    const p = this.state.powers[Number(el.dataset.i)];
    const id = el.dataset.ability;
    p.selected.includes(id) ? p.selected.splice(p.selected.indexOf(id), 1) : p.selected.push(id);
    this.render();
  }
  static #toggleList(ev, el) {
    const list = this.state[el.dataset.list]; const id = el.dataset.id;
    list.includes(id) ? list.splice(list.indexOf(id), 1) : list.push(id);
    this.render();
  }
  static #det(ev, el) { this.state.detBought = Math.max(0, this.state.detBought + Number(el.dataset.d)); this.render(); }
  static async #show(ev, el) {
    const doc = await fromUuid(el.dataset.uuid) ?? (await loadData())[el.dataset.coll]?.find(d => d.id === el.dataset.id);
    doc?.sheet.render(true);
  }

  static async #finish() {
    const data = await loadData();
    const issues = validateHero(this.profile(data));
    if (issues.length) {
      const ok = await DialogV2.confirm({ window: { title: "Pendências" }, content: `<p>Ainda há pendências:</p><ul>${issues.map(i => `<li>${i}</li>`).join("")}</ul><p>Criar o Herói mesmo assim?</p>` });
      if (!ok) return;
    }
    const actor = this.actor;
    const types = ["origin", "archetype", "power", "knowledge", "trait", "equipment"];
    const old = actor.items.filter(i => types.includes(i.type)).map(i => i.id);
    if (old.length) {
      const ok = await DialogV2.confirm({ window: { title: "Substituir" }, content: `<p>O Herói já possui ${old.length} item(ns) de criação. Substituí-los?</p>` });
      if (!ok) return;
      await actor.deleteEmbeddedDocuments("Item", old);
    }
    const st = this.state;
    await actor.update({
      name: st.name || actor.name, "system.tier": st.tier, "system.identity": st.identity, "system.detBought": st.detBought,
      "system.details.alias": st.alias, "system.details.realName": st.realName, "system.details.concept": st.concept,
      "system.selections": { ...st.originSel },
      ...Object.fromEntries(ATTRIBUTES.map(k => [`system.attributes.${k}.value`, st.attributes[k]])),
      "system.chargen.complete": true, "system.conditions": 0
    });
    await actor.createEmbeddedDocuments("Item", this.buildItems(data));
    await actor.update({ "system.determination.value": actor.system.determination.max });
    ui.notifications.info(`${actor.name} está pronto para a primeira Edição!`);
    this.close();
    actor.sheet.render(true);
  }
}
