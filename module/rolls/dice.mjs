/**
 * Motor de rolagens: Testes contra Tensão, Vantagem/Desvantagem, Página Dupla, Corte Editorial e "Quase!".
 */
import { JLU, SYSTEM_ID, STATUS_DISADVANTAGE } from "../config.mjs";
import { TENSIONS, TENSION_LEVELS } from "../rules/tiers.mjs";
import { classify } from "../rules/calc.mjs";

const { DialogV2 } = foundry.applications.api;

export const RESULT_LABEL = {
  "pagina-dupla": "Página Dupla!", sucesso: "Sucesso", fracasso: "Fracasso", corte: "Corte Editorial!"
};

/** Fórmula do d20 com Vantagens/Desvantagens (anulam-se 1:1; extras valem ±2). */
export function d20Formula(adv = 0, dis = 0, { fixed20 = false } = {}) {
  if (fixed20) return { formula: "20", extra: 0, label: "d20 = 20" };
  const net = adv - dis;
  if (net > 0) return { formula: "2d20kh", extra: 2 * (net - 1), label: net > 1 ? `Vantagem (+${2 * (net - 1)})` : "Vantagem" };
  if (net < 0) return { formula: "2d20kl", extra: -2 * (-net - 1), label: net < -1 ? `Desvantagem (${-2 * (-net - 1)})` : "Desvantagem" };
  return { formula: "1d20", extra: 0, label: "" };
}

/**
 * Texto do cálculo de uma rolagem de d20 (Ataque ou Teste): "d20 7 + Precisão 12 + Tier 4 + 1d4 3".
 * parts: [[rótulo, valor]] (valores 0 são omitidos); dados extras (buffs) vêm dos termos da rolagem.
 */
export function rollBreakdown(roll, natural, mode, parts) {
  const sign = (v, text) => (v < 0 ? ` − ${text.replace(/^-/, "")}` : ` + ${text}`);
  const dice = roll.dice ?? [];
  const first = dice[0];
  let out;
  if (mode === "total") out = "d20 20 (Ataque Total)";
  else if (first && first.results.length > 1) out = `d20 ${natural} <span class="dim">(${first.results.map(r => r.result).join(", ")})</span>`;
  else out = `d20 ${natural}`;
  for (const [label, v] of parts) if (Number(v)) out += sign(v, `${label} ${Math.abs(v)}`);
  for (const d of dice.slice(mode === "total" ? 0 : 1)) out += sign(d.total, `${d.formula} (${d.total})`);
  return out;
}

/** Natural do d20 mantido. */
export function naturalOf(roll) {
  const d = roll.dice?.[0];
  if (!d) return 20;
  const kept = d.results.find(r => r.active !== false && !r.discarded);
  return kept?.result ?? d.total;
}

export function statusSet(actor) { return actor?.statuses ?? new Set(); }

/** Desvantagens automáticas (Ferido, Status) para um Teste de atributo. */
export function autoDisadvantage(actor, { attr, attack = false } = {}) {
  const out = [];
  const st = statusSet(actor);
  if (actor?.system?.wounded) out.push("Ferido");
  for (const [s, list] of Object.entries(STATUS_DISADVANTAGE)) if (st.has(s) && attr && list.includes(attr)) out.push(JLU.statuses[s].label);
  if (attack && st.has("caido")) out.push("Caído");
  // Efeitos que dão Desvantagem em todos os Testes do personagem (ex.: Elo Espiritual)
  for (const b of actor?.system?.buffs ?? []) if (b.disadvantageAll) out.push(b.label);
  return out;
}

/** Tensão para o Tier do ator. */
export function tensionFor(actor, level, attr) {
  const tier = actor?.system?.tier ?? "D";
  const i = TENSION_LEVELS.indexOf(level);
  if (i < 0) return 15;
  const row = TENSIONS[tier] ?? TENSIONS.D;
  if (tier === "S") return (actor.system.attributes?.[attr]?.value ?? 0) + row[i];
  return row[i];
}

