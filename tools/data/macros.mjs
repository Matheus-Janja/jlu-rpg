// Macros do compêndio (script). Usam a API exposta em game.jlu.
const M = (name, img, command) => ({ name, type: "script", img, command, scope: "global" });

const NEED = `const actor = game.jlu.selectedActor();
if (!actor) return ui.notifications.warn("Selecione um token (ou defina seu personagem).");`;

export default [
  M("Painel do Editor", "icons/svg/book.svg", "game.jlu.openEditor();"),
  M("Criação Guiada de Herói", "icons/svg/mystery-man.svg", `${NEED}
if (actor.type !== "hero") return ui.notifications.warn("A Criação Guiada é para Heróis.");
game.jlu.openChargen(actor);`),
  M("Teste de Atributo", "icons/svg/d20-grey.svg", `${NEED}
const attrs = Object.entries(game.jlu.config.attributes).map(([k, l]) => \`<option value="\${k}">\${game.i18n.localize(l)}</option>\`).join("");
const attr = await foundry.applications.api.DialogV2.prompt({
  window: { title: "Teste de Atributo" }, rejectClose: false,
  content: \`<div class="form-group"><label>Atributo</label><select name="attr">\${attrs}</select></div>\`,
  ok: { callback: (e, b) => new FormData(b.form).get("attr") }
});
if (attr) game.jlu.rollTest(actor, { attr });`),
  M("Ataque Desarmado", "icons/svg/combat.svg", `${NEED}
game.jlu.unarmedAttack(actor);`),
  M("Teste Oposto (Desarmar, Libertar-se…)", "icons/svg/combat.svg", `${NEED}
game.jlu.opposedTest(actor);`),
  M("Ataque de Ameaça", "icons/svg/sword.svg", `${NEED}
if (actor.type !== "threat") return ui.notifications.warn("Selecione uma Ameaça.");
const atks = actor.system.attacks;
if (!atks.length) return ui.notifications.warn("Esta Ameaça não tem ataques.");
const i = atks.length === 1 ? 0 : await foundry.applications.api.DialogV2.prompt({
  window: { title: "Ataque" }, rejectClose: false,
  content: \`<select name="i">\${atks.map((a, i) => \`<option value="\${i}">\${a.name} (+\${a.bonus}, \${a.damage})</option>\`).join("")}</select>\`,
  ok: { callback: (e, b) => Number(new FormData(b.form).get("i")) }
});
if (i !== null && i !== undefined) game.jlu.threatAttack(actor, i);`),
  M("Recuperar-se", "icons/svg/regen.svg", `${NEED}
game.jlu.recover(actor);`),
  M("Inspirar", "icons/svg/sun.svg", `${NEED}
game.jlu.inspire(actor);`),
  M("Táticas", "icons/svg/target.svg", `${NEED}
game.jlu.tactics(actor);`),
  M("Usar Reviravolta (Ponto de Roteiro)", "icons/svg/angel.svg", `${NEED}
game.jlu.usePlotPoint(actor);`),
  M("Aplicar Dano aos Selecionados", "icons/svg/blood.svg", `if (!canvas.tokens.controlled.length) return ui.notifications.warn("Selecione os tokens.");
const types = Object.entries(game.jlu.config.damageTypes).map(([k, l]) => \`<option value="\${k}">\${l}</option>\`).join("");
const r = await foundry.applications.api.DialogV2.prompt({
  window: { title: "Aplicar Dano" }, rejectClose: false,
  content: \`<div class="form-group"><label>Dano</label><input type="number" name="n" value="5"></div>
    <div class="form-group"><label>Tipo</label><select name="type">\${types}</select></div>
    <div class="form-group"><label>Ignorar RD</label><input type="checkbox" name="raw"></div>
    <div class="form-group"><label>Página Dupla</label><input type="checkbox" name="pd"></div>
    <div class="form-group"><label>Dano Letal</label><input type="checkbox" name="lethal"></div>\`,
  ok: { callback: (e, b) => Object.fromEntries(new FormData(b.form)) }
});
if (r) game.jlu.damageSelected(Number(r.n) || 0, { type: r.type, raw: r.raw === "on", pd: r.pd === "on", lethal: r.lethal === "on" });`),
  M("Recuperar Determinação dos Selecionados", "icons/svg/heal.svg", `if (!canvas.tokens.controlled.length) return ui.notifications.warn("Selecione os tokens.");
const n = await foundry.applications.api.DialogV2.prompt({
  window: { title: "Recuperar Determinação" }, rejectClose: false,
  content: \`<div class="form-group"><label>Quantidade</label><input type="number" name="n" value="5"></div>\`,
  ok: { callback: (e, b) => Number(new FormData(b.form).get("n")) }
});
if (n) for (const t of canvas.tokens.controlled) await t.actor?.heal(n);`),
  M("Interlúdio (recuperar tudo)", "icons/svg/tankard.svg", `${NEED}
game.jlu.interlude(actor);`),
  M("Encerrar Cena", "icons/svg/door-closed.svg", "game.jlu.endScene();"),
  M("Nova Edição", "icons/svg/book.svg", "game.jlu.newEdition();"),
  M("Dado de Crise (checar)", "icons/svg/d20-black.svg", "game.jlu.rollCrisis({ check: true });"),
  M("Tabela do Dado de Crise", "icons/svg/explosion.svg", "game.jlu.rollCrisis({ check: false });")
];
