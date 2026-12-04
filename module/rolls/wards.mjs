/**
 * Efeitos persistentes que outros personagens precisam vencer com um Teste Oposto
 * (zonas, ilusões, elos, proteções). O efeito fica registrado como buff do conjurador
 * (`buff.ward`) e o cartão no chat traz os botões para quem precisa testar.
 *
 * ward: {
 *   attr: atributo (ou lista: usa o maior) de quem testa contra o efeito
 *   vs: atributo do conjurador
 *   action: rótulo do botão ("Atravessar a passagem")
 *   win / lose: texto do resultado para quem testa
 *   endOnWin: vencer encerra o efeito
 *   hostile: inimigos que agem com hostilidade testam antes (Santuário Pacifista)
 *   dur: "turn" (até o início do próximo Turno do conjurador) | "manual" (até ser encerrado)
 *   upkeep: Determinação por Rodada para manter
 *   needTarget: exige um alvo marcado
 *   ask: pergunta de texto livre antes de criar (ex.: categoria de entidade)
 *   check: { attr, tension, label, win } teste comum do alvo (ex.: perceber o elo)
 *   disadvantage: o conjurador tem Desvantagem nos próprios Testes enquanto ativo
 *   endOnStun: termina se o conjurador ficar Atordoado ou K.O.
 *   defense: fórmula exibida como Defesa do efeito (ex.: "10+@attr.espirito")
 *   text: descrição curta do efeito ativo
 * }
 */
import { JLU, SYSTEM_ID } from "../config.mjs";
import { evaluate } from "../rules/formula.mjs";
import { opposedRoll, rollTest, tensionFor } from "./dice.mjs";

const L = k => game.i18n.localize(JLU.attributes[k] ?? k);
const attrsLabel = a => [].concat(a).map(L).join(" ou ");

/** Maior atributo do ator entre os indicados. */
export function bestAttr(actor, attrs) {
  const list = [].concat(attrs ?? "espirito");
  return list.reduce((a, k) => ((actor.system.attributes?.[k]?.total ?? 0) > (actor.system.attributes?.[a]?.total ?? 0) ? k : a), list[0]);
}

async function removeBuff(actor, id) {
  if (actor.isOwner) return actor.removeBuffs(b => b.id === id);
  game.socket.emit(`system.${SYSTEM_ID}`, { op: "removeBuff", uuid: actor.uuid, id });
}

/** Coleta o que o efeito precisa antes de pagar o custo. Retorna null se cancelado. */
export async function prepareWard(ward, label, target) {
  if (ward.needTarget && !target) {
    ui.notifications.warn(`${label}: marque o alvo (tecla T) antes de usar.`);
    return null;
  }
  let detail = "";
  if (ward.ask) {
    detail = await foundry.applications.api.DialogV2.prompt({
      window: { title: label },
      content: `<div class="form-group"><label>${ward.ask}</label><input type="text" name="v" autofocus></div>`,
      ok: { label: "Confirmar", callback: (ev, btn) => btn.form.elements.v.value.trim() },
      rejectClose: false
    });
    if (detail === null || detail === undefined) return null;
  }
  return { detail, target };
}

