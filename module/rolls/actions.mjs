/**
 * Ações de combate comuns (Recuperar-se, Inspirar, Táticas), Pontos de Roteiro (Reviravoltas)
 * e o estado do Editor (Edição, Cena, Dado de Crise, Pontos de Edição, Relógios, Integridade).
 */
import { SYSTEM_ID } from "../config.mjs";
import { rollTest, tensionFor, sceneState } from "./dice.mjs";
import { targetActors } from "./combat.mjs";

const { DialogV2 } = foundry.applications.api;

export const DEFAULT_EDITOR_STATE = {
  edition: 1, sceneType: "combate", tensionLevel: "desafiador", plotSpent: 0, crisisLocked: false,
  editionPoints: 0, pointsThisScene: 0, clocks: [], integrity: { name: "Cidade", value: 10 }
};

export function editorState() { return foundry.utils.mergeObject(foundry.utils.deepClone(DEFAULT_EDITOR_STATE), sceneState()); }

export async function setEditorState(patch) {
  const st = foundry.utils.mergeObject(editorState(), patch);
  if (game.user.isGM) await game.settings.set(SYSTEM_ID, "editorState", st);
  else game.socket.emit(`system.${SYSTEM_ID}`, { op: "editorState", patch });
  return st;
}

const card = (title, body, actor) => ChatMessage.create({
  speaker: actor ? ChatMessage.getSpeaker({ actor }) : undefined,
  content: `<div class="jlu-card"><header><h3>${title}</h3></header>${body}</div>`
});

async function giveBuff(actor, buff) {
  if (actor.isOwner) return actor.addBuff(buff);
  game.socket.emit(`system.${SYSTEM_ID}`, { op: "buff", uuid: actor.uuid, buff });
}

/* ---------- Recuperar-se ---------- */
export async function recover(actor) {
  const res = await DialogV2.prompt({
    window: { title: "Recuperar-se" },
    content: `<div class="jlu-dialog"><p>Uma vez por Cena. Cada Ação gasta recupera um Dado de Dano (${actor.system.derived.damageDie}). Conta como um Ataque para Ataques Múltiplos.</p>
      <div class="form-group"><label>Ações</label><select name="n"><option>1</option><option>2</option><option>3</option></select></div></div>`,
    rejectClose: false, ok: { label: "Recuperar", callback: (e, b) => Number(new FormData(b.form).get("n")) }
  });
  if (!res) return;
  const roll = await new Roll(`${res}${actor.system.derived.damageDie}`).evaluate();
  const got = await actor.heal(roll.total);
  await actor.update({ "system.combat.attacks": (actor.system.combat.attacks ?? 0) + 1 });
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), rolls: [roll], content: `<div class="jlu-card"><header><h3>Recuperar-se</h3></header><p>${roll.formula} = ${roll.total}: recupera <b>${got}</b> de Determinação.</p></div>` });
}

