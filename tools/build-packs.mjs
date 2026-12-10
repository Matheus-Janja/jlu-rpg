/**
 * Gera os compêndios a partir de tools/data/*.mjs.
 *   1. Escreve um JSON por documento em packs-src/<pack>/
 *   2. Compila cada pasta para LevelDB em packs/<pack> com @foundryvtt/foundryvtt-cli
 * Uso: npm run build:packs
 */
import { createHash } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compilePack } from "@foundryvtt/foundryvtt-cli";

import martial from "./data/powers-martial.mjs";
import super1 from "./data/powers-super-1.mjs";
import super2 from "./data/powers-super-2.mjs";
import super3 from "./data/powers-super-3.mjs";
import super4 from "./data/powers-super-4.mjs";
import super5 from "./data/powers-super-5.mjs";
import magic from "./data/powers-magic.mjs";
import tech from "./data/powers-tech.mjs";
import artifacts from "./data/powers-artifacts.mjs";
import origins from "./data/origins.mjs";
import archetypes from "./data/archetypes.mjs";
import knowledges from "./data/knowledges.mjs";
import { TRAITS, LIMITATIONS } from "./data/traits.mjs";
import equipment from "./data/equipment.mjs";
import { THREATS, CATASTROPHES } from "./data/threats.mjs";
import { CRISIS_TABLE } from "./data/crisis.mjs";
import macros from "./data/macros.mjs";
import rules from "./data/rules.mjs";
import LEGACY from "./data/legacy.mjs";
import { collectMods, sumMods, deriveHero, paxBreakdown } from "../module/rules/calc.mjs";

/** Textos dos itens próprios dos Personagens Legado (resumos escritos para este sistema). */
const LEGACY_POWER_TEXT = {
  "Mega-Bastão": "Bastão de guerra de Apokolips: arma corpo a corpo devastadora (use Potência no Dano) que também pode abrir Tubos de Explosão para viagens rápidas."
};
const LEGACY_GEAR_TEXT = {
  "Cinto de Utilidades": "Compartimentos com dispositivos para quase toda situação (arpéu, gás, explosivos, rastreadores…). Combine com o Editor o que há no cinto.",
  "Asas de Metal Enésimo": "Asas que permitem voar e anulam a gravidade (origem do Voo do personagem).",
  "Capacete do Onda Aérea": "Capacete que converte o portador em energia de rádio; é a fonte dos Poderes listados. Sem ele, os Poderes ficam indisponíveis."
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "packs-src");
const OUT = path.join(ROOT, "packs");
const stats = { coreVersion: "14.371", systemId: "jlu-rpg", systemVersion: "0.2.10" };

const ALNUM = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
export function makeId(seed) {
  const h = createHash("sha256").update(seed).digest();
  let id = "";
  for (let i = 0; i < 16; i++) id += ALNUM[h[i] % ALNUM.length];
  return id;
}
const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/* ---------- Campos do esquema: o resto vai para system.meta ---------- */
const COMMON = ["key", "description", "source", "meta"];
const SCHEMA = {
  origin: [...COMMON, "kit", "features", "auto", "kitOnly", "metaLimit", "mandatoryLimitation", "choices", "selections"],
  archetype: [...COMMON, "limitation", "abilities", "costMod", "choices", "selected", "selections"],
  power: [...COMMON, "category", "subcategory", "costPerGrade", "techniques", "choices", "abilities", "notes", "grade", "freeGrades", "granted", "grantedBy", "limited", "outOfKitAllowed", "extraTechniques", "selected", "selections"],
  knowledge: [...COMMON, "cost", "abilities", "specialty", "specialtyText", "free", "grantedBy"],
  trait: [...COMMON, "tier", "cost", "prereq", "repeatable", "auto", "options", "limitationType", "free", "grantedBy", "selection"],
  equipment: [...COMMON, "kind", "cost", "equipped", "quantity", "free", "uses", "label"]
};
function normalize(data) {
  const keep = new Set(SCHEMA[data.type]);
  const sys = { meta: {} };
  for (const [k, v] of Object.entries(data.system)) {
    if (keep.has(k) && k !== "meta") sys[k] = v;
    else if (k !== "meta") sys.meta[k] = v;
  }
  Object.assign(sys.meta, data.system.meta ?? {});
  if (data.type === "power") sys.grade ??= 1;
  if (data.type === "equipment") sys.equipped ??= data.system.kind === "armor" ? false : true;
  return sys;
}

