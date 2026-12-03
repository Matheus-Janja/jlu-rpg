/**
 * Uso de habilidades (Poderes, Técnicas, Arquétipos, Conhecimentos, Traços, Apetrechos):
 * calcula o custo de Determinação (com modificadores de Arquétipo e Status), paga e executa a automação.
 */
import { JLU, SYSTEM_ID } from "../config.mjs";
import { evaluate, substitute } from "../rules/formula.mjs";
import { performAttack, abilityTest, targetActors } from "./combat.mjs";
import { sceneState } from "./dice.mjs";

const { DialogV2 } = foundry.applications.api;
const GRADE_COST = { 1: 1, 2: 2, 3: 4, 4: 6, 5: 8 };

/** Encontra a habilidade dentro do item. */
export function findAbility(item, abilityId) {
  const list = item.system.abilities ?? [];
  return list.find(a => (a.id ?? a.key ?? a.name) === abilityId) ?? list[Number(abilityId)];
}

/** Custo base de Determinação. Retorna { cost, note }. */
export function baseCost(item, ab, ctx) {
  const auto = ab.auto ?? {};
  if (auto.costFormula) return { cost: Math.ceil(evaluate(auto.costFormula, ctx)), note: "" };
  if (typeof ab.cost === "number") return { cost: ab.cost, note: "" };
  if (typeof auto.cost === "number") return { cost: auto.cost, note: "" };
  const n = String(ab.costNote ?? "").toLowerCase();
  if (!n) return { cost: 0, note: "" };
  if (n.includes("por grau")) return { cost: GRADE_COST[ctx.g] ?? ctx.g, note: ab.costNote };
  if (n === "@g") return { cost: ctx.g, note: "" };
  const m = n.match(/^(\d+)$/);
  if (m) return { cost: Number(m[1]), note: "" };
  return { cost: 0, note: ab.costNote };
}

/** Modificadores do Arquétipo/Status sobre o custo. */
export function costModifiers(actor, base) {
  const mods = [];
  if (base <= 0) return { total: base, mods };
  let total = base;
  const arch = actor.items.find(i => i.type === "archetype");
  const cm = arch?.system.costMod;
  const st = sceneState();
  if (cm?.scene && cm.scene === st.sceneType) { total += cm.amount; mods.push(`${arch.name} (+${cm.amount})`); }
  if (cm?.firstRound && game.combat?.started && game.combat.round === 1) { total += cm.amount; mods.push(`${arch.name}: primeira Rodada (+${cm.amount})`); }
  const audience = cm?.noAudience ? { amount: cm.amount, label: `${arch.name}: sem plateia (+${cm.amount})` } : null;
  if (actor.statuses.has("confuso")) { total *= 2; mods.push("Confuso (×2)"); }
  return { total: Math.max(1, total), mods, audience };
}

/** Diálogo de confirmação do uso. */
async function confirmUse(actor, { name, cost, mods, note, audience, activation, description }) {
  const content = `<div class="jlu-dialog">
    ${activation ? `<p><b>Ativação:</b> ${JLU.activation[activation] ?? activation}</p>` : ""}
    <div class="form-group"><label>Custo de Determinação</label><input type="number" name="cost" value="${cost}" min="0"></div>
    ${mods.length ? `<p class="hint">${mods.join("; ")}</p>` : ""}
    ${note ? `<p class="hint">Custo especial: ${note}</p>` : ""}
    ${audience ? `<div class="form-group"><label>${audience.label}</label><input type="checkbox" name="noAudience"></div>` : ""}
    <p class="hint">Determinação atual: ${actor.system.determination.value}</p>
    <div class="desc">${description ?? ""}</div>
  </div>`;
  return DialogV2.prompt({
    window: { title: name }, content, rejectClose: false, position: { width: 460 },
    ok: { label: "Usar", callback: (ev, btn) => { const fd = new FormData(btn.form); return { cost: (Number(fd.get("cost")) || 0) + (fd.get("noAudience") === "on" ? audience.amount : 0) }; } }
  });
}

