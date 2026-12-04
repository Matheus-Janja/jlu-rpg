import { JLU, SYSTEM_ID } from "../config.mjs";
import { ATTRIBUTES, THREAT_TIERS } from "../rules/tiers.mjs";
import { rollTest } from "../rolls/dice.mjs";
import { threatAttack, opposedTest } from "../rolls/combat.mjs";
import { editorState, setEditorState } from "../rolls/actions.mjs";
import { THREAT_ARCHETYPE_INFO, VILLAIN_TACTICS } from "./threat-info.mjs";
import { fixArrayFields } from "../helpers/form.mjs";
import { abilityView, groupEnhancements } from "./hero-sheet.mjs";
import { abilityActive } from "../rules/calc.mjs";
import { useAbility, itemToChat } from "../rolls/abilities.mjs";

const { HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const TPL = p => `systems/${SYSTEM_ID}/templates/actor/${p}`;

export class ThreatSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["jlu", "sheet", "actor", "threat"],
    position: { width: 720, height: 820 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      rollAttr: ThreatSheet.#rollAttr,
      attack: ThreatSheet.#attack,
      addAttack: ThreatSheet.#addAttack,
      delAttack: ThreatSheet.#delAttack,
      addSpecial: ThreatSheet.#addSpecial,
      delSpecial: ThreatSheet.#delSpecial,
      condition: ThreatSheet.#condition,
      status: ThreatSheet.#status,
      tactic: ThreatSheet.#tactic,
      special: ThreatSheet.#special,
      applyTier: ThreatSheet.#applyTier,
      det: ThreatSheet.#det,
      villainBoxes: ThreatSheet.#villainBoxes,
      useAbility: ThreatSheet.#useAbility,
      grade: ThreatSheet.#grade,
      toggleSelect: ThreatSheet.#toggleSelect,
      editItem: ThreatSheet.#editItem,
      deleteItem: ThreatSheet.#deleteItem,
      chatItem: ThreatSheet.#chatItem,
      openPack: ThreatSheet.#openPack,
      opposed: ThreatSheet.#opposed
    }
  };

  static PARTS = { body: { template: TPL("threat.hbs"), scrollable: [".body"] } };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const a = this.actor; const s = a.system;
    Object.assign(ctx, {
      actor: a, system: s, config: JLU, editable: this.isEditable,
      tierOptions: Object.fromEntries(Object.keys(THREAT_TIERS).map(k => [k, `Tier ${k}`])),
      damageTypes: JLU.damageTypes, ranges: { "": "Corpo a corpo", ...JLU.ranges },
      attributes: ATTRIBUTES.map(k => ({ key: k, label: game.i18n.localize(JLU.attributes[k]), value: s.attributes[k].value })),
      archetypeList: Object.entries(JLU.threatArchetypes).map(([k, label]) => ({ k, label, checked: s.archetypes.includes(k) })),
      archetypeSpecials: s.archetypes.flatMap(k => (THREAT_ARCHETYPE_INFO[k]?.specials ?? []).map(sp => ({ ...sp, from: JLU.threatArchetypes[k] }))),
      conditions: s.conditionTrack.map((c, i) => ({ i, label: JLU.conditionLabels[c], kind: c, checked: i < s.conditions })),
      statuses: Object.entries(JLU.statuses).filter(([k]) => !["ko", "dead"].includes(k)).map(([id, st]) => ({ id, ...st, active: a.statuses.has(id) })),
      detPct: Math.round(100 * s.determination.value / Math.max(1, s.determination.max)),
      tactics: s.villain || s.archetypes.includes("vilao") ? VILLAIN_TACTICS : [],
      editionPoints: editorState().editionPoints,
      isGM: game.user.isGM
    });
    ctx.powerItems = a.items.filter(i => i.type === "power").sort((x, y) => x.name.localeCompare(y.name)).map(p => {
      const sel = p.system.techniques || !!p.system.meta?.upgrades;
      const all = groupEnhancements((p.system.abilities ?? []).map((ab, i) => ({ ...abilityView(p, ab, i), active: abilityActive(p, ab), selectable: sel && (ab.technique || ab.auto?.upgrade), selected: (p.system.selected ?? []).includes(ab.id), gradeOk: ab.grade <= p.system.grade })));
      const abilities = all.filter(ab => ab.gradeOk);
      return { id: p.id, name: p.name, img: p.img, grade: p.system.grade, abilities, locked: all.length - abilities.length, notes: p.system.notes };
    });
    ctx.notesField = s.schema.fields.notes;
    ctx.notesHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(s.notes, { relativeTo: a });
    return ctx;
  }

  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData);
    return fixArrayFields(data, this.actor, ["system.attacks", "system.specials"]);
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    this.element.querySelectorAll("input[data-archetype]").forEach(el => el.addEventListener("change", async ev => {
      const k = ev.currentTarget.dataset.archetype;
      const set = new Set(this.actor.system.archetypes);
      ev.currentTarget.checked ? set.add(k) : set.delete(k);
      await this.actor.update({ "system.archetypes": [...set], "system.villain": set.has("vilao") });
    }));
  }

  static #rollAttr(ev, el) { rollTest(this.actor, { attr: el.dataset.attr }); }
  static #useAbility(ev, el) {
    const item = this.actor.items.get(el.dataset.itemId);
    useAbility(this.actor, item, el.dataset.abilityId ?? null).catch(err => { console.error(err); ui.notifications.error(`Erro ao usar ${item?.name ?? "a habilidade"}: ${err.message}`); });
  }
  static async #grade(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    await item.update({ "system.grade": Math.max(0, item.system.grade + Number(el.dataset.d)) });
  }
  static async #toggleSelect(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    const sel = new Set(item.system.selected ?? []);
    const id = el.dataset.abilityId;
    sel.has(id) ? sel.delete(id) : sel.add(id);
    await item.update({ "system.selected": [...sel] });
  }
  static #editItem(ev, el) { this.actor.items.get(el.closest("[data-item-id]").dataset.itemId)?.sheet.render(true); }
  static async #deleteItem(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    if (item && await DialogV2.confirm({ window: { title: "Remover" }, content: `<p>Remover <b>${item.name}</b>?</p>` })) item.delete();
  }
  static #chatItem(ev, el) { itemToChat(this.actor, this.actor.items.get(el.closest("[data-item-id]").dataset.itemId)); }
  static #opposed() { opposedTest(this.actor); }
  static #openPack(ev, el) { game.packs.get(`${SYSTEM_ID}.${el.dataset.pack}`)?.render(true); }
  static #attack(ev, el) { threatAttack(this.actor, Number(el.dataset.i)); }
  static async #addAttack() {
    const list = foundry.utils.deepClone(this.actor.system.attacks);
    list.push({ name: "Ataque", bonus: this.actor.system.tierData.atk, damage: `1${this.actor.system.tierData.die}`, range: "", type: "fisico", note: "" });
    await this.actor.update({ "system.attacks": list });
  }
  static async #delAttack(ev, el) {
    const list = this.actor.system.attacks.filter((_, i) => i !== Number(el.dataset.i));
    await this.actor.update({ "system.attacks": list });
  }
  static async #addSpecial() {
    await this.actor.update({ "system.specials": [...foundry.utils.deepClone(this.actor.system.specials), { name: "Habilidade", text: "" }] });
  }
  static async #delSpecial(ev, el) {
    await this.actor.update({ "system.specials": this.actor.system.specials.filter((_, i) => i !== Number(el.dataset.i)) });
  }
  static async #condition(ev, el) {
    const i = Number(el.dataset.i);
    const cur = this.actor.system.conditions;
    const n = i < cur ? i : i + 1;
    await this.actor.update({ "system.conditions": n });
    const ko = n >= this.actor.system.boxes;
    if (ko !== this.actor.statuses.has("ko")) await this.actor.toggleStatusEffect("ko", { active: ko, overlay: true });
  }
  static #status(ev, el) { this.actor.toggleStatusEffect(el.dataset.id); }
  static async #det(ev, el) {
    const s = this.actor.system.determination;
    await this.actor.update({ "system.determination.value": Math.max(0, Math.min(s.max, s.value + Number(el.dataset.d))) });
  }
  /** Aplica os valores base da tabela de Ameaças por Tier. */
  static async #applyTier() {
    const t = THREAT_TIERS[this.actor.system.tier];
    const ok = await DialogV2.confirm({ window: { title: "Valores do Tier" }, content: `<p>Aplicar Determinação ${t.det}, Defesa ${t.def}? (o bônus de Ataque +${t.atk} e o Dado ${t.die} servem de referência para novos ataques)</p>` });
    if (ok) await this.actor.update({ "system.determination.value": t.det, "system.determination.max": t.det, "system.defense": t.def });
  }
  /** Vilão: Caixas de Condição = 2 + 1 por Herói (máx. 10). */
  static async #villainBoxes() {
    const heroes = game.actors.filter(a => a.type === "hero" && a.hasPlayerOwner).length || game.users.filter(u => !u.isGM).length;
    await this.actor.update({ "system.conditionBoxes": Math.min(10, 2 + heroes) });
  }
  static async #tactic(ev, el) {
    const t = VILLAIN_TACTICS[Number(el.dataset.i)];
    const st = editorState();
    const usePE = await DialogV2.confirm({ window: { title: t.name }, content: `<p>${t.text}</p><p>Gastar 1 Ponto de Edição? (disponíveis: ${st.editionPoints})</p>` });
    if (usePE && st.editionPoints > 0) await setEditorState({ editionPoints: st.editionPoints - 1 });
    if (t.det) {
      const s = this.actor.system.determination;
      if (t.det === "all") await this.actor.update({ "system.determination.value": s.max });
      else if (t.det < 0) await this.actor.update({ "system.determination.value": Math.max(0, s.value + t.det) });
    }
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), content: `<div class="jlu-card villain"><header><h3>Tática Vilanesca: ${t.name}</h3></header><p>${t.text}</p></div>` });
  }
  static #special(ev, el) {
    const sp = el.dataset.from === "own" ? this.actor.system.specials[Number(el.dataset.i)] : { name: el.dataset.name, text: el.dataset.text };
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), content: `<div class="jlu-card"><header><h3>${sp.name}</h3></header><p>${sp.text}</p></div>` });
  }
}

