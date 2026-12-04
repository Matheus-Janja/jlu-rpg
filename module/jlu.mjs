/**
 * Justice League Unlimited RPG — sistema para Foundry VTT (v13/v14).
 */
import { JLU, SYSTEM_ID } from "./config.mjs";
import { HeroData, ThreatData, CatastropheData, OriginData, ArchetypeData, PowerData, KnowledgeData, TraitData, EquipmentData } from "./data/models.mjs";
import { JLUActor, JLUItem } from "./documents/actor.mjs";
import { HeroSheet } from "./sheets/hero-sheet.mjs";
import { ThreatSheet, CatastropheSheet } from "./sheets/threat-sheet.mjs";
import { JLUItemSheet } from "./sheets/item-sheet.mjs";
import { CharacterCreator } from "./apps/chargen.mjs";
import { EditorPanel } from "./apps/editor-panel.mjs";
import { rollTest, applyQuase } from "./rolls/dice.mjs";
import { performAttack, onAttackButton, onAbilityTestButton, unarmedAttack, weaponAttack, threatAttack, abilityTest, opposedTest } from "./rolls/combat.mjs";
import { useAbility, migratePowers } from "./rolls/abilities.mjs";
import { onWardButton } from "./rolls/wards.mjs";
import { recover, inspire, tactics, usePlotPoint, rollCrisis, endScene, newEdition, interlude, editorState, setEditorState, DEFAULT_EDITOR_STATE } from "./rolls/actions.mjs";

let editorPanel = null;

Hooks.once("init", () => {
  console.log(`${SYSTEM_ID} | Inicializando Justice League Unlimited RPG`);
  CONFIG.JLU = JLU;
  CONFIG.Actor.documentClass = JLUActor;
  CONFIG.Item.documentClass = JLUItem;
  CONFIG.Actor.dataModels = { hero: HeroData, threat: ThreatData, catastrophe: CatastropheData };
  CONFIG.Item.dataModels = { origin: OriginData, archetype: ArchetypeData, power: PowerData, knowledge: KnowledgeData, trait: TraitData, equipment: EquipmentData };
  CONFIG.Actor.trackableAttributes = {
    hero: { bar: ["determination"], value: ["plotPoints", "conditions"] },
    threat: { bar: ["determination"], value: ["conditions"] },
    catastrophe: { bar: ["disaster", "clock"], value: [] }
  };
  CONFIG.Combat.initiative = { formula: "@initiative", decimals: 0 };

  CONFIG.statusEffects = Object.entries(JLU.statuses).map(([id, s]) => ({ id, name: s.label, img: s.img, description: s.hint }));
  CONFIG.specialStatusEffects.DEFEATED = "dead";

  const DSC = foundry.applications.apps.DocumentSheetConfig;
  DSC.unregisterSheet(Actor, "core", foundry.appv1.sheets.ActorSheet);
  DSC.registerSheet(Actor, SYSTEM_ID, HeroSheet, { types: ["hero"], makeDefault: true, label: "JLU.SheetHero" });
  DSC.registerSheet(Actor, SYSTEM_ID, ThreatSheet, { types: ["threat"], makeDefault: true, label: "JLU.SheetThreat" });
  DSC.registerSheet(Actor, SYSTEM_ID, CatastropheSheet, { types: ["catastrophe"], makeDefault: true, label: "JLU.SheetCatastrophe" });
  DSC.unregisterSheet(Item, "core", foundry.appv1.sheets.ItemSheet);
  DSC.registerSheet(Item, SYSTEM_ID, JLUItemSheet, { makeDefault: true, label: "JLU.SheetItem" });

  game.settings.register(SYSTEM_ID, "dataVersion", { scope: "world", config: false, type: String, default: "" });
  game.settings.register(SYSTEM_ID, "editorState", {
    scope: "world", config: false, type: Object, default: DEFAULT_EDITOR_STATE,
    onChange: () => editorPanel?.rendered && editorPanel.render()
  });

  const H = Handlebars.helpers;
  if (!H.eq) Handlebars.registerHelper("eq", (a, b) => a === b);
  if (!H.ne) Handlebars.registerHelper("ne", (a, b) => a !== b);
  if (!H.lt) Handlebars.registerHelper("lt", (a, b) => a < b);
  if (!H.gt) Handlebars.registerHelper("gt", (a, b) => a > b);
  if (!H.or) Handlebars.registerHelper("or", (...a) => a.slice(0, -1).some(Boolean));
  if (!H.concat) Handlebars.registerHelper("concat", (...a) => a.slice(0, -1).join(""));

  game.jlu = {
    config: JLU,
    rollTest, performAttack, abilityTest, opposedTest, useAbility, unarmedAttack, weaponAttack, threatAttack,
    recover, inspire, tactics, usePlotPoint, rollCrisis, endScene, newEdition, interlude, editorState, setEditorState,
    CharacterCreator, EditorPanel,
    openChargen: actor => new CharacterCreator({ actor }).render(true),
    openEditor: () => { editorPanel ??= new EditorPanel(); return editorPanel.render(true); },
    /** Usa uma habilidade a partir de uma macro. */
    useAbilityByUuid: async (actorUuid, itemId, abilityId) => {
      const actor = await fromUuid(actorUuid);
      const item = actor?.items.get(itemId);
      if (!item) return ui.notifications.warn("Habilidade não encontrada (o item foi removido?).");
      return useAbility(actor, item, abilityId === "" ? null : abilityId);
    },
    /** Ator do token selecionado (ou o personagem do usuário). */
    selectedActor: () => canvas.tokens?.controlled[0]?.actor ?? game.user.character,
    /** Aplica Dano aos tokens selecionados. */
    damageSelected: async (amount, opts = {}) => {
      for (const t of canvas.tokens.controlled) {
        const text = await t.actor?.applyDamage(amount, opts);
        if (text) ChatMessage.create({ content: `<div class="jlu-card"><p>${text}</p></div>` });
      }
    }
  };

  foundry.applications.handlebars.loadTemplates([
    `systems/${SYSTEM_ID}/templates/actor/hero-header.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/hero-main.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/hero-powers.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/hero-profile.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/hero-gear.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/hero-bio.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/threat.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/catastrophe.hbs`,
    `systems/${SYSTEM_ID}/templates/item/item.hbs`,
    `systems/${SYSTEM_ID}/templates/apps/chargen.hbs`,
    `systems/${SYSTEM_ID}/templates/apps/editor-panel.hbs`
  ]);
});