export function sceneState() {
  try { return game.settings.get(SYSTEM_ID, "editorState") ?? {}; } catch { return {}; }
}

/** Diálogo genérico de Teste. Retorna { tension, adv, dis, bonus } ou null. */
export async function testDialog(actor, { attr, title, tension = null, showTension = true } = {}) {
  const st = sceneState();
  const level = st.tensionLevel ?? "desafiador";
  const auto = autoDisadvantage(actor, { attr });
  const levels = TENSION_LEVELS.map(k => `<option value="${k}" ${k === level ? "selected" : ""}>${game.i18n.localize(JLU.tensionLevels[k])} (${tensionFor(actor, k, attr)})</option>`).join("");
  const content = `<div class="jlu-dialog">
    ${showTension ? `<div class="form-group"><label>Tensão</label><select name="level">${levels}<option value="custom">Outra…</option></select>
      <input type="number" name="custom" value="${tension ?? ""}" placeholder="valor" style="max-width:5em"></div>` : ""}
    <div class="form-group"><label>Vantagens</label><input type="number" name="adv" value="0" min="0"></div>
    <div class="form-group"><label>Desvantagens</label><input type="number" name="dis" value="${auto.length ? 1 : 0}" min="0"></div>
    ${auto.length ? `<p class="hint">Desvantagem automática: ${auto.join(", ")}</p>` : ""}
    <div class="form-group"><label>Bônus</label><input type="number" name="bonus" value="0"></div>
  </div>`;
  const res = await DialogV2.prompt({
    window: { title: title ?? "Teste" }, content, rejectClose: false,
    ok: { label: "Rolar", callback: (ev, btn) => Object.fromEntries(new FormData(btn.form)) }
  });
  if (!res) return null;
  let t = tension;
  if (showTension) t = res.level === "custom" ? Number(res.custom) || 15 : tensionFor(actor, res.level, attr);
  return { tension: t, adv: Number(res.adv) || 0, dis: Number(res.dis) || 0, bonus: Number(res.bonus) || 0 };
}

/** Teste de atributo contra a Tensão. */
export async function rollTest(actor, { attr, tension, adv = 0, dis = 0, bonus = 0, label, skipDialog = false, flavor = "" } = {}) {
  if (!skipDialog) {
    const opts = await testDialog(actor, { attr, title: label ?? `Teste de ${game.i18n.localize(JLU.attributes[attr] ?? attr)}`, tension });
    if (!opts) return null;
    ({ tension, adv, dis, bonus } = opts);
  }
  const value = actor.system.attributes?.[attr]?.total ?? 0;
  const testMod = actor.system.derived?.testBy?.[attr] ?? 0;
  const d = d20Formula(adv, dis);
  const roll = await new Roll(`${d.formula} + @v + @b`, { v: value + testMod + d.extra, b: bonus }).evaluate();
  const natural = naturalOf(roll);
  const result = tension ? classify(roll.total, natural, tension) : null;
  const name = label ?? `Teste de ${game.i18n.localize(JLU.attributes[attr] ?? attr)}`;
  const breakdown = rollBreakdown(roll, natural, "", [[game.i18n.localize(JLU.attributes[attr] ?? attr), value], ["Bônus de Teste", testMod], [d.extra > 0 ? "Vantagens extras" : "Desvantagens extras", d.extra], ["Bônus", bonus]]);
  const content = testCard({ name, roll, natural, tension, result, advLabel: d.label, flavor, actor, breakdown });
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [roll],
    flags: { [SYSTEM_ID]: { kind: "test", actorUuid: actor.uuid, total: roll.total, natural, tension, result, breakdown } }
  });
}

