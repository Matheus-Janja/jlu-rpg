/**
 * Uso de habilidades (Poderes, Técnicas, Arquétipos, Conhecimentos, Traços, Apetrechos):
 * calcula o custo de Determinação (com modificadores de Arquétipo e Status), paga e executa a automação.
 */
import { JLU, SYSTEM_ID } from "../config.mjs";
import { evaluate, substitute } from "../rules/formula.mjs";
import { performAttack, abilityTest, targetActors, counterAttack } from "./combat.mjs";
import { prepareWard, createWard } from "./wards.mjs";
import { sceneState } from "./dice.mjs";
import { enhancementsOf, enhancedAbility, baseOf, isPassive } from "../rules/enhance.mjs";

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

/** Escolha das melhorias ativadas ao usar a habilidade base. Retorna a lista de ids ou null. */
async function enhanceDialog(item, base, options, pre, ctx) {
  const passive = enhancementsOf(item, base).filter(isPassive);
  const act = a => JLU.activation[a.activation] ?? a.activation;
  const row = a => `<label class="chk enhance-opt"><input type="checkbox" name="e" value="${a.id}" ${pre.includes(a.id) ? "checked" : ""}>
    <b>${a.name}</b> <small>(G${a.grade} · ${act(a)} · ${a.cost ?? 0} Det. ${a.auto.replaceCost ? "no lugar do custo básico" : "a mais"})</small>
    <div class="desc">${a.description ?? ""}</div></label>`;
  const content = `<div class="jlu-dialog enhance">
    <p><b>${base.name}</b> <small>(${act(base)} · ${base.cost ?? 0} Det.)</small></p>
    ${passive.length ? `<p class="hint">Sempre aplicadas: ${passive.map(a => a.name).join(", ")}.</p>` : ""}
    <p>Melhorias do Grau ${ctx.g} que você pode aplicar neste uso:</p>
    ${options.map(row).join("")}
    <p class="hint">Sem nenhuma marcada, usa a versão básica. Versões que substituem o custo somam entre si.</p></div>`;
  return DialogV2.prompt({
    window: { title: `${item.name}: ${base.name}` }, content, rejectClose: false, position: { width: 480 },
    ok: { label: "Continuar", callback: (ev, btn) => [...btn.form.querySelectorAll("input[name=e]:checked")].map(i => i.value) }
  });
}

const KNOWLEDGE_LABEL = { estrategia: "Estratégia", academico: "Acadêmico", engenharia: "Engenharia", tecnologia: "Tecnologia", medicina: "Medicina", psicologia: "Psicologia" };

/** Diálogo para montar um construto: escolhe até Grau características. Retorna { traits:[…], cost } ou null. */
async function constructDialog(actor, item, ab, ctx, extra) {
  const spec = ab.auto.construct;
  const knows = new Set(actor.items.filter(i => i.type === "knowledge").map(i => i.system.key));
  const row = ([key, name, text, , req], unique) => {
    const ok = !unique || knows.has(req);
    const reqLabel = unique ? ` <small>(requer ${KNOWLEDGE_LABEL[req] ?? req}${ok ? "" : " — você não tem"})</small>` : "";
    return `<label class="chk construct-trait"><input type="checkbox" name="t" value="${key}" ${ok ? "" : "disabled"}> <b>${name}</b>${reqLabel}<br><small>${substituteNums(text, ctx.g)}</small></label>`;
  };
  const content = `<div class="jlu-dialog construct">
    <p>Escolha até <b>${ctx.g}</b> característica(s) (Grau ${ctx.g}). Custo: 2 + 1 por característica${extra.mods.length ? ` (${extra.mods.join("; ")})` : ""}. Manter: 1 de Determinação por Rodada.</p>
    <div class="construct-list">${spec.traits.map(t => row(t, false)).join("")}</div>
    ${spec.unique?.length ? `<h4>Características Únicas</h4><div class="construct-list">${spec.unique.map(t => row(t, true)).join("")}</div>` : ""}
    <p class="hint">Determinação atual: ${actor.system.determination.value}</p>
  </div>`;
  return DialogV2.prompt({
    window: { title: `${item.name}: Criar Construto` }, content, rejectClose: false, position: { width: 520 },
    ok: {
      label: "Criar", callback: (ev, btn) => {
        const keys = new FormData(btn.form).getAll("t");
        if (keys.length > ctx.g) { ui.notifications.warn(`No máximo ${ctx.g} característica(s).`); return null; }
        const all = [...spec.traits, ...(spec.unique ?? [])];
        return { traits: keys.map(k => all.find(t => t[0] === k)), cost: extra.total + keys.length };
      }
    }
  });
}
/** Troca "Grau" nos textos das características pelo número (ex.: "2×Grau" → "6"). */
function substituteNums(text, g) {
  return text.replace(/(\d+)×Grau/g, (_, n) => String(Number(n) * g)).replace(/Grau×(\d+)/g, (_, n) => String(Number(n) * g)).replace(/\bGrau\b/g, String(g));
}