/* ---------- Ícones ---------- */
const POWER_ICON = { marcial: "icons/svg/combat.svg", super: "icons/svg/lightning.svg", magia: "icons/svg/aura.svg", tecnologia: "icons/svg/pawprint.svg", artefato: "icons/svg/holy-shield.svg" };
const ICON = {
  origin: "icons/svg/village.svg", archetype: "icons/svg/mystery-man.svg", knowledge: "icons/svg/book.svg",
  trait: "icons/svg/upgrade.svg", limitation: "icons/svg/downgrade.svg",
  weapon: "icons/svg/sword.svg", material: "icons/svg/crystal-cluster.svg", armor: "icons/svg/shield.svg", gadget: "icons/svg/item-bag.svg"
};
function iconFor(d) {
  if (d.type === "power") return d.system.category === "tecnologia" ? "icons/svg/clockwork.svg" : POWER_ICON[d.system.category] ?? "icons/svg/lightning.svg";
  if (d.type === "trait") return d.system.tier === "limitacao" ? ICON.limitation : ICON.trait;
  if (d.type === "equipment") return ICON[d.system.kind] ?? ICON.gadget;
  return ICON[d.type] ?? "icons/svg/item-bag.svg";
}

function itemDoc(pack, data, folder = null) {
  const _id = makeId(`${pack}:${data.type}:${data.system.key ?? data.name}`);
  return {
    _id, _key: `!items!${_id}`, name: data.name, type: data.type, img: iconFor(data),
    system: normalize(data), effects: [], folder, sort: 0, flags: {}, ownership: { default: 0 }, _stats: stats
  };
}
function folderDoc(pack, name, type = "Item", sort = 0) {
  const _id = makeId(`${pack}:folder:${name}`);
  return { _id, _key: `!folders!${_id}`, name, type, sorting: "a", folder: null, sort, color: null, flags: {}, description: "" };
}

const packs = {};

// Poderes por categoria
{
  const all = [...martial, ...super1, ...super2, ...super3, ...super4, ...super5, ...magic, ...tech, ...artifacts];
  const cats = { marcial: "Treinamentos Marciais", super: "Superpoderes", magia: "Magia", tecnologia: "Tecnologia", artefato: "Artefatos" };
  const folders = Object.fromEntries(Object.entries(cats).map(([k, n], i) => [k, folderDoc("poderes", n, "Item", i)]));
  packs.poderes = [...Object.values(folders), ...all.map(d => itemDoc("poderes", d, folders[d.system.category]?._id ?? null))];
}
packs.origens = origins.map(d => itemDoc("origens", d));
packs.arquetipos = archetypes.map(d => itemDoc("arquetipos", d));
packs.conhecimentos = knowledges.map(d => itemDoc("conhecimentos", d));
{
  const tiers = { simples: "Traços Simples", intermediario: "Traços Intermediários", avancado: "Traços Avançados", limitacao: "Limitações" };
  const folders = Object.fromEntries(Object.entries(tiers).map(([k, n], i) => [k, folderDoc("tracos", n, "Item", i)]));
  packs.tracos = [...Object.values(folders), ...[...TRAITS, ...LIMITATIONS].map(d => itemDoc("tracos", d, folders[d.system.tier]._id))];
}
{
  const kinds = { weapon: "Armas", material: "Materiais Especiais", armor: "Armaduras", gadget: "Apetrechos" };
  const folders = Object.fromEntries(Object.entries(kinds).map(([k, n], i) => [k, folderDoc("equipamentos", n, "Item", i)]));
  packs.equipamentos = [...Object.values(folders), ...equipment.map(d => itemDoc("equipamentos", d, folders[d.system.kind]._id))];
}

