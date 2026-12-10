/**
 * Ataques, Dano e Testes Opostos automatizados.
 */
import { JLU, SYSTEM_ID } from "../config.mjs";
import { DAMAGE_TYPES, stepDie, TENSIONS, TENSION_LEVELS } from "../rules/tiers.mjs";
import { classify, multiAttackPenalty, modEntries } from "../rules/calc.mjs";
import { evaluate, substitute, resolveAttr } from "../rules/formula.mjs";
import { hostileCheck } from "./wards.mjs";
import { d20Formula, rollBreakdown, naturalOf, autoDisadvantage, RESULT_LABEL, opposedRoll, sceneState, rollTest, tensionFor } from "./dice.mjs";

const { DialogV2 } = foundry.applications.api;

/* -------------------------------------------- */
/*  Utilidades                                  */
/* -------------------------------------------- */

export function targetActors() {
  return [...game.user.targets].map(t => ({ token: t, actor: t.actor })).filter(t => t.actor);
}

function defenseOf(actor) {
  return actor.type === "hero" ? actor.system.derived.defense : actor.system.defense;
}

/** Dobra a quantidade de dados de uma fórmula ("2d8+13" → "4d8+13"). */
export function multiplyDice(formula, mult) {
  if (mult === 1) return formula;
  return String(formula).replace(/(\d*)d(\d+)/g, (_, n, f) => `${(Number(n) || 1) * mult}d${f}`);
}

export async function updateMessage(message, data) {
  if (message.isOwner) return message.update(data);
  game.socket.emit(`system.${SYSTEM_ID}`, { op: "updateMessage", id: message.id, data });
}

async function canAct(actor) {
  if (actor.isOwner) return true;
  return game.users.activeGM ? "gm" : false;
}

/** Penalidade de Ataques Múltiplos: passo reduzido por técnicas (ex.: Jab-Direto). */
function mapStep(actor, spec) {
  let step = 5;
  for (const it of actor.items) {
    if (it.type !== "power") continue;
    for (const ab of it.system.abilities ?? []) {
      const m = ab.auto?.map;
      if (!m || !(it.system.selected ?? []).includes(ab.id) && ab.technique) continue;
      if (ab.grade > it.system.grade) continue;
      if (m.unarmed && spec.unarmed) step = Math.min(step, m.unarmed);
      if (m.melee && spec.melee) step = Math.min(step, m.melee);
      if (m.ranged && !spec.melee) step = Math.min(step, m.ranged);
      if (m.all) step = Math.min(step, m.all);
    }
  }
  return step;
}

/* -------------------------------------------- */
/*  Ataque                                      */
/* -------------------------------------------- */

/**
 * Executa um Ataque.
 * spec: { name, melee, unarmed, range, type, attr, atkAttr, atk, dmg, dice, step, diceMult, ignoreRD, status, onCritStatus,
 *         fixedDamage, maxDamage, autoHit, advantage, disadvantage, half, noDamage, formula (Ameaça), bonus (Ameaça), weapon }
 * ctx: contexto de fórmula (g, t, attr, dd, choices)
 */
