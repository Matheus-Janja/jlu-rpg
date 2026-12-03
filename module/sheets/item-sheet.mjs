import { JLU, SYSTEM_ID } from "../config.mjs";
import { TIERS } from "../rules/tiers.mjs";
import { abilityView } from "./hero-sheet.mjs";
import { useAbility } from "../rolls/abilities.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;

const pretty = s => String(s).replace(/^@/, "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());

export class JLUItemSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["jlu", "sheet", "item"],
    position: { width: 620, height: 680 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: { useAbility: JLUItemSheet.#useAbility }
  };

  static PARTS = { body: { template: `systems/${SYSTEM_ID}/templates/item/item.hbs`, scrollable: [".body"] } };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const item = this.item; const s = item.system;
    Object.assign(ctx, {
      item, system: s, config: JLU, editable: this.isEditable, owned: !!item.actor,
      isType: Object.fromEntries(["origin", "archetype", "power", "knowledge", "trait", "equipment"].map(t => [t, item.type === t])),
      categories: JLU.powerCategories, traitTiers: JLU.traitTiers, kinds: JLU.equipmentKinds,
      choices: (s.choices ?? []).map(c => ({
        ...c, value: s.selections?.[c.key] ?? "",
        options: c.options ? Object.fromEntries(c.options.map(o => [o, pretty(o)])) : null
      })),
      abilities: (s.abilities ?? []).map((ab, i) => ({ ...abilityView(item, ab, i), selected: (s.selected ?? []).includes(ab.id ?? ab.key) })),
      kit: (s.kit ?? []).map(pretty).join(", "),
      tierNote: item.actor?.type === "hero" ? `Limite de Grau no Tier ${item.actor.system.tier}: ${TIERS[item.actor.system.tier].powerCap}` : "",
      meta: s.meta ?? {},
      weaponTypes: { melee: "Corpo a corpo", ranged: "À distância" }
    });
    ctx.descriptionField = s.schema.fields.description;
    ctx.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(s.description, { relativeTo: item });
    return ctx;
  }

  static #useAbility(ev, el) {
    if (!this.item.actor) return ui.notifications.info("Adicione o item a um Herói para usar a habilidade.");
    useAbility(this.item.actor, this.item, el.dataset.abilityId).catch(err => { console.error(err); ui.notifications.error(`Erro ao usar ${this.item.name}: ${err.message}`); });
  }
}