// Ameaças, Vilões e Catástrofes
{
  const ATTR = ["potencia", "precisao", "agilidade", "resistencia", "espirito", "mente"];
  const TIER_DET = { E: 5, D: 12, C: 15, B: 20, A: 30, S: 50 };
  const fNames = ["Tier E", "Tier D", "Tier C", "Tier B", "Tier A", "Tier S", "Vilões", "Catástrofes"];
  const folders = Object.fromEntries(fNames.map((n, i) => [n, { ...folderDoc("ameacas", n, "Actor", i), sorting: "a" }]));
  const docs = [];
  const range = r => (r === "adjacente" ? "" : r || "");
  // Poderes do texto da ficha → itens embutidos clonados do compêndio
  const powerBy = {};
  for (const d of packs.poderes) if (d._key.startsWith("!items!")) { powerBy[slug(d.name)] = d; powerBy[d.system.key] = d; }
  const SENSE = { olfato: "olfato-especial", audicao: "audicao-especial", visao: "visao-especial" };
  const UPGRADE_ALIAS = { "propulsores-de-voo-submerso": "propulsores-de-voo", sensores: "pacote-de-sensores", "campo-de-forca": "gerador-de-campo-de-forca" };
  const threatWarn = [];
  const threatPowers = (t, actorId) => {
    const items = [];
    for (const raw of (t.powers ?? "").split(/,(?![^(]*\))/).map(x => x.trim()).filter(Boolean)) {
      const m = raw.match(/^(.+?)\s+G(\d)\s*(?:\((.*)\))?$/);
      if (!m) { threatWarn.push(`${t.name}: ignorado "${raw}"`); continue; }
      let [, name, g, inner] = m;
      let key = slug(name);
      if (key === "sentidos-aprimorados") key = SENSE[slug(inner ?? "").split("-")[0]] ?? "visao-especial";
      const src = powerBy[key];
      if (!src) { threatWarn.push(`${t.name}: Poder não encontrado "${name}"`); continue; }
      const it = structuredClone(src);
      const id = makeId(`ameacas:${t.name}:${items.length}:${src.name}`);
      Object.assign(it, { _id: id, _key: `!actors.items!${actorId}.${id}`, folder: null, sort: items.length * 100 });
      it._stats = { ...stats, compendiumSource: `Compendium.jlu-rpg.poderes.Item.${src._id}` };
      Object.assign(it.system, { grade: Number(g), freeGrades: 0, selected: [], extraTechniques: 0 });
      const grade = Number(g);
      const choosable = it.system.abilities.filter(a => (a.technique || a.auto?.upgrade) && a.grade <= grade);
      const names = (inner ?? "").split(",").map(x => x.trim()).filter(Boolean);
      const picked = names.map(n => choosable.find(a => a.id === (UPGRADE_ALIAS[slug(n)] ?? slug(n)))).filter(Boolean);
      if (picked.length) it.system.selected = picked.map(a => a.id);
      else if (it.system.techniques) it.system.selected = choosable.filter(a => a.technique).slice(0, grade + 1).map(a => a.id);
      else if (inner) it.system.notes = inner;
      if (names.length && picked.length < names.length && (it.system.techniques || it.system.meta?.upgrades)) threatWarn.push(`${t.name}: escolhas não reconhecidas em ${raw}`);
      items.push(it);
    }
    return items;
  };
  const img = t => t.villain ? "icons/svg/skull.svg" : t.archetypes.includes("capanga") ? "icons/svg/mystery-man.svg" : t.archetypes.includes("gigante") ? "icons/svg/statue.svg" : "icons/svg/hazard.svg";
  for (const t of THREATS) {
    const _id = makeId(`ameacas:threat:${t.name}`);
    const det = t.det || TIER_DET[t.tier];
    const villain = !!t.villain || t.archetypes.includes("vilao");
    const system = {
      tier: t.tier, archetypes: t.archetypes, villain, origin: t.origin ?? "",
      attributes: Object.fromEntries(ATTR.map(k => [k, { value: t.attributes?.[k] ?? 0 }])),
      determination: { value: det, max: det }, defense: t.def, rd: t.rd ?? 0, initiative: t.init || 10,
      conditions: 0, conditionBoxes: villain ? 6 : t.archetypes.includes("capanga") ? 1 : 3, groupArea: t.groupArea ?? "",
      attacks: (t.attacks ?? []).map(a => ({ name: a.name, bonus: a.bonus, damage: a.damage, range: range(a.range), type: a.type || "fisico", note: a.note ?? "" })),
      specials: t.specials ?? [], powers: t.powers ?? "", knowledge: t.knowledge ?? "", equipment: t.equipment ?? "", limitations: t.limitations ?? "",
      protocol: t.protocol ?? "", contingency: t.contingency ?? "", notes: "", bonuses: {}, buffs: [], combat: { attacks: 0, reactionUsed: false, turnKey: "" }
    };
    docs.push({
      _id, _key: `!actors!${_id}`, name: t.name, type: "threat", img: img({ ...t, villain }), system, items: threatPowers(t, _id), effects: [],
      folder: folders[villain ? "Vilões" : `Tier ${t.tier}`]._id, sort: 0, flags: {}, ownership: { default: 0 }, _stats: stats,
      prototypeToken: { name: t.name, actorLink: false, disposition: -1, displayBars: 40, bar1: { attribute: "determination" }, texture: { src: img({ ...t, villain }) } }
    });
  }
  for (const c of CATASTROPHES) {
    const _id = makeId(`ameacas:catastrophe:${c.name}`);
    docs.push({
      _id, _key: `!actors!${_id}`, name: c.name, type: "catastrophe", img: "icons/svg/explosion.svg",
      system: { tier: c.tier, target: c.target, impact: c.impact, disaster: { value: c.disaster, max: c.disaster }, clock: { value: 0, max: c.clock }, protocol: c.protocol, contingency: c.contingency, notes: "" },
      items: [], effects: [], folder: folders["Catástrofes"]._id, sort: 0, flags: {}, ownership: { default: 0 }, _stats: stats,
      prototypeToken: { name: c.name, actorLink: false, disposition: -1, texture: { src: "icons/svg/explosion.svg" } }
    });
  }
  packs.ameacas = [...Object.values(folders), ...docs];
  if (threatWarn.length) console.log(`ameacas — avisos:\n  ${threatWarn.join("\n  ")}`);
}

