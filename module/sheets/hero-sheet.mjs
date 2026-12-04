import { JLU, SYSTEM_ID } from "../config.mjs";
import { ATTRIBUTES, TIERS, ARCHETYPE_ABILITIES } from "../rules/tiers.mjs";
import { abilityActive, inKit, powerCost, powerGradeCap, modEntries } from "../rules/calc.mjs";
import { heroProfile } from "../data/models.mjs";
import { rollTest } from "../rolls/dice.mjs";
import { unarmedAttack, weaponAttack, opposedTest } from "../rolls/combat.mjs";
import { useAbility, itemToChat, baseCost } from "../rolls/abilities.mjs";
import { enhancementsOf, baseOf } from "../rules/enhance.mjs";
import { recover, inspire, tactics, usePlotPoint, interlude } from "../rolls/actions.mjs";

const { HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const TPL = p => `systems/${SYSTEM_ID}/templates/actor/${p}`;

/** Dados de exibição de uma habilidade. */
export function abilityView(item, ab, idx) {
  const ctx = item.formulaContext?.() ?? { g: 1 };
  const { cost, note } = baseCost(item, ab, ctx);
  const auto = ab.auto ?? {};
  return {
    id: ab.id ?? ab.key ?? String(idx), name: ab.name, grade: ab.grade, activation: JLU.activation[ab.activation] ?? ab.activation ?? "",
    frequency: ab.frequency ? (JLU.frequency[ab.frequency] ?? ab.frequency) : "",
    cost: cost || "", costNote: note, description: ab.description ?? "",
    passive: ab.activation === "passive" || ab.frequency === "passiva" || ab.frequency === "sempre",
    attack: !!auto.attack, test: !!auto.test, automated: !!Object.keys(auto).length,
    technique: !!ab.technique, upgrade: !!auto.upgrade,
    // Melhorias de outra habilidade do mesmo Poder
    enhances: item.type === "power" && auto.enhance ? baseOf(item, ab)?.name ?? "" : "",
    enhancesId: item.type === "power" ? auto.enhance ?? "" : "",
    enhancedBy: item.type === "power" && !auto.enhance ? enhancementsOf(item, ab).map(e => e.name).join(", ") : ""
  };
}

/** Coloca cada melhoria logo depois da habilidade base que ela melhora. */
export function groupEnhancements(views) {
  const out = views.filter(v => !v.enhancesId || !views.some(b => b.id === v.enhancesId));
  for (const v of views) {
    if (!v.enhancesId || out.includes(v)) continue;
    let i = out.findIndex(b => b.id === v.enhancesId);
    while (out[i + 1]?.enhancesId === v.enhancesId) i++;
    out.splice(i + 1, 0, v);
  }
  return out;
}

export class HeroSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["jlu", "sheet", "actor", "hero"],
    position: { width: 900, height: 860 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      rollAttr: HeroSheet.#rollAttr,
      useAbility: HeroSheet.#useAbility,
      condition: HeroSheet.#condition,
      status: HeroSheet.#status,
      editItem: HeroSheet.#editItem,
      deleteItem: HeroSheet.#deleteItem,
      chatItem: HeroSheet.#chatItem,
      grade: HeroSheet.#grade,
      toggleSelect: HeroSheet.#toggleSelect,
      equip: HeroSheet.#equip,
      unarmed: HeroSheet.#unarmed,
      opposed: HeroSheet.#opposed,
      weapon: HeroSheet.#weapon,
      recover: HeroSheet.#recover,
      inspire: HeroSheet.#inspire,
      tactics: HeroSheet.#tactics,
      plot: HeroSheet.#plot,
      plotAdjust: HeroSheet.#plotAdjust,
      initiative: HeroSheet.#initiative,
      chargen: HeroSheet.#chargen,
      removeBuff: HeroSheet.#removeBuff,
      interlude: HeroSheet.#interlude,
      det: HeroSheet.#det,
      openPack: HeroSheet.#openPack,
      gadgetUses: HeroSheet.#gadgetUses,
      resource: HeroSheet.#resource
    }
  };

  static PARTS = {
    header: { template: TPL("hero-header.hbs") },
    tabs: { template: "templates/generic/tab-navigation.hbs" },
    main: { template: TPL("hero-main.hbs"), scrollable: [""] },
    powers: { template: TPL("hero-powers.hbs"), scrollable: [""] },
    profile: { template: TPL("hero-profile.hbs"), scrollable: [""] },
    gear: { template: TPL("hero-gear.hbs"), scrollable: [""] },
    bio: { template: TPL("hero-bio.hbs"), scrollable: [""] }
  };

  static TABS = {
    primary: {
      tabs: [
        { id: "main", label: "Herói", icon: "fa-solid fa-mask" },
        { id: "powers", label: "Poderes", icon: "fa-solid fa-bolt" },
        { id: "profile", label: "Origem e Arquétipo", icon: "fa-solid fa-id-card" },
        { id: "gear", label: "Equipamento", icon: "fa-solid fa-toolbox" },
        { id: "bio", label: "Biografia", icon: "fa-solid fa-book" }
      ],
      initial: "main"
    }
  };

  _initializeApplicationOptions(options) {
    options = super._initializeApplicationOptions(options);
    if (typeof options.position?.height === "number") options.position.height = Math.min(options.position.height, window.innerHeight - 40);
    return options;
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const actor = this.actor;
    const sys = actor.system;
    const d = sys.derived;
    const L = k => game.i18n.localize(k);
    const profile = heroProfile(actor);
    const origin = actor.items.find(i => i.type === "origin");
    const archetype = actor.items.find(i => i.type === "archetype");
    Object.assign(ctx, {
      actor, system: sys, derived: d, config: JLU, editable: this.isEditable, tabs: this._prepareTabs("primary"),
      tier: TIERS[sys.tier], tierOptions: Object.fromEntries(Object.entries(TIERS).map(([k, v]) => [k, `${k} — ${v.name}`])),
      pax: sys.pax, issues: sys.issues,
      origin, archetype,
      attributes: ATTRIBUTES.map(k => ({
        key: k, label: L(JLU.attributes[k]), abbr: JLU.attributeAbbr[k], value: sys.attributes[k].value, total: sys.attributes[k].total,
        bonus: sys.attributes[k].total - sys.attributes[k].value
      })),
      conditions: sys.conditionTrack.map((c, i) => ({ i, label: JLU.conditionLabels[c], kind: c, checked: i < sys.conditions })),
      statuses: Object.entries(JLU.statuses).filter(([k]) => !["ko", "dead"].includes(k)).map(([id, s]) => ({ id, ...s, active: actor.statuses.has(id) })),
      detPct: Math.round(100 * sys.determination.value / Math.max(1, sys.determination.max)),
      buffs: (sys.buffs ?? []).map(b => ({ ...b, durLabel: { turn: "Turno", round: "Rodada", scene: "Cena" }[b.dur] ?? "", summary: [b.note, b.nextAttack ? "próximo ataque" : "", ...modEntries(b.mods).map(([k, v]) => `${k} ${v}`)].filter(Boolean).join(", ") })),
      identityOptions: { publica: "Identidade Pública", secreta: "Identidade Secreta" },
      attackSummary: { atk: d.attackBonus + sys.attributes.precisao.total, die: d.damageDie, unarmedDie: d.unarmedDie }
    });

    // Poderes por categoria
    const powers = actor.items.filter(i => i.type === "power").sort((a, b) => a.name.localeCompare(b.name));
    ctx.powerGroups = Object.entries(JLU.powerCategories).map(([cat, label]) => ({
      cat, label,
      powers: powers.filter(p => p.system.category === cat).map(p => {
        const sel = p.system.techniques || !!p.system.meta?.upgrades;
        const abilities = groupEnhancements((p.system.abilities ?? []).map((ab, i) => ({ ...abilityView(p, ab, i), active: abilityActive(p, ab), selectable: sel && (ab.technique || ab.auto?.upgrade), selected: (p.system.selected ?? []).includes(ab.id) })));
        return {
          id: p.id, name: p.name, img: p.img, grade: p.system.grade, cap: powerGradeCap(profile, p), cost: powerCost(profile, p),
          inKit: inKit(origin, p), granted: p.system.granted, freeGrades: p.system.freeGrades, selectable: sel,
          resource: p.system.meta?.resource ? { label: p.system.meta.resource.label, value: p.system.resource } : null,
          abilities: abilities.filter(a => a.active || a.selectable), locked: abilities.filter(a => !a.active && !a.selectable).length
        };
      })
    })).filter(g => g.powers.length);

    // Origem / Arquétipo / Conhecimentos / Traços
    ctx.originFeatures = origin?.system.features ?? [];
    ctx.originKit = (origin?.system.kit ?? []).join(", ");
    ctx.archetypeAbilities = (archetype?.system.abilities ?? []).map((ab, i) => ({ ...abilityView(archetype, ab, i), selected: (archetype.system.selected ?? []).includes(ab.key) }));
    ctx.archetypeNeed = ARCHETYPE_ABILITIES[sys.tier];
    ctx.knowledges = actor.items.filter(i => i.type === "knowledge").map(k => ({ id: k.id, name: k.name, free: k.system.free, specialtyText: k.system.specialtyText, abilities: (k.system.abilities ?? []).map((ab, i) => abilityView(k, ab, i)) }));
    const traits = actor.items.filter(i => i.type === "trait");
    ctx.traits = traits.filter(t => t.system.tier !== "limitacao").map(t => ({ id: t.id, name: t.name, tier: JLU.traitTiers[t.system.tier], cost: t.system.free ? "grátis" : t.system.cost, usable: !!t.system.auto && (t.system.auto.cost || t.system.auto.nextAttack || t.system.auto.heal), description: t.system.description }));
    ctx.limitations = traits.filter(t => t.system.tier === "limitacao").map(t => ({ id: t.id, name: t.name, description: t.system.description }));

    // Equipamento
    ctx.equipment = actor.items.filter(i => i.type === "equipment").map(e => ({
      id: e.id, name: e.system.label ? `${e.system.label} (${e.name})` : e.name, kind: JLU.equipmentKinds[e.system.kind] ?? e.system.kind, kindKey: e.system.kind,
      cost: e.system.free ? "grátis" : e.system.cost, equipped: e.system.equipped, uses: e.system.uses?.max ? e.system.uses : null,
      weapon: e.system.kind === "weapon", usable: e.system.kind === "gadget"
    }));

    ctx.biographyField = sys.schema.fields.details.fields.biography;
    ctx.biography = await foundry.applications.ux.TextEditor.implementation.enrichHTML(sys.details.biography, { secrets: actor.isOwner, relativeTo: actor });
    return ctx;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    // Arrastar habilidades para a barra de macros
    this.element.querySelectorAll("[data-drag-ability]").forEach(el => {
      el.setAttribute("draggable", "true");
      el.addEventListener("dragstart", ev => {
        const { itemId, abilityId } = el.dataset;
        ev.dataTransfer.setData("text/plain", JSON.stringify({ type: "JLUAbility", actorUuid: this.actor.uuid, itemId, abilityId }));
        ev.stopPropagation();
      });
    });
  }

  /* ---------- Ações ---------- */
  static #rollAttr(ev, el) { rollTest(this.actor, { attr: el.dataset.attr }); }
  static #useAbility(ev, el) {
    const item = this.actor.items.get(el.dataset.itemId);
    useAbility(this.actor, item, el.dataset.abilityId ?? null).catch(err => {
      console.error(err);
      ui.notifications.error(`Erro ao usar ${item?.name ?? "a habilidade"}: ${err.message}`);
    });
  }
  static async #condition(ev, el) {
    const i = Number(el.dataset.i);
    const cur = this.actor.system.conditions;
    const n = i < cur ? i : i + 1;
    await this.actor.update({ "system.conditions": n });
    const ko = n >= this.actor.system.conditionBoxes;
    if (ko !== this.actor.statuses.has("ko")) await this.actor.toggleStatusEffect("ko", { active: ko, overlay: true });
  }
  static #status(ev, el) { this.actor.toggleStatusEffect(el.dataset.id); }
  static #editItem(ev, el) { this.actor.items.get(el.closest("[data-item-id]").dataset.itemId)?.sheet.render(true); }
  static async #deleteItem(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    if (!item) return;
    const ok = await DialogV2.confirm({ window: { title: "Remover" }, content: `<p>Remover <b>${item.name}</b>?</p>` });
    if (ok) item.delete();
  }
  static #chatItem(ev, el) { itemToChat(this.actor, this.actor.items.get(el.closest("[data-item-id]").dataset.itemId)); }
  static async #grade(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    const g = Math.max(0, item.system.grade + Number(el.dataset.d));
    await item.update({ "system.grade": g });
  }
  static async #toggleSelect(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    const id = el.dataset.abilityId;
    const sel = new Set(item.system.selected ?? []);
    sel.has(id) ? sel.delete(id) : sel.add(id);
    await item.update({ "system.selected": [...sel] });
  }
  static async #equip(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    if (item.system.kind === "armor" && !item.system.equipped) {
      for (const o of this.actor.items.filter(i => i.type === "equipment" && i.system.kind === "armor" && i.system.equipped)) await o.update({ "system.equipped": false });
    }
    await item.update({ "system.equipped": !item.system.equipped });
  }
  static #unarmed() { unarmedAttack(this.actor); }
  static #opposed() { opposedTest(this.actor); }
  static #weapon(ev, el) { weaponAttack(this.actor, this.actor.items.get(el.closest("[data-item-id]").dataset.itemId)); }
  static #recover() { recover(this.actor); }
  static #inspire() { inspire(this.actor); }
  static #tactics() { tactics(this.actor); }
  static #plot() { usePlotPoint(this.actor); }
  static #plotAdjust(ev, el) { this.actor.update({ "system.plotPoints": Math.max(0, this.actor.system.plotPoints + Number(el.dataset.d)) }); }
  static async #initiative() {
    if (!game.combat) return ui.notifications.info(`Iniciativa: ${this.actor.system.derived.initiative} (sem combate ativo).`);
    await this.actor.rollInitiative({ createCombatants: true });
  }
  static #chargen() { game.jlu.openChargen(this.actor); }
  static async #removeBuff(ev, el) { await this.actor.removeBuffs(b => b.id === el.dataset.id); }
  static #interlude() { interlude(this.actor); }
  static async #det(ev, el) {
    const d = Number(el.dataset.d);
    const { value, max } = this.actor.system.determination;
    await this.actor.update({ "system.determination.value": Math.max(0, Math.min(max, value + d)) });
  }
  static #openPack(ev, el) { game.packs.get(`${SYSTEM_ID}.${el.dataset.pack}`)?.render(true); }
  static async #gadgetUses(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    const v = Math.max(0, Math.min(item.system.uses.max, item.system.uses.value + Number(el.dataset.d)));
    await item.update({ "system.uses.value": v });
  }
  static async #resource(ev, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]").dataset.itemId);
    await item.update({ "system.resource": Math.max(0, item.system.resource + Number(el.dataset.d)) });
  }
}
