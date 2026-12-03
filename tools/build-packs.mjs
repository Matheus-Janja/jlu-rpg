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

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "packs-src");
const OUT = path.join(ROOT, "packs");
const stats = { coreVersion: "14.371", systemId: "jlu-rpg", systemVersion: "0.1.0" };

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
      _id, _key: `!actors!${_id}`, name: t.name, type: "threat", img: img({ ...t, villain }), system, items: [], effects: [],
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