/* ---------- Inspirar ---------- */
const INSPIRE = {
  consegue: "Você Consegue! — Vantagem na próxima Ação Heroica do aliado.",
  naoDesista: "Não Desista! — bônus igual ao seu Espírito no próximo Ataque, Bloqueio ou Esquiva do aliado contra uma Ameaça de Tier superior.",
  nuncaDesistem: "Heróis Nunca Desistem! — transfere Determinação sua a um aliado (até o seu Espírito por Cena)."
};
export async function inspire(actor) {
  const ally = targetActors()[0]?.actor;
  const opts = Object.entries(INSPIRE).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  const res = await DialogV2.prompt({
    window: { title: "Inspirar" },
    content: `<div class="jlu-dialog"><p>1 Ação, uma vez por Rodada. Teste de Espírito contra a Tensão. Aliado: <b>${ally?.name ?? "marque um alvo"}</b></p>
      <div class="form-group"><label>Efeito</label><select name="k">${opts}</select></div>
      <div class="form-group"><label>Determinação a transferir</label><input type="number" name="n" value="${actor.system.attributes.espirito.total}" min="0"></div></div>`,
    rejectClose: false, ok: { label: "Inspirar", callback: (e, b) => Object.fromEntries(new FormData(b.form)) }
  });
  if (!res) return;
  const msg = await rollTest(actor, { attr: "espirito", label: "Inspirar", tension: tensionFor(actor, editorState().tensionLevel, "espirito"), skipDialog: true, flavor: INSPIRE[res.k] });
  const ok = ["sucesso", "pagina-dupla"].includes(msg?.flags?.[SYSTEM_ID]?.result);
  if (!ok || !ally) return;
  const esp = actor.system.attributes.espirito.total;
  if (res.k === "consegue") await giveBuff(ally, { label: "Você Consegue!", note: "Vantagem na próxima Ação Heroica", dur: "scene" });
  if (res.k === "naoDesista") await giveBuff(ally, { label: "Não Desista!", nextAttack: { atk: esp }, mods: { block: String(esp), dodge: String(esp) }, dur: "round" });
  if (res.k === "nuncaDesistem") {
    const n = Math.min(Number(res.n) || 0, esp, actor.system.determination.value);
    if (n > 0 && await actor.spendDetermination(n)) {
      if (ally.isOwner) await ally.heal(n); else game.socket.emit(`system.${SYSTEM_ID}`, { op: "heal", uuid: ally.uuid, n });
      card("Heróis Nunca Desistem!", `<p>${actor.name} transfere ${n} de Determinação para ${ally.name}.</p>`, actor);
    }
  }
}