Hooks.once("ready", async () => {
  game.socket.on(`system.${SYSTEM_ID}`, onSocket);
  // Após atualizar o sistema, o Editor (GM) atualiza os Poderes embutidos nas fichas com o compêndio
  if (game.user.isGM && game.users.activeGM?.isSelf) {
    const version = game.system.version;
    if (game.settings.get(SYSTEM_ID, "dataVersion") !== version) {
      try {
        const n = await migratePowers();
        if (n) ui.notifications.info(`JLU: ${n} Poder(es) nas fichas foram atualizados com a versão ${version} do compêndio.`);
        await game.settings.set(SYSTEM_ID, "dataVersion", version);
      } catch (err) {
        console.error(err);
        ui.notifications.error(`JLU: falha ao atualizar os Poderes das fichas (${err.message}).`);
      }
    }
  }
});

/** Operações que exigem permissão do Editor (GM). */
async function onSocket(msg) {
  if (!game.users.activeGM?.isSelf) return;
  const actor = msg.uuid ? await fromUuid(msg.uuid) : null;
  switch (msg.op) {
    case "updateMessage": return game.messages.get(msg.id)?.update(msg.data);
    case "applyDamage": {
      const text = await actor?.applyDamage(msg.amount, msg.opts ?? {});
      if (text) ChatMessage.create({ content: `<div class="jlu-card"><p>${text}</p></div>` });
      return;
    }
    case "absorb": {
      const text = await actor?.absorbWithCondition();
      if (text) ChatMessage.create({ content: `<div class="jlu-card"><p>${text}</p></div>` });
      return;
    }
    case "status": for (const s of msg.statuses ?? []) await actor?.toggleStatusEffect(s, { active: true }); return;
    case "condition": return actor?.markCondition(msg.n ?? 1);
    case "clearCondition": return actor?.clearCondition(msg.n ?? 1);
    case "heal": return actor?.heal(msg.n ?? 0);
    case "buff": return actor?.addBuff(msg.buff);
    case "removeBuff": return actor?.removeBuffs(b => b.id === msg.id);
    case "editorState": return game.settings.set(SYSTEM_ID, "editorState", foundry.utils.mergeObject(editorState(), msg.patch));
  }
}