export async function performAttack(actor, spec, ctx = {}, { skipDialog = false, preset = {} } = {}) {
  const sys = actor.system;
  const d = sys.derived ?? {};
  ctx = { t: d.t ?? 1, attr: d.attributes ?? {}, dd: Number(String(d.damageDie ?? "d6").slice(1)), ...ctx };
  const targets = targetActors();
  // Santuário Pacifista e efeitos semelhantes: o agressor testa antes de agir
  if (!(await hostileCheck(actor, spec.name ?? "O ataque"))) {
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="jlu-card"><p>${actor.name} perde a Ação: ${spec.name ?? "o ataque"} não acontece.</p></div>` });
  }
  const index = sys.combat?.attacks ?? 0;
  const step = mapStep(actor, spec);
  const penalty = multiAttackPenalty(index, step);
  const auto = autoDisadvantage(actor, { attack: true });
  const nextBuffs = (sys.buffs ?? []).filter(b => b.nextAttack);
  let opts = { mode: "padrao", lethal: false, adv: spec.advantage ? 1 : 0, dis: (spec.disadvantage ? 1 : 0) + (auto.length ? 1 : 0), bonus: 0, usePenalty: true, ...preset };

  if (targets.some(t => t.actor.statuses?.has("invisivel"))) opts.dis += 1;

  if (!skipDialog) {
    const modes = Object.entries(JLU.attackModes).map(([k, l]) => `<option value="${k}">${l}</option>`).join("");
    const content = `<div class="jlu-dialog">
      <p><b>Alvos:</b> ${targets.length ? targets.map(t => t.actor.name).join(", ") : "<em>nenhum alvo marcado</em>"}</p>
      <div class="form-group"><label>Modo</label><select name="mode">${modes}</select></div>
      <div class="form-group"><label>Vantagens</label><input type="number" name="adv" value="${opts.adv}" min="0"></div>
      <div class="form-group"><label>Desvantagens</label><input type="number" name="dis" value="${opts.dis}" min="0"></div>
      ${auto.length ? `<p class="hint">Desvantagem automática: ${auto.join(", ")}</p>` : ""}
      <div class="form-group"><label>Bônus no Ataque</label><input type="number" name="bonus" value="0"></div>
      <div class="form-group"><label>Ataques Múltiplos (${index + 1}º ataque)</label><input type="checkbox" name="usePenalty" ${penalty ? "checked" : ""}> <span>${penalty}</span></div>
      <div class="form-group"><label>Dano Letal</label><input type="checkbox" name="lethal"></div>
      ${nextBuffs.length ? `<p class="hint">Bônus de próximo ataque: ${nextBuffs.map(b => b.label).join(", ")}</p>` : ""}
    </div>`;
    const res = await DialogV2.prompt({
      window: { title: `Ataque: ${spec.name}` }, content, rejectClose: false,
      ok: { label: "Atacar", callback: (ev, btn) => { const fd = new FormData(btn.form); return { mode: fd.get("mode"), adv: Number(fd.get("adv")) || 0, dis: Number(fd.get("dis")) || 0, bonus: Number(fd.get("bonus")) || 0, usePenalty: fd.get("usePenalty") === "on", lethal: fd.get("lethal") === "on" }; } }
    });
    if (!res) return null;
    opts = res;
  }

  const next = await actor.consumeNextAttack?.() ?? [];
  const nextAtk = next.reduce((a, b) => a + evaluate(b.nextAttack.atk ?? 0, ctx), 0);
  const nextDmg = next.reduce((a, b) => a + evaluate(b.nextAttack.dmg ?? 0, ctx), 0);
  const nextDice = next.reduce((a, b) => a + (Number(b.nextAttack.dice) || 0), 0);
  const nextAdv = next.some(b => b.nextAttack.advantage) ? 1 : 0;

  // ---- Teste de Ataque
  const adv = opts.adv + (opts.mode === "concentrado" ? 1 : 0) + nextAdv;
  const d20 = d20Formula(adv, opts.dis, { fixed20: opts.mode === "total" });
  let atkFormula; const data = {};
  const parts = [];
  if (spec.formula !== undefined) { // Ameaça: bônus total já calculado
    data.b = Number(spec.bonus) || 0;
    atkFormula = `${d20.formula} + @b`;
    parts.push(["Bônus", data.b]);
  } else {
    const atkAttr = (spec.atkAttr ? resolveAttr(spec.atkAttr, ctx) : null) ?? (spec.atkAttr ? "espirito" : "precisao");
    data.attr = ctx.attr[atkAttr] ?? 0;
    data.tier = d.attackBonus ?? 0;
    const kind = spec.unarmed ? "unarmed" : spec.melee ? "melee" : "ranged";
    data.kind = (d.attackBy?.[kind] ?? 0) + (spec.unarmed ? d.attackBy?.melee ?? 0 : 0);
    data.spec = evaluate(spec.atk ?? 0, ctx) + (spec.weapon?.atk ?? 0);
    atkFormula = `${d20.formula} + @attr + @tier + @kind + @spec`;
    const diceMods = [...(d.diceMods?.attack ?? []), ...(d.diceMods?.[`attack.${kind}`] ?? [])];
    for (const m of diceMods) atkFormula += ` + ${substitute(m.expr, { ...ctx, g: m.g })}`;
    for (const b of sys.buffs ?? []) for (const [k, v] of modEntries(b.mods)) if ((k === "attack" || k === `attack.${kind}`) && /d/.test(String(v))) atkFormula += ` + ${substitute(v, { ...ctx, g: b.g })}`;
    parts.push([game.i18n.localize(JLU.attributes[atkAttr]), data.attr], ["Tier", data.tier],
      [{ unarmed: "Desarmado", melee: "Corpo a corpo", ranged: "À distância" }[kind], data.kind], [spec.weapon ? "Arma/Poder" : "Poder", data.spec]);
  }
  data.extra = d20.extra + opts.bonus + nextAtk + (opts.usePenalty ? penalty : 0);
  atkFormula += " + @extra";
  const atkRoll = await new Roll(atkFormula, data).evaluate();
  const natural = opts.mode === "total" ? 20 : naturalOf(atkRoll);
  parts.push([d20.extra > 0 ? "Vantagens extras" : "Desvantagens extras", d20.extra], ["Bônus", opts.bonus], ["Próximo ataque", nextAtk], ["Ataques Múltiplos", opts.usePenalty ? penalty : 0]);
  const atkBreakdown = rollBreakdown(atkRoll, natural, opts.mode, parts);

  // ---- Dano (especificação; rolado por alvo)
  const type = spec.type ?? "fisico";
  const melee = !!spec.melee || !!spec.unarmed;
  let dmgSpec;
  if (spec.formula !== undefined) {
    dmgSpec = { formula: spec.formula, threat: true };
  } else {
    const baseDie = spec.unarmed ? d.unarmedDie ?? d.damageDie : d.damageDie;
    const die = stepDie(baseDie ?? "d6", Number(spec.step) || 0);
    const count = Math.max(1, Math.round(evaluate(spec.dice ?? 1, ctx) || 1)) + nextDice;
    let attr = spec.attr === "none" ? null : resolveAttr(spec.attr, ctx);
    if (!attr && spec.attr !== "none") attr = melee ? DAMAGE_TYPES[type]?.melee : DAMAGE_TYPES[type]?.ranged;
    const kind = spec.unarmed ? "unarmed" : melee ? "melee" : "ranged";
    const kindLabel = { unarmed: "Desarmado", melee: "Corpo a corpo", ranged: "À distância" }[kind];
    const parts = [
      [attr ? game.i18n.localize(JLU.attributes[attr] ?? attr) : "", attr ? ctx.attr[attr] ?? 0 : 0],
      ["Bônus de Dano", d.damageBonus ?? 0],
      [`Bônus ${kindLabel.toLowerCase()}`, d.damageBy?.[kind] ?? 0],
      ["Bônus corpo a corpo", spec.unarmed ? d.damageBy?.melee ?? 0 : 0],
      ["Poder", evaluate(spec.dmg ?? 0, ctx)],
      ["Arma", spec.weapon?.dmg ?? 0],
      ["Próximo ataque", nextDmg],
      ["Ataque natural", spec.natural ? d.damageBy?.natural ?? 0 : 0]
    ].filter(([, v]) => Number(v));
    const flat = parts.reduce((a, [, v]) => a + v, 0);
    const extraDice = [...(d.diceMods?.damage ?? []), ...(d.diceMods?.[`damage.${kind}`] ?? [])].map(m => substitute(m.expr, { ...ctx, g: m.g }));
    dmgSpec = { count, die, flat, parts, attr, extraDice, mult: Number(spec.diceMult) || 1 };
  }
  dmgSpec.fixed = spec.fixedDamage !== undefined ? evaluate(spec.fixedDamage, ctx) : null;
  dmgSpec.max = !!spec.maxDamage;
  dmgSpec.half = !!spec.half;
  dmgSpec.none = !!spec.noDamage;

  const tlist = [];
  for (const { token, actor: ta } of targets) {
    const def = defenseOf(ta);
    const result = spec.autoHit ? (natural === 20 ? "pagina-dupla" : "sucesso") : classify(atkRoll.total, natural, def);
    const entry = { uuid: ta.uuid, tokenUuid: token.document?.uuid ?? "", name: token.name ?? ta.name, def, result, reaction: "", applied: false };
    if (["sucesso", "pagina-dupla"].includes(result)) {
      Object.assign(entry, await rollDamage(dmgSpec, { pd: result === "pagina-dupla", lethal: opts.lethal }));
      if (spec.save) entry.save = await resolveSave(actor, ta, spec.save, ctx, spec.weapon?.damageType);
    }
    tlist.push(entry);
  }
  let noTargetDamage = null;
  if (!targets.length && !dmgSpec.none) noTargetDamage = await rollDamage(dmgSpec, { pd: natural === 20, lethal: opts.lethal });

  if (actor.isOwner) await actor.update({ "system.combat.attacks": index + 1 });

  const flags = {
    kind: "attack", actorUuid: actor.uuid, name: spec.name, total: atkRoll.total, natural, mode: opts.mode, lethal: opts.lethal,
    type, ranged: !melee, ignoreRD: spec.ignoreRD === true || spec.ignoreRD === "all" ? true : evaluate(spec.ignoreRD ?? 0, ctx),
    status: spec.status ?? [], onCritStatus: spec.onCritStatus ?? [], dmgSpec, targets: tlist, noTargetDamage,
    save: spec.save ?? null, weaponDamageType: spec.weapon?.damageType ?? "", ctx: { t: ctx.t, g: ctx.g ?? 0, attr: ctx.attr },
    advLabel: d20.label, penalty: opts.usePenalty ? penalty : 0, note: spec.note ?? "", atkBreakdown
  };
  const rolls = [atkRoll, ...tlist.filter(t => t.roll).map(t => Roll.fromData(t.roll))];
  if (noTargetDamage?.roll) rolls.push(Roll.fromData(noTargetDamage.roll));
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }), content: attackCard(flags), rolls,
    flags: { [SYSTEM_ID]: flags }
  });
}

/** Rola o Dano conforme a especificação. */
export async function rollDamage(spec, { pd = false, lethal = false } = {}) {
  if (spec.none) return { damage: 0, formula: "—", breakdown: "sem Dano" };
  if (spec.fixed !== null && spec.fixed !== undefined) return { damage: spec.fixed, formula: String(spec.fixed), breakdown: `Dano fixo ${spec.fixed}` };
  const mult = (pd ? 2 : 1) * (lethal ? 2 : 1);
  let formula;
  if (spec.threat) formula = multiplyDice(spec.formula, mult);
  else {
    formula = `${spec.count * (spec.mult || 1) * mult}${spec.die}`;
    for (const x of spec.extraDice ?? []) formula += ` + ${multiplyDice(x, mult)}`;
    if (spec.flat) formula += ` ${spec.flat >= 0 ? "+" : "-"} ${Math.abs(spec.flat)}`;
  }
  const roll = await new Roll(formula).evaluate({ maximize: !!spec.max });
  let damage = roll.total;
  if (spec.half) damage = Math.floor(damage / 2);
  return { damage, formula, roll: roll.toJSON(), pd, breakdown: damageBreakdown(roll, spec, { pd, lethal, damage }) };
}

/** Texto do cálculo do Dano: "2d8 (5, 3) + Espírito 15 + Poder 5 = 28". */
export function damageBreakdown(roll, spec, { pd = false, lethal = false, damage = roll.total } = {}) {
  const diceText = d => `${d.formula} (${d.results.filter(r => r.active !== false && !r.discarded).map(r => r.result).join(", ")})`;
  let out;
  if (spec.threat || !spec.parts) {
    // Fórmula livre (Ameaças): mostra cada termo da rolagem
    out = roll.terms.map(t => (t.results ? diceText(t) : String(t.expression ?? t.formula ?? t.operator ?? t.number ?? ""))).join(" ").replace(/\s+/g, " ").trim();
  } else {
    out = roll.dice.map(diceText).join(" + ");
    for (const [label, v] of spec.parts) out += v < 0 ? ` − ${label} ${-v}` : ` + ${label} ${v}`;
  }
  const notes = [];
  if (pd) notes.push("Página Dupla: dados dobrados");
  if (lethal) notes.push("Letal: dados dobrados");
  if (spec.max) notes.push("dados no máximo");
  if (spec.half) { out = `(${out}) ÷ 2`; }
  return `${out} = ${damage}${notes.length ? ` <span class="dim">(${notes.join("; ")})</span>` : ""}`;
}

export function attackCard(f) {
  const rows = f.targets.map((t, i) => {
    const hit = ["sucesso", "pagina-dupla"].includes(t.result);
    const react = t.reaction ? `<span class="tag">${t.reaction === "dodge" ? "Esquivou" : "Bloqueou"} (Def ${t.def})</span>` : "";
    const btns = [];
    if (!t.reaction && hit && !t.applied) btns.push(`<button type="button" data-jlu-action="react" data-kind="dodge" data-i="${i}">Esquivar</button>`, `<button type="button" data-jlu-action="react" data-kind="block" data-i="${i}">Bloquear</button>`);
    if (hit && !t.applied) {
      btns.push(`<button type="button" data-jlu-action="apply" data-i="${i}" data-mult="1">Aplicar ${t.damage}</button>`);
      btns.push(`<button type="button" data-jlu-action="apply" data-i="${i}" data-mult="0.5">Metade</button>`);
      btns.push(`<button type="button" data-jlu-action="absorb" data-i="${i}" title="Marcar uma Condição para ignorar todo o Dano">Absorver (Condição)</button>`);
    }
    const sts = targetStatuses(f, t);
    if (hit && sts.length && !t.statusApplied) btns.push(`<button type="button" data-jlu-action="status" data-i="${i}">Aplicar ${sts.map(s => JLU.statuses[s]?.label ?? s).join(", ")}</button>`);
    if (hit && t.save?.win && t.save.options?.length && !t.statusApplied) for (const [kind, st] of t.save.options) btns.push(`<button type="button" data-jlu-action="status" data-i="${i}" data-s="${st}">${JLU.statuses[st]?.label ?? st} <small>(${kind})</small></button>`);
    return `<li class="target ${t.result}">
      <div class="line"><b>${t.name}</b> <span>Def ${t.def}</span> <span class="jlu-result ${t.result}">${RESULT_LABEL[t.result]}</span> ${react}</div>
      ${t.countered ? `<div class="line"><span class="tag">${t.countered}</span></div>` : ""}
      ${hit && t.save ? saveLine(t.save) : ""}
      ${hit ? `<div class="line dmg">Dano: <b>${t.damage}</b> <small>${t.breakdown ?? `(${t.formula}${t.pd ? ", dados dobrados" : ""})`}</small>${t.applied ? ` <span class="tag">${t.appliedText ?? "aplicado"}</span>` : ""}</div>` : ""}
      <div class="buttons">${btns.join("")}</div>
    </li>`;
  }).join("");
  const nt = f.noTargetDamage ? `<div class="line dmg">Dano: <b>${f.noTargetDamage.damage}</b> <small>${f.noTargetDamage.breakdown ?? `(${f.noTargetDamage.formula})`}</small>
    <button type="button" data-jlu-action="applySelected">Aplicar aos tokens selecionados</button></div>` : "";
  return `<div class="jlu-card attack">
    <header><h3>${f.name}</h3><span class="tag">${JLU.attackModes[f.mode]?.split(" (")[0] ?? ""}</span>${f.advLabel ? `<span class="tag">${f.advLabel}</span>` : ""}${f.lethal ? `<span class="tag lethal">Letal</span>` : ""}</header>
    <div class="jlu-total">${f.total}</div>
    <div class="line breakdown"><small>${f.atkBreakdown ? `${f.atkBreakdown} = ${f.total}` : `d20: ${f.natural}${f.penalty ? `, Ataques Múltiplos ${f.penalty}` : ""}`}</small></div>
    <div class="line"><small>${JLU.damageTypes[f.type] ?? f.type}${f.ignoreRD ? `, ignora RD ${f.ignoreRD === true ? "total" : f.ignoreRD}` : ""}</small></div>
    ${f.note ? `<p class="flavor">${f.note}</p>` : ""}
    ${rows ? `<ul class="targets">${rows}</ul>` : nt || "<p><em>Sem alvos.</em></p>"}
  </div>`;
}

/* -------------------------------------------- */
/*  Botões do cartão                            */
/* -------------------------------------------- */

export async function onAttackButton(message, action, el) {
  const f = foundry.utils.deepClone(message.flags[SYSTEM_ID]);
  const i = Number(el.dataset.i);
  const t = f.targets?.[i];
  const target = t ? await fromUuid(t.uuid) : null;

  if (action === "react") {
    if (!target?.isOwner) return ui.notifications.warn("Apenas o dono do alvo pode reagir.");
    if (target.system.combat?.reactionUsed) {
      const ok = await DialogV2.confirm({ window: { title: "Reação" }, content: "<p>Este personagem já usou a Reação nesta Rodada. Reagir mesmo assim?</p>" });
      if (!ok) return;
    }
    const d = target.system.derived ?? {};
    const kind = el.dataset.kind;
    const add = kind === "dodge" ? (d.attributes?.agilidade ?? 0) + (d.dodge ?? 0) : (d.attributes?.resistencia ?? 0) + (d.block ?? 0);
    t.def = defenseOf(target) + add;
    t.reaction = kind;
    const prev = t.result;
    t.result = classify(f.total, f.natural, t.def);
    if (["sucesso", "pagina-dupla"].includes(t.result) && t.result !== prev) Object.assign(t, await rollDamage(f.dmgSpec, { pd: t.result === "pagina-dupla", lethal: f.lethal }));
    if (["sucesso", "pagina-dupla"].includes(t.result) && f.save && !t.save) {
      const attacker = await fromUuid(f.actorUuid);
      if (attacker) t.save = await resolveSave(attacker, target, f.save, f.ctx ?? {}, f.weaponDamageType);
    }
    await target.update({ "system.combat.reactionUsed": true });
    return updateMessage(message, { content: attackCard(f), [`flags.${SYSTEM_ID}`]: f });
  }

  if (action === "apply" || action === "absorb") {
    if (!target) return;
    const mult = Number(el.dataset.mult) || 1;
    const run = async () => action === "absorb" ? target.absorbWithCondition()
      : target.applyDamage(Math.floor(t.damage * mult), { type: f.type, ignoreRD: f.ignoreRD, pd: t.result === "pagina-dupla", lethal: f.lethal, ranged: f.ranged });
    let text;
    if (target.isOwner) text = await run();
    else if (game.users.activeGM) {
      game.socket.emit(`system.${SYSTEM_ID}`, { op: action === "absorb" ? "absorb" : "applyDamage", uuid: t.uuid, amount: Math.floor(t.damage * mult), opts: { type: f.type, ignoreRD: f.ignoreRD, pd: t.result === "pagina-dupla", lethal: f.lethal, ranged: f.ranged } });
      text = "enviado ao Editor";
    } else return ui.notifications.warn("Nenhum Editor (GM) conectado para aplicar o Dano.");
    t.applied = true; t.appliedText = action === "absorb" ? "absorveu com Condição" : mult < 1 ? "metade aplicada" : "aplicado";
    if (text && text !== "enviado ao Editor") ChatMessage.create({ content: `<div class="jlu-card"><p>${text}</p></div>`, speaker: ChatMessage.getSpeaker({ actor: target }) });
    return updateMessage(message, { content: attackCard(f), [`flags.${SYSTEM_ID}`]: f });
  }

  if (action === "status") {
    const sts = el.dataset.s ? [el.dataset.s] : targetStatuses(f, t);
    await applyStatuses(target, sts);
    t.statusApplied = true;
    return updateMessage(message, { content: attackCard(f), [`flags.${SYSTEM_ID}`]: f });
  }

  if (action === "applySelected") {
    const dmg = f.noTargetDamage?.damage ?? 0;
    for (const tok of canvas.tokens.controlled) {
      const a = tok.actor; if (!a) continue;
      const text = await a.applyDamage(dmg, { type: f.type, ignoreRD: f.ignoreRD, lethal: f.lethal, ranged: f.ranged });
      ChatMessage.create({ content: `<div class="jlu-card"><p>${text}</p></div>` });
    }
  }
}

/** Status a aplicar num alvo atingido: os do ataque, os de Página Dupla e os do Teste Oposto perdido. */
function targetStatuses(f, t) {
  return [...new Set([...(f.status ?? []), ...(t.result === "pagina-dupla" ? f.onCritStatus ?? [] : []), ...(t.save?.win ? t.save.statuses ?? [] : [])])];
}

/**
 * Teste Oposto após um acerto (campo `save` do ataque): o atacante rola `attr`, o alvo resiste com `vs`.
 * save: { attr, vs, status, statusByWeapon: { tipo: status }, note }
 */
export async function resolveSave(attacker, target, save, ctx = {}, weaponType = "") {
  let attr = resolveAttr(save.attr, ctx) ?? save.attr;
  if (!attr || String(attr).startsWith("@")) attr = "potencia";
  const vs = save.vs ?? attr;
  const res = await opposedRoll(attacker, attr, target, vs);
  const win = res.winner === "a";
  let statuses = [...(save.status ?? [])];
  let options = [];
  if (save.statusByWeapon) {
    if (weaponType && save.statusByWeapon[weaponType]) statuses.push(save.statusByWeapon[weaponType]);
    else options = Object.entries(save.statusByWeapon);
  }
  const L = k => game.i18n.localize(JLU.attributes[k] ?? k);
  return { win, a: res.a.total, b: res.b.total, attr: L(attr), vs: L(vs), statuses, options, note: save.note ?? "", focus: !!res.focusB };
}

function saveLine(sv) {
  return `<div class="line save"><small>Teste Oposto: ${sv.attr} ${sv.a} × ${sv.vs} ${sv.b}${sv.focus ? " (Foco!: Vantagem)" : ""}</small>
    <span class="jlu-result ${sv.win ? "sucesso" : "fracasso"}">${sv.win ? "Não resistiu" : "Resistiu"}</span>${sv.win && sv.note ? ` <small>${sv.note}</small>` : ""}</div>`;
}

export async function applyStatuses(actor, statuses) {
  if (!actor || !statuses?.length) return;
  if (actor.isOwner) { for (const s of statuses) await actor.toggleStatusEffect(s, { active: true }); return; }
  game.socket.emit(`system.${SYSTEM_ID}`, { op: "status", uuid: actor.uuid, statuses });
}

/* -------------------------------------------- */
/*  Testes Opostos de habilidades               */
/* -------------------------------------------- */

/**
 * test: { attr, vs, status, damage, half, condition, tension, area, heal, drain, damageAlways }
 * Com `tension`, cada alvo faz um Teste contra a Tensão (nível) do Tier do usuário; sem, Teste Oposto.
 */
export async function abilityTest(actor, test, ctx = {}, label = "Teste") {
  const targets = targetActors();
  if (!targets.length) {
    ui.notifications.info("Marque alvos (T) para resolver o Teste automaticamente.");
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="jlu-card"><header><h3>${label}</h3></header><p>Sem alvos marcados. O alvo resiste com ${JLU.attributes[test.vs] ? game.i18n.localize(JLU.attributes[test.vs]) : test.vs ?? "—"}.</p></div>` });
  }
  if (test.vs && !(await hostileCheck(actor, label))) {
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="jlu-card"><p>${actor.name} perde a Ação: ${label} não acontece.</p></div>` });
  }
  const attr = resolveAttr(test.attr, ctx) ?? test.attr;
  const rows = [];
  const results = [];
  for (const { actor: ta, token } of targets) {
    const vs = test.vs ?? attr;
    let win, detail;
    if (test.tension) {
      // Tensão do Tier de quem usa a habilidade; no Tier S ela soma o Atributo Base do herói (mesma regra dos Testes comuns)
      const level = TENSION_LEVELS.includes(test.tension) ? test.tension : "desafiador";
      const heroAttr = attr ?? vs;
      const tn = tensionFor(actor, level, heroAttr);
      const sNote = (actor.system.tier ?? "D") === "S" ? ` (${TENSIONS.S[TENSION_LEVELS.indexOf(level)]} + ${game.i18n.localize(JLU.attributes[heroAttr] ?? heroAttr)} ${actor.system.attributes?.[heroAttr]?.value ?? 0})` : "";
      const r = await new Roll("1d20 + @v", { v: ta.system.attributes?.[vs]?.total ?? 0 }).evaluate();
      win = r.total < tn;
      detail = `${ta.name}: ${r.total} vs Tensão ${tn}${sNote}`;
    } else {
      const res = await opposedRoll(actor, attr ?? "mente", ta, vs, { bonusA: Number(test.bonus) || 0 });
      win = res.winner === "a";
      detail = `${actor.name} ${res.a.total} × ${res.b.total} ${ta.name}`;
    }
    let dmg = null;
    if (test.damage && (win || test.damageAlways || test.half)) {
      const r = await new Roll(substitute(test.damage, ctx)).evaluate();
      dmg = win ? r.total : test.half ? Math.floor(r.total / 2) : test.damageAlways ? r.total : 0;
    }
    results.push({ uuid: ta.uuid, name: token.name ?? ta.name, win, dmg, status: win ? test.status ?? [] : [], condition: win ? Number(test.condition) || 0 : 0, note: win ? test.note ?? "" : "", applied: false });
    rows.push(detail);
  }
  const flags = { kind: "abilityTest", actorUuid: actor.uuid, label, type: test.type ?? "fisico", ignoreRD: test.ignoreRD ?? 0, results, rows };
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: abilityTestCard(flags), flags: { [SYSTEM_ID]: flags } });
}

export function abilityTestCard(f) {
  const li = f.results.map((r, i) => `<li class="target ${r.win ? "sucesso" : "fracasso"}">
    <div class="line"><b>${r.name}</b> <span class="jlu-result ${r.win ? "sucesso" : "fracasso"}">${r.win ? "Afetado" : "Resistiu"}</span></div>
    <div class="line"><small>${f.rows[i]}</small></div>
    ${r.dmg ? `<div class="line dmg">Dano: <b>${r.dmg}</b></div>` : ""}
    ${r.note ? `<div class="line"><small>${r.note}</small></div>` : ""}
    ${(r.dmg || r.status.length || r.condition) && !r.applied ? `<div class="buttons"><button type="button" data-jlu-action="testApply" data-i="${i}">Aplicar ${[r.dmg ? `${r.dmg} de Dano` : "", ...r.status.map(s => JLU.statuses[s]?.label ?? s), r.condition ? `${r.condition} Condição` : ""].filter(Boolean).join(", ")}</button></div>` : r.applied ? `<span class="tag">aplicado</span>` : ""}
  </li>`).join("");
  return `<div class="jlu-card test"><header><h3>${f.label}</h3></header><ul class="targets">${li}</ul></div>`;
}

export async function onAbilityTestButton(message, el) {
  const f = foundry.utils.deepClone(message.flags[SYSTEM_ID]);
  const r = f.results[Number(el.dataset.i)];
  const target = await fromUuid(r.uuid);
  if (!target) return;
  if (!target.isOwner && !game.users.activeGM) return ui.notifications.warn("Nenhum Editor (GM) conectado.");
  if (target.isOwner) {
    const out = [];
    if (r.dmg) out.push(await target.applyDamage(r.dmg, { type: f.type, ignoreRD: f.ignoreRD ?? 0 }));
    if (r.condition) await target.markCondition(r.condition);
    for (const s of r.status) await target.toggleStatusEffect(s, { active: true });
    if (out.length) ChatMessage.create({ content: `<div class="jlu-card"><p>${out.join("</p><p>")}</p></div>` });
  } else {
    if (r.dmg) game.socket.emit(`system.${SYSTEM_ID}`, { op: "applyDamage", uuid: r.uuid, amount: r.dmg, opts: { type: f.type, ignoreRD: f.ignoreRD ?? 0 } });
    if (r.status.length) game.socket.emit(`system.${SYSTEM_ID}`, { op: "status", uuid: r.uuid, statuses: r.status });
    if (r.condition) game.socket.emit(`system.${SYSTEM_ID}`, { op: "condition", uuid: r.uuid, n: r.condition });
  }
  r.applied = true;
  return updateMessage(message, { content: abilityTestCard(f), [`flags.${SYSTEM_ID}`]: f });
}

/* -------------------------------------------- */
/*  Ataques padrão                              */
/* -------------------------------------------- */

/** Ataque desarmado (Físico, Potência). */
export function unarmedAttack(actor) {
  return performAttack(actor, { name: "Ataque Desarmado", melee: true, unarmed: true, type: "fisico" });
}

/** Ataque com uma arma (item de equipamento). */
export function weaponAttack(actor, item) {
  const m = item.system.meta ?? {};
  const ranged = m.weaponType === "ranged";
  return performAttack(actor, {
    name: item.system.label || item.name, melee: !ranged, type: "fisico", range: ranged ? m.range : "adjacente",
    weapon: { atk: Number(m.atk) || 0, dmg: Number(m.dmg) || 0, damageType: m.damageType ?? "" },
    ignoreRD: item.system.meta?.material?.ignoreRD ?? 0
  });
}

/** Ataque de Ameaça (bônus e Dano fixos da ficha). */
export function threatAttack(actor, i) {
  const a = actor.system.attacks[i];
  if (!a) return;
  const melee = !a.range || a.range === "adjacente";
  const spec = { name: a.name, bonus: a.bonus, formula: a.damage, type: a.type || "fisico", melee, note: a.note };
  // Brutamonte: primeira rolagem de Dano do Turno com Vantagem (mostrada como nota)
  if (actor.system.archetypes.includes("brutamonte") && !(actor.system.combat?.attacks)) spec.note = [spec.note, "Brutamonte: role o Dano com Vantagem (maior de duas rolagens)."].filter(Boolean).join(" ");
  if (actor.system.archetypes.includes("grupo") && actor.system.determination.value > actor.system.determination.max / 2) spec.formula = String(a.damage).replace(/d(\d+)/, (m, f) => `d${{ 3: 6, 6: 8, 8: 12, 12: 20 }[f] ?? f}`);
  return performAttack(actor, spec);
}

export { sceneState };

/* -------------------------------------------- */
/*  Teste Oposto avulso (Desarmar, Libertar-se…) */
/* -------------------------------------------- */

const OPPOSED_PRESETS = {
  livre: { label: "Teste Oposto livre", actions: "" },
  desarmar: { label: "Desarmar", actions: "3 Ações", note: "Vencendo, a arma empunhada pelo alvo é removida. O Atributo depende de como você desarma (Potência para arrancar, Precisão para acertar a arma…). Contra o Portador de um Artefato: Desvantagem." },
  libertar: { label: "Libertar-se", actions: "1 Ação", note: "Contra quem o restringiu (correntes/força bruta: Potência; amarras mágicas: Espírito; armadilha tecnológica: Mente). Sem alvo marcado, rola contra a Tensão da Cena.", free: ["imobilizado", "envolto"] }
};

/** Teste Oposto do ator contra os alvos marcados, com escolha de Atributos. */
export async function opposedTest(actor, { preset = "livre" } = {}) {
  if (!actor) return ui.notifications.warn("Selecione um token.");
  const targets = targetActors();
  const L = k => game.i18n.localize(JLU.attributes[k]);
  const opts = sel => Object.keys(JLU.attributes).map(k => `<option value="${k}" ${k === sel ? "selected" : ""}>${L(k)}</option>`).join("");
  const presetOpts = Object.entries(OPPOSED_PRESETS).map(([k, p]) => `<option value="${k}" ${k === preset ? "selected" : ""}>${p.label}${p.actions ? ` (${p.actions})` : ""}</option>`).join("");
  const content = `<div class="jlu-dialog">
    <p><b>Alvos:</b> ${targets.length ? targets.map(t => t.actor.name).join(", ") : "<em>nenhum alvo marcado</em>"}</p>
    <div class="form-group"><label>Ação</label><select name="preset">${presetOpts}</select></div>
    <div class="form-group"><label>Seu Atributo</label><select name="attr">${opts("potencia")}</select></div>
    <div class="form-group"><label>Atributo do alvo</label><select name="vs"><option value="">o mesmo</option>${opts("")}</select></div>
    <div class="form-group"><label>Vantagens / Desvantagens</label><input type="number" name="adv" value="0" min="0" style="max-width:4em"> / <input type="number" name="dis" value="0" min="0" style="max-width:4em"></div>
    <div class="form-group"><label>Bônus</label><input type="number" name="bonus" value="0"></div>
    <p class="hint">${Object.values(OPPOSED_PRESETS).filter(p => p.note).map(p => `<b>${p.label}:</b> ${p.note}`).join("<br>")}</p>
  </div>`;
  const res = await DialogV2.prompt({
    window: { title: `Teste Oposto: ${actor.name}` }, content, rejectClose: false, position: { width: 480 },
    ok: { label: "Rolar", callback: (ev, btn) => Object.fromEntries(new FormData(btn.form)) }
  });
  if (!res) return null;
  const p = OPPOSED_PRESETS[res.preset] ?? OPPOSED_PRESETS.livre;
  const attr = res.attr, vs = res.vs || res.attr;
  const label = p.label;
  if (!targets.length) {
    if (res.preset === "libertar") return rollTest(actor, { attr, label: `${label} (contra a Tensão)` });
    return ui.notifications.warn("Marque um alvo (T) para o Teste Oposto.");
  }
  const rows = [];
  let freed = false;
  for (const { actor: ta, token } of targets) {
    const r = await opposedRoll(actor, attr, ta, vs, { advA: Number(res.adv) || 0, disA: Number(res.dis) || 0, bonusA: Number(res.bonus) || 0 });
    const win = r.winner === "a";
    if (win && p.free) freed = true;
    rows.push(`<li class="target ${win ? "sucesso" : "fracasso"}"><div class="line"><b>${token.name ?? ta.name}</b>
      <span class="jlu-result ${win ? "sucesso" : "fracasso"}">${win ? `${actor.name} vence` : `${token.name ?? ta.name} vence`}</span></div>
      <div class="line"><small>${actor.name}: ${L(attr)} ${r.a.total} <span class="dim">(${r.a.formula.replace(/\s+/g, " ")})</span> × ${token.name ?? ta.name}: ${L(vs)} ${r.b.total}${r.focusB ? " (Foco!: Vantagem)" : ""}</small></div></li>`);
  }
  if (freed && actor.isOwner) for (const s of p.free) if (actor.statuses.has(s)) await actor.toggleStatusEffect(s, { active: false });
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }), rolls: [],
    content: `<div class="jlu-card test"><header><h3>${label}</h3>${p.actions ? `<span class="tag">${p.actions}</span>` : ""}</header>
      <ul class="targets">${rows.join("")}</ul>${freed ? `<p>${actor.name} se liberta.</p>` : ""}${p.note && res.preset !== "livre" ? `<p class="flavor">${p.note}</p>` : ""}</div>`
  });
}

/* -------------------------------------------- */
/*  Reação contra a jogada de Ataque             */
/* -------------------------------------------- */

/**
 * Reação que disputa com a jogada de Ataque recebida (ex.: Espelho Prismático, Apanhar Projéteis).
 * counter: { attr: atributo ou [atributos] (usa o maior), note: efeito ao vencer }
 */
export async function counterAttack(actor, counter, label) {
  const msg = [...game.messages.contents].reverse().find(m => {
    const f = m.flags?.[SYSTEM_ID];
    return f?.kind === "attack" && f.targets?.some(t => t.uuid === actor.uuid && ["sucesso", "pagina-dupla"].includes(t.result) && !t.applied);
  });
  const attrs = [].concat(counter.attr ?? "agilidade");
  const L = k => game.i18n.localize(JLU.attributes[k] ?? k);
  const best = attrs.reduce((a, k) => ((actor.system.attributes?.[k]?.total ?? 0) > (actor.system.attributes?.[a]?.total ?? 0) ? k : a), attrs[0]);
  const auto = autoDisadvantage(actor, { attr: best }).length ? 1 : 0;
  const d = d20Formula(0, auto);
  const v = (actor.system.attributes?.[best]?.total ?? 0) + (actor.system.derived?.testBy?.[best] ?? 0) + d.extra;
  const roll = await new Roll(`${d.formula} + @v`, { v }).evaluate();
  let body;
  if (!msg) body = `<p>${L(best)}: <b>${roll.total}</b>. Nenhum ataque recente contra ${actor.name} foi encontrado: compare com a jogada de Ataque.</p>`;
  else {
    const f = foundry.utils.deepClone(msg.flags[SYSTEM_ID]);
    const t = f.targets.find(x => x.uuid === actor.uuid);
    const win = roll.total > f.total;
    body = `<p>${L(best)} ${roll.total} × Ataque ${f.total} (${f.name})</p>
      <div class="jlu-result ${win ? "sucesso" : "fracasso"}">${win ? "Vence: ataque anulado" : "Falha: o ataque acerta"}</div>${win && counter.note ? `<p>${counter.note}</p>` : ""}`;
    if (win) {
      t.result = "fracasso"; t.countered = `${label}: anulado`; delete t.save;
      await updateMessage(msg, { content: attackCard(f), [`flags.${SYSTEM_ID}`]: f });
    }
  }
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), rolls: [roll], content: `<div class="jlu-card test"><header><h3>${label}</h3><span class="tag">Reação</span></header>${body}</div>` });
}