/* ---------- Táticas ---------- */
const TACTICS = {
  esquerda: "À Sua Esquerda! — +Mente na próxima Esquiva",
  avancar: "Avançar! — +Mente/2 na Iniciativa",
  ataquem: "Ataquem! — +Mente (máx. Tier+3) no próximo Ataque",
  posicao: "Mantenham a Posição! — RD = Mente/2 contra o próximo ataque",
  vai: "Vai! Vai! Vai! — +1 Ação de Movimento",
  foco: "Foco! — Vantagem no próximo Teste Oposto contra Status",
  impacto: "Preparem-se para o Impacto! — +Mente/2 no próximo Bloqueio"
};
export async function tactics(actor) {
  const ally = targetActors()[0]?.actor;
  const opts = Object.entries(TACTICS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  const res = await DialogV2.prompt({
    window: { title: "Táticas" },
    content: `<div class="jlu-dialog"><p>1 Ação, uma vez por Rodada. Teste de Mente contra a Tensão. Aliado: <b>${ally?.name ?? "marque um alvo (ou você mesmo)"}</b></p>
      <div class="form-group"><label>Tática</label><select name="k">${opts}</select></div></div>`,
    rejectClose: false, ok: { label: "Comandar", callback: (e, b) => new FormData(b.form).get("k") }
  });
  if (!res) return;
  const msg = await rollTest(actor, { attr: "mente", label: "Táticas", tension: tensionFor(actor, editorState().tensionLevel, "mente"), skipDialog: true, flavor: TACTICS[res] });
  const ok = ["sucesso", "pagina-dupla"].includes(msg?.flags?.[SYSTEM_ID]?.result);
  if (!ok) return;
  const who = ally ?? actor;
  const m = actor.system.attributes.mente.total;
  const t = actor.system.derived.t;
  const half = Math.floor(m / 2);
  const map = {
    esquerda: { label: "À Sua Esquerda!", mods: { dodge: String(m) }, dur: "round" },
    ataquem: { label: "Ataquem!", nextAttack: { atk: Math.min(m, t + 3) }, dur: "scene" },
    posicao: { label: "Mantenham a Posição!", mods: { rd: String(half) }, dur: "round" },
    impacto: { label: "Preparem-se para o Impacto!", mods: { block: String(half) }, dur: "round" },
    foco: { label: "Foco!", note: "Vantagem no próximo Teste Oposto para resistir", resistAdv: true, dur: "scene" },
    vai: { label: "Vai! Vai! Vai!", note: "+1 Ação de Movimento", dur: "turn" }
  };
  if (map[res]) await giveBuff(who, map[res]);
  if (res === "avancar" && game.combat) {
    const c = game.combat.combatants.find(c => c.actor?.uuid === who.uuid);
    if (c && game.user.isGM) await c.update({ initiative: (c.initiative ?? 0) + half });
    else card("Avançar!", `<p>${who.name}: +${half} na Iniciativa (o Editor ajusta a ordem).</p>`, actor);
  }
}

/* ---------- Pontos de Roteiro / Reviravoltas ---------- */
export const TWISTS = {
  queridinho: "Queridinho do Roteiro — transforma uma falha em sucesso, ou +10 na próxima rolagem.",
  armadura: "Armadura de Roteiro — anula um ataque ou efeito contra você.",
  retcon: "Reescrever o Roteiro (Retcon) — muda algo que acabou de acontecer.",
  aumento: "Aumento de Poder — +1 Grau num Poder até o fim da Cena (marca uma Condição no fim dela).",
  fato: "Introduzir um Fato — adiciona um elemento à cena."
};

export async function usePlotPoint(actor) {
  const st = editorState();
  if (st.crisisLocked) return ui.notifications.warn("O Dado de Crise já foi rolado: nenhum Ponto de Roteiro até a próxima Edição.");
  if ((actor.system.plotPoints ?? 0) <= 0) return ui.notifications.warn("Sem Pontos de Roteiro.");
  const powers = actor.items.filter(i => i.type === "power");
  const res = await DialogV2.prompt({
    window: { title: "Reviravolta" },
    content: `<div class="jlu-dialog">
      <div class="form-group"><label>Reviravolta</label><select name="k">${Object.entries(TWISTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
      <div class="form-group"><label>Poder (Aumento de Poder)</label><select name="power">${powers.map(p => `<option value="${p.id}">${p.name} (G${p.system.grade})</option>`).join("")}</select></div>
      <p class="hint">Cada Ponto gasto entrega 1 Ponto de Edição ao Editor e conta para o Dado de Crise.</p></div>`,
    rejectClose: false, ok: { label: "Usar", callback: (e, b) => Object.fromEntries(new FormData(b.form)) }
  });
  if (!res) return;
  await actor.update({ "system.plotPoints": actor.system.plotPoints - 1 });
  const body = [`<p>${TWISTS[res.k]}</p>`];
  if (res.k === "queridinho") await actor.addBuff({ label: "Queridinho do Roteiro", nextAttack: { atk: 10 }, note: "+10 na próxima rolagem", dur: "scene" });
  if (res.k === "aumento" && res.power) {
    const p = actor.items.get(res.power);
    if (p) {
      await p.update({ "system.grade": p.system.grade + 1 });
      await actor.addBuff({ label: `Aumento de Poder: ${p.name}`, powerBoost: p.id, dur: "scene" });
      body.push(`<p>${p.name} sobe para o Grau ${p.system.grade} até o fim da Cena.</p>`);
    }
  }
  await registerPlotSpent();
  return card(`Ponto de Roteiro — ${actor.name}`, body.join(""), actor);
}

/** Contabiliza o PR gasto (Dado de Crise) e dá 1 Ponto de Edição ao Editor (máx. = nº de jogadores; 1 por Cena). */
export async function registerPlotSpent() {
  const st = editorState();
  const players = game.users.filter(u => !u.isGM).length || 1;
  const patch = { plotSpent: st.plotSpent + 1 };
  if (st.pointsThisScene < 1 && st.editionPoints < players) { patch.editionPoints = st.editionPoints + 1; patch.pointsThisScene = st.pointsThisScene + 1; }
  return setEditorState(patch);
}

/* ---------- Dado de Crise ---------- */
export async function crisisTable() {
  const pack = game.packs.get(`${SYSTEM_ID}.tabelas`);
  if (!pack) return null;
  const idx = await pack.getIndex();
  const e = idx.find(i => i.name.includes("Crise"));
  return e ? pack.getDocument(e._id) : null;
}

export async function rollCrisis({ check = true } = {}) {
  const st = editorState();
  if (check) {
    if (!st.plotSpent) return card("Dado de Crise", "<p>Nenhum Ponto de Roteiro foi usado nesta Edição.</p>");
    const d6 = await new Roll("1d6").evaluate();
    const trig = d6.total <= st.plotSpent;
    await ChatMessage.create({ rolls: [d6], content: `<div class="jlu-card crisis"><header><h3>Dado de Crise</h3></header><p>1d6 = <b>${d6.total}</b> contra ${st.plotSpent} Ponto(s) de Roteiro usados: ${trig ? "<b>CRISE!</b>" : "nada acontece… por enquanto."}</p></div>` });
    if (!trig) return;
  }
  const table = await crisisTable();
  if (table) await table.draw({ displayChat: true });
  else card("Dado de Crise", "<p>Tabela do Dado de Crise não encontrada no compêndio.</p>");
  await setEditorState({ crisisLocked: true });
}

/* ---------- Cena e Edição ---------- */
function heroes() { return game.actors.filter(a => a.type === "hero" && a.hasPlayerOwner); }

export async function endScene() {
  if (!game.user.isGM) return ui.notifications.warn("Apenas o Editor encerra a Cena.");
  const lines = [];
  for (const h of heroes()) {
    for (const b of (h.system.buffs ?? []).filter(b => b.powerBoost)) {
      const p = h.items.get(b.powerBoost);
      if (p) { await p.update({ "system.grade": Math.max(0, p.system.grade - 1) }); await h.markCondition(1); lines.push(`${h.name}: fim do Aumento de Poder em ${p.name} (marca uma Condição).`); }
    }
    await h.removeBuffs(b => ["scene", "round", "turn"].includes(b.dur));
    await h.update({ "system.combat.attacks": 0, "system.combat.reactionUsed": false });
    if (h.system.conditions > 0) { await h.clearCondition(1); lines.push(`${h.name} desmarca uma Condição.`); }
  }
  await setEditorState({ pointsThisScene: 0 });
  await card("Fim da Cena", lines.length ? `<p>${lines.join("</p><p>")}</p>` : "<p>Fim da Cena.</p>");
  const st = editorState();
  if (st.plotSpent > 0 && !st.crisisLocked) await rollCrisis({ check: true });
}

export async function newEdition() {
  if (!game.user.isGM) return;
  const st = editorState();
  let magic = 0;
  for (const h of heroes()) {
    if (h.items.some(i => i.type === "power" && i.system.category === "magia")) magic++;
    await h.update({ "system.plotPoints": 0 });
    for (const g of h.items.filter(i => i.type === "equipment" && i.system.uses?.max)) await g.update({ "system.uses.value": g.system.uses.max });
  }
  await setEditorState({ edition: st.edition + 1, plotSpent: 0, crisisLocked: false, editionPoints: magic, pointsThisScene: 0 });
  card(`Edição #${st.edition + 1}`, `<p>Nova Edição! Pontos de Roteiro zerados, Apetrechos recarregados.${magic ? ` O Preço da Magia: o Editor recebe ${magic} Ponto(s) de Edição.` : ""}</p>`);
}

/** Interlúdio: recupera toda a Determinação (metade se interrompido). */
export async function interlude(actor, { interrupted = false } = {}) {
  const { value, max } = actor.system.determination;
  const nv = interrupted ? Math.min(max, value + Math.ceil(max / 2)) : max;
  await actor.update({ "system.determination.value": nv });
  card("Interlúdio", `<p>${actor.name} recupera ${nv - value} de Determinação${interrupted ? " (interrompido: metade)" : ""}.</p>`, actor);
}