/* ---------- Chat ---------- */
Hooks.on("renderChatMessageHTML", (message, html) => {
  html.querySelectorAll("[data-jlu-action]").forEach(btn => btn.addEventListener("click", async ev => {
    ev.preventDefault();
    const action = btn.dataset.jluAction;
    btn.disabled = true;
    try {
      if (action === "quase") await applyQuase(message);
      else if (action === "testApply") await onAbilityTestButton(message, btn);
      else if (action.startsWith("ward")) await onWardButton(message, action);
      else await onAttackButton(message, action, btn);
    } finally { btn.disabled = false; }
  }));
});

/* ---------- Combate: início de Turno / Rodada ---------- */
Hooks.on("updateCombat", async (combat, changed) => {
  if (!game.users.activeGM?.isSelf) return;
  if (!("turn" in changed) && !("round" in changed)) return;
  if ("round" in changed) {
    for (const c of combat.combatants) {
      const a = c.actor;
      if (!a) continue;
      await a.removeBuffs?.(b => b.dur === "round");
      if (a.system.combat?.reactionUsed) await a.update({ "system.combat.reactionUsed": false });
    }
  }
  const actor = combat.combatant?.actor;
  if (actor?.onTurnStart) await actor.onTurnStart();
});

Hooks.on("deleteCombat", async combat => {
  if (!game.users.activeGM?.isSelf) return;
  for (const c of combat.combatants) if (c.actor) await c.actor.update({ "system.combat.attacks": 0, "system.combat.reactionUsed": false });
});

/* ---------- Novos atores ---------- */
Hooks.on("preCreateActor", (actor, data) => {
  const upd = {};
  if (actor.type === "hero") {
    if (!data.img) upd.img = "icons/svg/mystery-man.svg";
    upd["prototypeToken.actorLink"] = true;
    upd["prototypeToken.disposition"] = CONST.TOKEN_DISPOSITIONS.FRIENDLY;
    upd["prototypeToken.bar1.attribute"] = "determination";
  } else if (actor.type === "threat") {
    upd["prototypeToken.disposition"] = CONST.TOKEN_DISPOSITIONS.HOSTILE;
    upd["prototypeToken.bar1.attribute"] = "determination";
  }
  actor.updateSource(upd);
});

/* ---------- Barra de macros ---------- */
Hooks.on("hotbarDrop", (bar, data, slot) => {
  if (data.type !== "JLUAbility") return;
  createAbilityMacro(data, slot);
  return false;
});

async function createAbilityMacro(data, slot) {
  const actor = await fromUuid(data.actorUuid);
  const item = actor?.items.get(data.itemId);
  if (!item) return;
  const ab = (item.system.abilities ?? []).find(a => (a.id ?? a.key ?? a.name) === data.abilityId) ?? item.system.abilities?.[Number(data.abilityId)];
  const name = ab ? `${ab.name}` : item.name;
  const command = `game.jlu.useAbilityByUuid("${data.actorUuid}", "${data.itemId}", "${data.abilityId ?? ""}");`;
  let macro = game.macros.find(m => m.name === name && m.command === command);
  macro ??= await Macro.create({ name, type: "script", img: item.img, command, flags: { [SYSTEM_ID]: { ability: true } } });
  game.user.assignHotbarMacro(macro, slot);
}

/* ---------- Controles de cena: Painel do Editor ---------- */
Hooks.on("getSceneControlButtons", controls => {
  const tokens = controls.tokens ?? controls.find?.(c => c.name === "token");
  if (!tokens) return;
  const tool = {
    name: "jlu-editor", title: "Painel do Editor (JLU)", icon: "fa-solid fa-newspaper", button: true, order: 99,
    onChange: () => game.jlu.openEditor(), onClick: () => game.jlu.openEditor()
  };
  if (Array.isArray(tokens.tools)) tokens.tools.push(tool);
  else tokens.tools["jlu-editor"] = tool;
});