/** Ficha simples de Catástrofe: Número-Alvo, Valor de Desastre, Impacto e Relógio. */
export class CatastropheSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["jlu", "sheet", "actor", "catastrophe"],
    position: { width: 520, height: 600 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: { disaster: CatastropheSheet.#disaster, clock: CatastropheSheet.#clock }
  };
  static PARTS = { body: { template: TPL("catastrophe.hbs") } };
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.actor.system;
    return Object.assign(ctx, {
      actor: this.actor, system: s, tierOptions: Object.fromEntries(Object.keys(THREAT_TIERS).map(k => [k, `Tier ${k}`])),
      segments: Array.from({ length: s.clock.max }, (_, i) => ({ filled: i < s.clock.value })),
      contained: s.disaster.value <= 0
    });
  }
  static async #disaster(ev, el) {
    const s = this.actor.system;
    const v = Math.max(0, Math.min(s.disaster.max, s.disaster.value - Number(el.dataset.d)));
    await this.actor.update({ "system.disaster.value": v });
    if (v === 0) ChatMessage.create({ content: `<div class="jlu-card"><header><h3>${this.actor.name} contida!</h3></header></div>` });
  }
  static async #clock(ev, el) {
    const s = this.actor.system;
    const v = Math.max(0, Math.min(s.clock.max, s.clock.value + Number(el.dataset.d)));
    await this.actor.update({ "system.clock.value": v });
    if (v >= s.clock.max) ChatMessage.create({ content: `<div class="jlu-card crisis"><header><h3>${this.actor.name}: o Relógio se completou!</h3></header><p>O Local perde ${s.impact} nível(is) de Integridade.</p></div>` });
  }
}