/**
 * Usa uma habilidade de um item do ator.
 * item: Item (power, archetype, knowledge, trait, equipment, origin); abilityId: id/nome/índice (ou null para itens com `auto` próprio)
 */
export async function useAbility(actor, item, abilityId = null, { skipConfirm = false } = {}) {
  if (!actor || !item) return;
  const ctx = item.formulaContext?.() ?? { g: 1, t: actor.system.derived?.t ?? 1, attr: actor.system.derived?.attributes ?? {}, dd: 6 };
  let ab;
  if (abilityId !== null && abilityId !== undefined && abilityId !== "") ab = findAbility(item, abilityId);
  else ab = { name: item.name, auto: item.system.auto ?? item.system.meta?.auto ?? null, description: item.system.description, activation: "1" };
  if (!ab) return ui.notifications.warn("Habilidade não encontrada.");
  const auto = ab.auto ?? {};
  const label = ab.name === item.name ? item.name : `${item.name}: ${ab.name}`;

  // Apetrechos: usos
  if (item.type === "equipment" && item.system.uses?.max) {
    if (item.system.uses.value <= 0) return ui.notifications.warn(`${item.name}: sem usos restantes nesta Edição.`);
  }

  const { cost: base, note } = baseCost(item, ab, ctx);
  const cm = costModifiers(actor, base);
  let cost = cm.total;
  if (!skipConfirm && (base > 0 || note || cm.audience || auto.attack || auto.test)) {
    const res = await confirmUse(actor, { name: label, cost, mods: cm.mods, note, audience: cm.audience, activation: ab.activation, description: ab.description });
    if (!res) return;
    cost = res.cost;
  }
  if (cost > 0 && !(await actor.spendDetermination(cost))) return;
  if (item.type === "equipment" && item.system.uses?.max) await item.update({ "system.uses.value": item.system.uses.value - 1 });
  if (auto.selfCondition) await actor.markCondition(Number(auto.selfCondition) || 1);
  if (auto.costCondition) await actor.markCondition(1);

  const notes = [];
  // Ataque
  if (auto.attack) {
    const atk = { name: label, ...auto.attack };
    if (atk.ignoreRD === undefined && auto.ignoreRD) atk.ignoreRD = auto.ignoreRD;
    if (auto.extraDamage) atk.dmg = `${atk.dmg ?? 0}+${auto.extraDamage}`;
    if (!atk.melee && !atk.range && !atk.unarmed) atk.melee = true;
    await performAttack(actor, atk, ctx);
  }
  // Teste (Oposto ou contra Tensão)
  if (auto.test) await abilityTest(actor, auto.test, ctx, label);

  // Efeitos temporários / próximos ataques
  const durMap = { turn: "turn", round: "round", scene: "scene" };
  if (auto.mods && (ab.activation !== "passive" || auto.dur)) {
    await actor.addBuff({ label, mods: auto.mods, dur: durMap[auto.dur] ?? "scene", g: ctx.g, t: ctx.t });
    notes.push(`Efeito ativo (${auto.dur === "turn" ? "até o fim do Turno" : auto.dur === "round" ? "até o fim da Rodada" : "até o fim da Cena"}).`);
  }
  if (auto.nextAttack) {
    await actor.addBuff({ label, nextAttack: { atk: auto.nextAttack.atk ?? 0, dmg: auto.nextAttack.dmg ?? 0, dice: auto.nextAttack.dice ?? 0, advantage: !!auto.nextAttack.advantage }, dur: "scene", g: ctx.g });
    notes.push("Bônus aplicado ao próximo Ataque.");
  }
  if (auto.extraDamage && !auto.attack) {
    await actor.addBuff({ label, nextAttack: { dmg: substitute(auto.extraDamage, ctx) }, dur: "scene", g: ctx.g });
    notes.push(`+${evaluate(auto.extraDamage, ctx)} de Dano no próximo Ataque.`);
  }
  if (auto.dodgeBonus || auto.blockBonus) {
    const mods = {};
    if (auto.dodgeBonus) mods.dodge = String(evaluate(auto.dodgeBonus, ctx));
    if (auto.blockBonus) mods.block = String(evaluate(auto.blockBonus, ctx));
    await actor.addBuff({ label, mods, dur: "round", g: ctx.g });
    notes.push("Bônus de Reação até o fim da Rodada.");
  }
  if (auto.regen) {
    await actor.addBuff({ label, regen: evaluate(auto.regen, ctx), dur: "scene" });
    notes.push(`Regeneração de ${evaluate(auto.regen, ctx)} por Turno.`);
  }
  // Cura
  if (auto.heal) {
    const formula = substitute(auto.heal, ctx);
    const roll = await new Roll(formula || "0").evaluate();
    const who = auto.healTarget || auto.target === "ally" ? targetActors()[0]?.actor ?? actor : actor;
    const got = await who.heal(roll.total);
    notes.push(`${who.name} recupera ${got} de Determinação (${formula} = ${roll.total}).`);
  }
  if (auto.clearCondition) {
    const who = auto.target === "ally" || auto.healTarget ? targetActors()[0]?.actor ?? actor : actor;
    if (who.isOwner) await who.clearCondition(Number(auto.clearCondition) || 1);
    else game.socket.emit(`system.${SYSTEM_ID}`, { op: "clearCondition", uuid: who.uuid, n: Number(auto.clearCondition) || 1 });
    notes.push(`${who.name} desmarca ${Number(auto.clearCondition) || 1} Condição.`);
  }
  if (auto.selfStatus) for (const s of [].concat(auto.selfStatus)) await actor.toggleStatusEffect(s, { active: true });
  if (auto.removeStatus) for (const s of [].concat(auto.removeStatus)) await actor.toggleStatusEffect(s, { active: false });
  if (auto.grantPR || auto.plotPoint) {
    const n = Number(auto.grantPR ?? auto.plotPoint) || 1;
    await actor.update({ "system.plotPoints": (actor.system.plotPoints ?? 0) + n });
    notes.push(`+${n} Ponto de Roteiro.`);
  }
  if (auto.grant) notes.push(`Concede ${auto.grant.power ?? auto.grant.trait ?? ""}${auto.grant.grade ? ` Grau ${evaluate(auto.grant.grade, ctx)}` : ""}.`);
  if (auto.immune) notes.push(`Imunidade: ${[].concat(auto.immune).join(", ")}.`);
  if (auto.negate) notes.push("Anula o ataque/efeito.");
  if (auto.halfDamage) notes.push(`Metade do Dano ${[].concat(auto.halfDamage).join(", ")}.`);
  if (auto.destinyDice) notes.push(`Dados do Destino: ${auto.destinyDice}.`);
  if (auto.crisisReroll) notes.push("Pode rolar novamente o Dado de Crise.");

  const costText = cost > 0 ? ` — ${cost} de Determinação` : "";
  if (!auto.attack && !auto.test) {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="jlu-card ability"><header><h3>${label}</h3>${ab.activation ? `<span class="tag">${JLU.activation[ab.activation] ?? ab.activation}</span>` : ""}</header>
        <div class="desc">${ab.description ?? ""}</div>
        ${notes.length ? `<ul class="notes">${notes.map(n => `<li>${n}</li>`).join("")}</ul>` : ""}
        <footer><small>${actor.name}${costText}</small></footer></div>`
    });
  } else if (notes.length || cost) {
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="jlu-card ability"><p><b>${label}</b>${costText}</p>${notes.length ? `<ul class="notes">${notes.map(n => `<li>${n}</li>`).join("")}</ul>` : ""}</div>` });
  }
}

/** Mostra o item no chat. */
export async function itemToChat(actor, item) {
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="jlu-card"><header><h3>${item.name}</h3></header><div class="desc">${item.system.description ?? ""}</div></div>`
  });
}