export function testCard({ name, roll, natural, tension, result, advLabel = "", flavor = "", quase = 0, breakdown = "" }) {
  const res = result ? `<div class="jlu-result ${result}">${RESULT_LABEL[result]}${quase ? ` <small>(Quase! −${quase} Det.)</small>` : ""}</div>` : "";
  const canQuase = result === "fracasso" || result === "corte";
  return `<div class="jlu-card test">
    <header><h3>${name}</h3>${advLabel ? `<span class="tag">${advLabel}</span>` : ""}</header>
    ${flavor ? `<p class="flavor">${flavor}</p>` : ""}
    <div class="jlu-total">${roll.total}${tension ? ` <small>vs Tensão ${tension}</small>` : ""}${breakdown ? "" : ` <small class="nat">(d20: ${natural})</small>`}</div>
    ${breakdown ? `<div class="line breakdown"><small>${breakdown} = ${roll.total}</small></div>` : ""}
    ${res}
    ${canQuase && !quase ? `<button type="button" data-jlu-action="quase">Quase! (gastar Determinação)</button>` : ""}
  </div>`;
}

/** "Quase!": gasta Determinação 1:1 para alcançar a Tensão (Corte Editorial vira, no máximo, Fracasso). */
export async function applyQuase(message) {
  const fl = message.flags[SYSTEM_ID];
  const actor = await fromUuid(fl.actorUuid);
  if (!actor?.isOwner) return ui.notifications.warn("Apenas o dono do Herói pode usar Quase!.");
  let need; let newResult;
  if (fl.result === "corte") { need = Math.max(1, fl.tension - 9 - fl.total); newResult = "fracasso"; }
  else { need = fl.tension - fl.total; newResult = "sucesso"; }
  const det = actor.system.determination.value;
  if (need > det) return ui.notifications.warn(`Determinação insuficiente (precisa ${need}, tem ${det}).`);
  const ok = await DialogV2.confirm({ window: { title: "Quase!" }, content: `<p>Gastar <b>${need}</b> de Determinação para transformar o resultado em <b>${RESULT_LABEL[newResult]}</b>?</p>` });
  if (!ok) return;
  await actor.update({ "system.determination.value": det - need });
  const roll = message.rolls[0];
  const name = message.content.match(/<h3>(.*?)<\/h3>/)?.[1] ?? "Teste";
  const content = testCard({ name, roll, natural: fl.natural, tension: fl.tension, result: newResult, quase: need, breakdown: fl.breakdown ?? "" });
  const data = { content, [`flags.${SYSTEM_ID}.result`]: newResult, [`flags.${SYSTEM_ID}.quase`]: need };
  if (message.isOwner) return message.update(data);
  return game.socket.emit(`system.${SYSTEM_ID}`, { op: "updateMessage", id: message.id, data });
}

/** Teste Oposto simples entre dois atores. */
export async function opposedRoll(actorA, attrA, actorB, attrB, { advA = 0, disA = 0, advB = 0, disB = 0, bonusA = 0 } = {}) {
  const r = async (actor, attr, adv, dis, bonus) => {
    const auto = autoDisadvantage(actor, { attr }).length ? 1 : 0;
    const d = d20Formula(adv, dis + auto);
    const v = (actor.system.attributes?.[attr]?.total ?? 0) + (actor.system.derived?.testBy?.[attr] ?? 0);
    return new Roll(`${d.formula} + @v`, { v: v + d.extra + bonus }).evaluate();
  };
  // "Foco!" (Táticas): Vantagem no próximo Teste Oposto para resistir
  const focus = (actorB.system.buffs ?? []).find(b => b.resistAdv);
  if (focus) {
    advB += 1;
    if (actorB.isOwner) await actorB.removeBuffs(b => b.id === focus.id);
  }
  let a, b;
  let guard = 0;
  do {
    a = await r(actorA, attrA, advA, disA, bonusA);
    b = await r(actorB, attrB, advB, disB, 0);
  } while (a.total === b.total && ++guard < 5);
  return { a, b, winner: a.total > b.total ? "a" : "b", focusB: !!focus };
}