/** Construto ativo do ator (efeito temporário criado por "Criar Construto"). */
export function activeConstruct(actor) {
  return (actor.system.buffs ?? []).find(b => b.construct);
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

  // Melhorias: a habilidade base é usada na versão do Grau atual (passivas sempre; ativadas à escolha).
  // Usar a própria melhoria leva à base com ela marcada.
  let enhanced = [];
  if (item.type === "power") {
    let pre = [];
    if (ab.auto?.enhance) {
      const b = baseOf(item, ab);
      if (b) { if (!isPassive(ab)) pre = [ab.id]; ab = b; }
    }
    const options = enhancementsOf(item, ab).filter(e => !isPassive(e));
    let chosen = pre;
    if (options.length && !skipConfirm) {
      chosen = await enhanceDialog(item, ab, options, pre, ctx);
      if (!chosen) return;
    }
    const res = enhancedAbility(item, ab, chosen);
    enhanced = res.applied;
    ab = res.ability;
  }
  const auto = ab.auto ?? {};
  const label = ab.name === item.name ? item.name : `${item.name}: ${ab.name}`;

  // Apetrechos: usos
  if (item.type === "equipment" && item.system.uses?.max) {
    if (item.system.uses.value <= 0) return ui.notifications.warn(`${item.name}: sem usos restantes nesta Edição.`);
  }

  // Construtos
  if (auto.construct) return createConstruct(actor, item, ab, ctx, label);
  let built = null;
  if (auto.constructAttack) {
    built = activeConstruct(actor);
    if (!built) return ui.notifications.warn(`${actor.name} não tem um construto ativo. Use "Criar Construto" primeiro.`);
  }

  // Efeito persistente (zona, ilusão, elo, proteção): coleta alvo/detalhe antes de pagar
  let wardPrep = null;
  if (auto.ward) {
    wardPrep = await prepareWard(auto.ward, label, targetActors()[0]?.actor ?? null);
    if (!wardPrep) return;
  }

  const { cost: base, note } = baseCost(item, ab, ctx);
  const cm = costModifiers(actor, base);
  let cost = cm.total;
  if (!skipConfirm && (base > 0 || note || cm.audience || (auto.attack && !auto.constructAttack) || auto.test)) {
    const res = await confirmUse(actor, { name: label, cost, mods: cm.mods, note, audience: cm.audience, activation: ab.activation, description: ab.description });
    if (!res) return;
    cost = res.cost;
  }
  if (cost > 0 && !(await actor.spendDetermination(cost))) return;
  if (item.type === "equipment" && item.system.uses?.max) await item.update({ "system.uses.value": item.system.uses.value - 1 });
  if (auto.selfCondition) await actor.markCondition(Number(auto.selfCondition) || 1);
  if (auto.costCondition) await actor.markCondition(1);

  const notes = enhanced.map(e => `<b>${e.name}</b>: ${String(e.description ?? "").replace(/<[^>]+>/g, " ").trim()}`);
  // Ataque
  if (auto.attack) {
    const atk = { name: label, ...auto.attack };
    if (atk.ignoreRD === undefined && auto.ignoreRD) atk.ignoreRD = auto.ignoreRD;
    if (auto.extraDamage) atk.dmg = `${atk.dmg ?? 0}+${auto.extraDamage}`;
    if (!atk.melee && !atk.range && !atk.unarmed) atk.melee = true;
    if (built) {
      atk.name = `${label} (${built.construct.names.join(", ")})`;
      if (built.construct.keys.includes("perigoso")) atk.dmg = `${atk.dmg ?? 0}+${built.construct.g}`;
    }
    await performAttack(actor, atk, ctx);
  }
  // Teste (Oposto ou contra Tensão)
  if (auto.test) await abilityTest(actor, auto.test, ctx, label);
  // Reação que disputa com a jogada de Ataque recebida
  if (auto.counter) await counterAttack(actor, auto.counter, label);
  // Efeito persistente com Teste Oposto para outros personagens
  if (auto.ward) await createWard(actor, auto.ward, label, ctx, wardPrep);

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
  if (!auto.attack && !auto.test && !auto.counter && !auto.ward) {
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

/** Cria o construto: escolhe características, paga e registra o efeito (substitui um construto anterior). */
async function createConstruct(actor, item, ab, ctx, label) {
  // Cópias antigas do item (antes da v0.2.2) não têm a lista de características: atualiza pelo compêndio.
  if (typeof ab.auto.construct !== "object") {
    const fresh = await refreshFromCompendium(item);
    ab = fresh ? findAbility(item, ab.id ?? ab.name) ?? ab : ab;
    if (typeof ab.auto?.construct !== "object") return ui.notifications.error(`${item.name}: não foi possível carregar as características de construto. Arraste o poder de novo do compêndio Poderes.`);
  }
  const cm = costModifiers(actor, 2);
  const res = await constructDialog(actor, item, ab, ctx, cm);
  if (!res) return;
  if (!(await actor.spendDetermination(res.cost))) return;
  const keys = res.traits.map(t => t[0]);
  const mods = {};
  for (const t of res.traits) for (const [k, v] of Object.entries(t[3] ?? {})) mods[k] = String(substituteNums(String(v).replace("@g", ctx.g), ctx.g));
  await actor.removeBuffs(b => b.construct);
  await actor.addBuff({
    label: `Construto${res.traits.length ? `: ${res.traits.map(t => t[1]).join(", ")}` : ""}`, mods, dur: "scene", g: ctx.g,
    construct: { item: item.id, g: ctx.g, keys, names: res.traits.map(t => t[1]), upkeep: 1 }
  });
  const list = res.traits.map(t => `<li><b>${t[1]}</b>: ${substituteNums(t[2], ctx.g)}</li>`).join("");
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="jlu-card ability"><header><h3>${label}</h3><span class="tag">1 Ação</span></header>
      ${list ? `<ul class="notes">${list}</ul>` : "<p>Construto simples, sem características.</p>"}
      <p class="hint">Defesa do construto: ${Math.floor((actor.system.derived?.defense ?? 0) / 2)} · 1 Caixa de Condição · manter custa 1 de Determinação no início de cada Turno.</p>
      <footer><small>${actor.name} — ${res.cost} de Determinação</small></footer></div>`
  });
}

/** Atualiza as habilidades e a descrição de um poder embutido com a versão do compêndio (mantém Grau e escolhas). */
export async function refreshFromCompendium(item) {
  const pack = game.packs.get(`${SYSTEM_ID}.poderes`);
  if (!pack || !item.system.key) return false;
  const docs = await pack.getDocuments();
  const src = docs.find(d => d.system.key === item.system.key);
  if (!src) return false;
  await item.update({ "system.abilities": src.system.toObject().abilities, "system.description": src.system.description, "system.meta": src.system.toObject().meta });
  ui.notifications.info(`${item.name} atualizado com a versão atual do compêndio.`);
  return true;
}

/**
 * Atualiza os Poderes já embutidos nos atores do mundo com a versão atual do compêndio
 * (habilidades, descrição e dados extras). Grau, escolhas e seleções são mantidos.
 * Retorna o número de itens atualizados.
 */
export async function migratePowers() {
  const pack = game.packs.get(`${SYSTEM_ID}.poderes`);
  if (!pack) return 0;
  const byKey = new Map((await pack.getDocuments()).map(d => [d.system.key, d.system.toObject()]));
  const actors = [...game.actors];
  for (const scene of game.scenes) for (const tok of scene.tokens) if (!tok.actorLink && tok.actor) actors.push(tok.actor);
  let n = 0;
  for (const actor of actors) {
    const updates = [];
    for (const item of actor.items) {
      if (item.type !== "power") continue;
      const src = byKey.get(item.system.key);
      if (!src) continue;
      if (JSON.stringify(src.abilities) === JSON.stringify(item.system.toObject().abilities)) continue;
      updates.push({ _id: item.id, "system.abilities": src.abilities, "system.description": src.description, "system.meta": src.meta });
    }
    if (updates.length) {
      await actor.updateEmbeddedDocuments("Item", updates);
      n += updates.length;
    }
  }
  return n;
}

/** Mostra o item no chat. */
export async function itemToChat(actor, item) {
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="jlu-card"><header><h3>${item.name}</h3></header><div class="desc">${item.system.description ?? ""}</div></div>`
  });
}