// Personagens Legado (Heróis prontos com itens embutidos clonados dos compêndios)
{
  const tierOf = { S: 0, A: 1, B: 2, C: 3, D: 4 };
  const folders = Object.fromEntries(["S", "A", "B", "C", "D"].map(t => [t, { ...folderDoc("legado", `Tier ${t}`, "Actor", tierOf[t]), sorting: "a" }]));
  const PACK_OF = { power: "poderes", origin: "origens", archetype: "arquetipos", knowledge: "conhecimentos", trait: "tracos", equipment: "equipamentos" };
  const index = {};
  for (const pack of Object.values(PACK_OF)) for (const d of packs[pack]) {
    if (!d._key.startsWith("!items!")) continue;
    (index[d.type] ??= {})[slug(d.name)] = { doc: d, pack };
    if (d.system.key) index[d.type][d.system.key] ??= { doc: d, pack };
  }
  const warn = [];
  const list = s => (s ?? "").split(";").map(x => x.trim()).filter(Boolean);
  /** "Nome (escolha)" → { custom, name, sel, hit } procurando no índice do tipo. */
  const resolve = (type, raw) => {
    const custom = raw.startsWith("*");
    const str = custom ? raw.slice(1).trim() : raw;
    if (!custom && index[type]?.[slug(str)]) return { name: str, sel: "", hit: index[type][slug(str)] };
    const m = str.match(/^(.*?)\s*\(([^()]*)\)$/);
    const name = m ? m[1].trim() : str, sel = m ? m[2].trim() : "";
    if (custom) return { custom, name, sel };
    const hit = index[type]?.[slug(name)];
    if (!hit) warn.push(`${type} não encontrado: ${raw}`);
    return { custom: !hit, name, sel, hit };
  };
  const ATTR_ORDER = ["agilidade", "potencia", "mente", "precisao", "resistencia", "espirito"];
  const imgHero = "icons/svg/mystery-man.svg";
  const docs = [];

  for (const h of LEGACY) {
    const actorId = makeId(`legado:hero:${h.alias}`);
    const items = [];
    const add = (src, pack, patch = {}) => {
      const it = structuredClone(src);
      const id = makeId(`legado:${h.alias}:${items.length}:${src.name}`);
      Object.assign(it, { _id: id, _key: `!actors.items!${actorId}.${id}`, folder: null, sort: items.length * 100 });
      it._stats = pack ? { ...stats, compendiumSource: `Compendium.jlu-rpg.${pack}.Item.${src._id}` } : stats;
      Object.assign(it.system, patch);
      items.push(it);
      return it;
    };
    const custom = (type, name, system) => itemDoc("legado", { name, type, system: { key: slug(name), source: "Modo Legado", ...system } });
    const notes = [];

    // Origem e Arquétipo
    const origin = add(index.origin[h.origin].doc, "origens");
    const arch = add(index.archetype[h.archetype].doc, "arquetipos");
    const need = { D: 2, C: 2, B: 3, A: 3, S: 4 }[h.tier];
    arch.system.selected = arch.system.abilities.slice(0, need).map(a => a.key);
    if (h.origin === "amazona") origin.system.selections = { treino: "armas-brancas" };

    // Poderes
    const powerItems = [];
    for (const raw of list(h.powers)) {
      const m = raw.match(/^(\*?)(.+?)\s+G(\d)\s*(?:\(([^)]*)\))?\s*(?:\[(.*)\])?$/);
      if (!m) { warn.push(`${h.alias}: poder ilegível: ${raw}`); continue; }
      const [, star, name, g, techs, note] = m;
      let it;
      const hit = !star && index.power[slug(name)];
      if (hit) it = add(hit.doc, hit.pack, { grade: Number(g), freeGrades: 0, selected: [], extraTechniques: 0 });
      else {
        if (!star) warn.push(`${h.alias}: poder não encontrado: ${name}`);
        it = add(custom("power", name, {
          category: "artefato", costPerGrade: 4, techniques: false, abilities: [], grade: Number(g),
          description: `<p>${LEGACY_POWER_TEXT[name] ?? "Poder próprio deste Legado, sem automação: o Editor aplica os efeitos de acordo com o Grau."}</p>`
        }), null);
      }
      if (note) { it.system.notes = note; notes.push(`<b>${name} G${g}</b>: ${note}`); }
      for (const tn of (techs ?? "").split(",").map(x => x.trim()).filter(Boolean)) {
        const ab = (it.system.abilities ?? []).find(a => (a.technique || a.auto?.upgrade) && slug(a.name) === slug(tn));
        if (ab) it.system.selected.push(ab.id);
        else warn.push(`${h.alias}: técnica/melhoria não encontrada em ${name}: ${tn}`);
      }
      powerItems.push(it);
    }
    for (const tn of list(h.extra)) {
      const target = powerItems.find(p => p.system.techniques && p.system.abilities.some(a => a.technique && slug(a.name) === slug(tn)));
      if (!target) { warn.push(`${h.alias}: Treinamento Adicional sem Treinamento: ${tn}`); continue; }
      target.system.selected.push(target.system.abilities.find(a => slug(a.name) === slug(tn)).id);
      target.system.extraTechniques += 1;
    }
    // Poderes e Traços concedidos pela Origem
    for (const gr of origin.system.auto?.grants ?? []) {
      const have = powerItems.find(p => p.system.key === gr.power);
      if (have) have.system.freeGrades = Math.min(gr.grade, have.system.grade);
      else add(index.power[gr.power].doc, "poderes", { grade: gr.grade, freeGrades: gr.grade, granted: true, grantedBy: origin.name, selected: [] });
    }

    // Traços
    const traitKeys = new Set();
    for (const raw of list(h.traits)) {
      const r = resolve("trait", raw);
      const it = r.custom ? add(custom("trait", r.name, { tier: "simples", cost: 0, free: true, description: "<p>Traço próprio deste Legado.</p>" }), null) : add(r.hit.doc, r.hit.pack);
      it.system.selection = r.sel;
      traitKeys.add(it.system.key);
    }
    for (const k of origin.system.auto?.grantTraits ?? []) if (!traitKeys.has(k)) add(index.trait[k].doc, "tracos", { free: true, grantedBy: origin.name });
    for (const [name, text] of h.specials ?? []) add(custom("trait", name, { tier: "simples", cost: 0, free: true, description: `<p><b>Habilidade Especial.</b> ${text}</p>` }), null);

    // Limitações (a do Arquétipo já vem com ele)
    for (const raw of list(h.limitations)) {
      const r = raw.startsWith("*") ? resolve("trait", raw) : (() => {
        const m = raw.match(/^(.*?)\s*\(([^()]*)\)$/);
        const name = m ? m[1].trim() : raw;
        if (slug(name) === slug(arch.system.limitation?.name ?? "")) return { archetype: true, sel: m ? m[2].trim() : "" };
        return resolve("trait", raw);
      })();
      if (r.archetype) {
        const ch = arch.system.choices?.[0];
        if (r.sel && ch) arch.system.selections = { [ch.key]: r.sel };
        continue;
      }
      const it = r.custom
        ? add(custom("trait", r.name, { tier: "limitacao", cost: 0, free: true, description: "<p>Limitação própria deste Legado: o Editor aplica seus efeitos na narrativa.</p>" }), null)
        : add(r.hit.doc, r.hit.pack);
      it.system.selection = r.sel;
    }

    // Conhecimentos e Equipamento
    for (const raw of list(h.knowledges)) {
      const r = resolve("knowledge", raw);
      if (r.custom) continue;
      add(r.hit.doc, r.hit.pack, { specialtyText: r.sel });
    }
    for (const raw of list(h.equipment)) {
      const r = resolve("equipment", raw);
      const it = r.custom
        ? add(custom("equipment", r.name, { kind: "gadget", cost: 0, free: true, equipped: true, quantity: 1, description: `<p>${LEGACY_GEAR_TEXT[r.name] ?? "Equipamento próprio deste Legado."}</p>` }), null)
        : add(r.hit.doc, r.hit.pack);
      if (r.sel) it.system.label = r.sel;
      it.system.equipped = true;
    }

    // Atributos: o livro dá o valor final; desconta os bônus passivos (Origem, Poderes, Armaduras…)
    const profile = { tier: h.tier, attributes: {}, paxBonus: 0, detBought: 0, bonuses: {}, buffs: [], selections: {}, items: items.map(i => ({ name: i.name, type: i.type, system: i.system })) };
    const t = { D: 1, C: 2, B: 3, A: 4, S: 5 }[h.tier];
    const { sums } = sumMods(collectMods(profile).filter(m => m.target.startsWith("attr.")), { t });
    ATTR_ORDER.forEach((k, i) => { profile.attributes[k] = h.attrs[i] - (sums[`attr.${k}`] ?? 0); });
    const d0 = deriveHero(profile);
    profile.detBought = Math.max(0, h.book.det - d0.determinationMax);
    const derived = deriveHero(profile);
    const pax = paxBreakdown(profile);
    profile.paxBonus = Math.max(0, pax.spent - pax.available);
    const base = items.find(i => i.type === "trait" && i.system.key === "base-de-operacoes")?.system.selection ?? "";

    const b = h.book;
    const biography = [
      `<p>${h.concept}</p>`,
      `<h3>Referência do livro</h3><p>Determinação ${b.det} · Defesa ${b.def} · RD ${b.rd} · Iniciativa ${b.init} · Ataque ${b.atk} · Dano ${b.dmg}</p>`,
      notes.length ? `<h3>Observações dos Poderes</h3><ul>${notes.map(n => `<li>${n}</li>`).join("")}</ul>` : "",
      `<p><i>Personagem Legado: não segue o limite de PAX da criação. Habilidades de Arquétipo e Técnicas podem ser trocadas pelo jogador conforme o estilo desejado.</i></p>`
    ].join("");

    docs.push({
      _id: actorId, _key: `!actors!${actorId}`, name: h.alias, type: "hero", img: imgHero,
      system: {
        tier: h.tier, attributes: Object.fromEntries(ATTR_ORDER.map(k => [k, { value: profile.attributes[k] }])),
        determination: { value: derived.determinationMax, temp: 0 }, detBought: profile.detBought, paxBonus: profile.paxBonus,
        conditions: 0, plotPoints: 0, bonuses: {}, buffs: [], selections: {}, identity: h.identity ?? "secreta",
        details: { alias: h.alias, realName: h.realName, concept: h.concept, motivation: "", base, biography },
        combat: { attacks: 0, reactionUsed: false, turnKey: "" }, chargen: { complete: true, step: 0 }
      },
      items, effects: [], folder: folders[h.tier]._id, sort: 0, flags: { "jlu-rpg": { legacy: true } }, ownership: { default: 0 }, _stats: stats,
      prototypeToken: { name: h.alias, actorLink: true, disposition: 1, displayBars: 40, bar1: { attribute: "determination" }, texture: { src: imgHero } }
    });
    const diff = [["Det", derived.determinationMax, b.det], ["Def", derived.defense, b.def], ["Ini", derived.initiative, parseInt(b.init)]].filter(([, a, e]) => a !== e);
    if (diff.length) warn.push(`${h.alias}: derivado ≠ livro → ${diff.map(([n, a, e]) => `${n} ${a}/${e}`).join(", ")}`);
  }
  packs.legado = [...Object.values(folders).filter(f => docs.some(d => d.folder === f._id)), ...docs];
  if (warn.length) console.log(`legado — avisos:\n  ${warn.join("\n  ")}`);
}