/** Registra o efeito no conjurador e publica o cartão com os botões. */
export async function createWard(actor, ward, label, ctx, { detail = "", target = null } = {}) {
  const id = foundry.utils.randomID();
  const name = detail ? `${label} (${detail})` : label;
  // Um novo uso substitui o anterior do mesmo efeito
  await actor.removeBuffs(b => b.ward && b.ward.source === label);
  const data = { ...ward, source: label, detail, targetUuid: target?.uuid ?? "", targetName: target?.name ?? "" };
  await actor.addBuff({
    id, label: name, ward: data, dur: ward.dur ?? "manual",
    ...(ward.upkeep ? { upkeep: Number(ward.upkeep) || 1 } : {}),
    ...(ward.disadvantage ? { disadvantageAll: true } : {})
  });
  const def = ward.defense ? evaluate(ward.defense, ctx) : null;
  const info = [
    ward.text,
    target ? `Alvo: <b>${target.name}</b>.` : "",
    def !== null ? `Defesa: <b>${def}</b>.` : "",
    ward.upkeep ? `Manutenção: ${ward.upkeep} de Determinação no início de cada Turno de ${actor.name}.` : "",
    ward.disadvantage ? `${actor.name} tem Desvantagem nos próprios Testes enquanto durar.` : "",
    ward.dur === "turn" ? `Dura até o início do próximo Turno de ${actor.name}.` : ""
  ].filter(Boolean);
  const vsText = `${attrsLabel(ward.attr)} × ${L(ward.vs)} de ${actor.name}`;
  const btns = [];
  if (ward.check) btns.push(`<button type="button" data-jlu-action="wardCheck">${ward.check.label}</button>`);
  if (!ward.hostile) btns.push(`<button type="button" data-jlu-action="ward">${ward.action ?? "Resistir"} <small>(${vsText})</small></button>`);
  btns.push(`<button type="button" data-jlu-action="wardEnd">Encerrar</button>`);
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="jlu-card ability ward"><header><h3>${name}</h3><span class="tag">Efeito ativo</span></header>
      ${info.map(t => `<p>${t}</p>`).join("")}
      ${ward.hostile ? `<p><small>Quem atacar ou agir com hostilidade testa ${vsText} automaticamente.</small></p>` : `<p><small>Selecione o token de quem testa e clique no botão.</small></p>`}
      <div class="buttons">${btns.join("")}</div></div>`,
    flags: { [SYSTEM_ID]: { kind: "ward", casterUuid: actor.uuid, buffId: id, label: name } }
  });
}

/** Quem testa contra o efeito: tokens selecionados, senão o alvo do efeito, senão o personagem do usuário. */
function resisters(caster, ward) {
  const sel = (canvas?.tokens?.controlled ?? []).map(t => t.actor).filter(a => a && a.uuid !== caster.uuid);
  if (sel.length) return [...new Map(sel.map(a => [a.uuid, a])).values()];
  if (ward.targetUuid) { const t = fromUuidSync(ward.targetUuid); if (t) return [t]; }
  const own = game.user.character;
  return own && own.uuid !== caster.uuid ? [own] : [];
}

/** Rola o Teste Oposto de um personagem contra o efeito e publica o resultado. Retorna true se venceu. */
export async function resistWard(caster, buff, actor) {
  const w = buff.ward;
  const attr = bestAttr(actor, w.attr);
  const res = await opposedRoll(caster, w.vs, actor, attr);
  const won = res.winner === "b";
  const content = `<div class="jlu-card test"><header><h3>${buff.label}</h3><span class="tag">Teste Oposto</span></header>
    <p>${actor.name}: ${L(attr)} <b>${res.b.total}</b> × ${caster.name}: ${L(w.vs)} <b>${res.a.total}</b>${res.focusB ? " <small>(Foco!: Vantagem)</small>" : ""}</p>
    <div class="jlu-result ${won ? "sucesso" : "fracasso"}">${won ? "Resistiu" : "Não resistiu"}</div>
    <p>${won ? w.win ?? "" : w.lose ?? ""}</p>${won && w.endOnWin ? `<p><small>${buff.label} termina.</small></p>` : ""}</div>`;
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), rolls: [res.b, res.a], content });
  if (won && w.endOnWin) await removeBuff(caster, buff.id);
  return won;
}

/** Botões do cartão do efeito. */
export async function onWardButton(message, action) {
  const f = message.flags?.[SYSTEM_ID] ?? {};
  const caster = await fromUuid(f.casterUuid);
  const buff = caster?.system.buffs?.find(b => b.id === f.buffId);
  if (!buff) return ui.notifications.info(`${f.label ?? "O efeito"} já terminou.`);
  const w = buff.ward;
  if (action === "wardEnd") {
    if (!caster.isOwner) return ui.notifications.warn("Só quem controla o conjurador pode encerrar o efeito.");
    await caster.removeBuffs(b => b.id === buff.id);
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: caster }), content: `<div class="jlu-card"><p>${caster.name} encerra ${buff.label}.</p></div>` });
  }
  const who = resisters(caster, w);
  if (!who.length) return ui.notifications.warn("Selecione o token de quem faz o teste.");
  if (action === "wardCheck") {
    for (const a of who) {
      const attr = bestAttr(a, w.check.attr);
      await rollTest(a, { attr, tension: tensionFor(a, w.check.tension ?? "dificil", attr), label: `${w.check.label} (${buff.label})`, flavor: w.check.win ?? "", skipDialog: true });
    }
    return;
  }
  for (const a of who) await resistWard(caster, buff, a);
}

/** Efeitos que inimigos precisam vencer antes de uma ação hostil (Santuário Pacifista). Retorna false se a ação é perdida. */
export async function hostileCheck(actor, label = "Ação hostil") {
  if (!actor) return true;
  const seen = new Set([actor.uuid]);
  const pool = [...(game.combat?.combatants ?? [])].map(c => c.actor).concat((canvas?.tokens?.placeables ?? []).map(t => t.actor));
  const myDisp = actor.getActiveTokens?.()[0]?.document?.disposition;
  for (const caster of pool) {
    if (!caster || seen.has(caster.uuid)) continue;
    seen.add(caster.uuid);
    const casterDisp = caster.getActiveTokens?.()[0]?.document?.disposition;
    if (myDisp !== undefined && myDisp === casterDisp) continue; // aliados não são afetados
    for (const buff of caster.system.buffs ?? []) {
      if (!buff.ward?.hostile) continue;
      const inZone = await foundry.applications.api.DialogV2.confirm({
        window: { title: buff.label },
        content: `<p><b>${caster.name}</b> mantém <b>${buff.label}</b>.</p><p>${label} de ${actor.name} é contra alguém dentro da Zona?</p>`,
        yes: { label: "Sim: fazer o Teste Oposto" }, no: { label: "Não" }, rejectClose: false
      });
      if (!inZone) continue;
      if (!(await resistWard(caster, buff, actor))) return false;
    }
  }
  return true;
}

/** Início do Turno do conjurador: manutenção e término por Atordoado/K.O. Retorna mensagens. */
export async function wardTurnStart(actor) {
  const msgs = [];
  const st = actor.statuses;
  const stunned = st.has("atordoado") || actor.system.ko;
  for (const b of actor.system.buffs ?? []) {
    if (!b.ward) continue;
    if (b.ward.endOnStun && stunned) {
      await actor.removeBuffs(x => x.id === b.id);
      msgs.push(`${b.label} termina: ${actor.name} está Atordoado ou K.O.`);
      continue;
    }
    if (b.upkeep) {
      if (actor.system.determination.value >= b.upkeep) {
        await actor.update({ "system.determination.value": actor.system.determination.value - b.upkeep });
        msgs.push(`${actor.name} mantém ${b.label} (−${b.upkeep} de Determinação).`);
      } else {
        await actor.removeBuffs(x => x.id === b.id);
        msgs.push(`${actor.name} não tem Determinação para manter ${b.label}: o efeito termina.`);
      }
    }
  }
  return msgs;
}