// Tabela do Dado de Crise
{
  const _id = makeId("tabelas:dado-de-crise");
  const results = CRISIS_TABLE.map(([name, text], i) => {
    const rid = makeId(`tabelas:dado-de-crise:${i + 1}`);
    return {
      _id: rid, _key: `!tables.results!${_id}.${rid}`, type: "text", name, description: `<p>${text}</p>`, text: `<b>${name}</b> ${text}`,
      img: "icons/svg/d20-black.svg", range: [i + 1, i + 1], weight: 1, drawn: false, flags: {}, _stats: stats
    };
  });
  packs.tabelas = [{
    _id, _key: `!tables!${_id}`, name: "Dado de Crise", img: "icons/svg/d20-black.svg",
    description: "<p>Role quando o 1d6 do fim da Cena for menor ou igual aos Pontos de Roteiro usados na Edição.</p>",
    formula: "1d20", replacement: true, displayRoll: true, results, folder: null, sort: 0, flags: {}, ownership: { default: 0 }, _stats: stats
  }];
}

// Regras Rápidas
packs.regras = rules.map(j => {
  const _id = makeId(`regras:${j.name}`);
  const pages = j.pages.map(([name, content], i) => {
    const pid = makeId(`regras:${j.name}:${name}`);
    return { _id: pid, _key: `!journal.pages!${_id}.${pid}`, name, type: "text", title: { show: true, level: 1 }, text: { content, format: 1 }, sort: (i + 1) * 100000, flags: {}, ownership: { default: -1 }, _stats: stats };
  });
  return { _id, _key: `!journal!${_id}`, name: j.name, pages, folder: null, sort: 0, flags: {}, ownership: { default: 0 }, _stats: stats };
});

// Macros
packs.macros = macros.map(m => {
  const _id = makeId(`macros:${m.name}`);
  return { _id, _key: `!macros!${_id}`, ...m, folder: null, sort: 0, flags: {}, ownership: { default: 0 }, author: null, _stats: stats };
});

// Checagens
for (const [name, docs] of Object.entries(packs)) {
  const ids = new Set();
  for (const d of docs) {
    if (ids.has(d._id)) throw new Error(`ID duplicado em ${name}: ${d.name}`);
    ids.add(d._id);
  }
}

await rm(SRC, { recursive: true, force: true });
await rm(OUT, { recursive: true, force: true });
for (const [name, docs] of Object.entries(packs)) {
  const dir = path.join(SRC, name);
  await mkdir(dir, { recursive: true });
  for (const d of docs) {
    const prefix = d._key.startsWith("!folders!") ? "_folder_" : "";
    await writeFile(path.join(dir, `${prefix}${slug(d.name)}_${d._id}.json`), JSON.stringify(d, null, 2));
  }
  await compilePack(dir, path.join(OUT, name), { log: false });
  console.log(`${name}: ${docs.length} documentos`);
}
