import { SYSTEM_ID } from "../config.mjs";
import { wardTurnStart } from "../rolls/wards.mjs";

export class JLUActor extends Actor {
  get isHero() { return this.type === "hero"; }
  get isThreat() { return this.type === "threat"; }

  getRollData() {
    const data = super.getRollData();
    const s = this.system;
    if (!s.derived) return data;
    data.attr = s.derived.attributes;
    data.t = s.derived.t ?? s.tierData?.n ?? 1;
    data.initiative = this.isHero ? s.derived.initiative : s.initiative;
    return data;
  }

  /** Determinação atual / máxima. */
  get det() { return { value: this.system.determination?.value ?? 0, max: this.system.determination?.max ?? 0 }; }
  get conditionBoxes() { return this.isHero ? this.system.conditionBoxes : this.system.boxes; }

  async spendDetermination(n) {
    const v = this.det.value;
    if (n > v) { ui.notifications.warn(`${this.name}: Determinação insuficiente (${v}/${n}).`); return false; }
    await this.update({ "system.determination.value": v - n });
    return true;
  }

  async heal(n) {
    if (this.statuses.has("exausto")) { ui.notifications.info(`${this.name} está Exausto e não recupera Determinação.`); return 0; }
    const { value, max } = this.det;
    const nv = Math.min(max, value + Math.max(0, n));
    await this.update({ "system.determination.value": nv });
    return nv - value;
  }

  /** Marca n Condições. Atualiza o Status K.O. */
  async markCondition(n = 1) {
    if (!this.system.conditions && this.system.conditions !== 0) return;
    const boxes = this.conditionBoxes;
    const nv = Math.min(boxes, this.system.conditions + n);
    await this.update({ "system.conditions": nv });
    if (nv >= boxes) await this.toggleStatusEffect("ko", { active: true, overlay: true });
    return nv;
  }

  async clearCondition(n = 1) {
    const nv = Math.max(0, this.system.conditions - n);
    await this.update({ "system.conditions": nv });
    if (nv < this.conditionBoxes && this.statuses.has("ko")) await this.toggleStatusEffect("ko", { active: false });
    return nv;
  }

  /** RD aplicável a um tipo de Dano. */
  rdAgainst(type, { ranged = false } = {}) {
    const d = this.system.derived ?? {};
    let rd = (this.isHero ? d.rd : this.system.rd) ?? 0;
    rd += d.rdBy?.[type] ?? 0;
    if (type === "fisico" && ranged) rd += d.rdBy?.projetil ?? 0;
    if (type !== "magico") rd += d.rdBy?.nonmagic ?? 0;
    return Math.max(0, rd);
  }

  /**
   * Aplica Dano: RD, Determinação, Condições, Vulnerável e K.O.
   * opts: { type, ignoreRD (número|true), pd (Página Dupla), lethal, ranged, raw (ignora RD) }
   * Retorna um texto de resumo.
   */
  async applyDamage(amount, { type = "fisico", ignoreRD = 0, pd = false, lethal = false, ranged = false, raw = false } = {}) {
    // ignoreRD: true/"all" ignora toda RD; "base" ignora a RD geral, mas não a específica do tipo (ex.: RD psíquica)
    let rd = raw || ignoreRD === true || ignoreRD === "all" ? 0
      : ignoreRD === "base" ? Math.max(0, this.system.derived?.rdBy?.[type] ?? 0)
      : Math.max(0, this.rdAgainst(type, { ranged }) - (Number(ignoreRD) || 0));
    const dmg = Math.max(0, Math.floor(amount) - rd);
    const parts = [`${this.name}: ${amount} de Dano${rd ? ` − RD ${rd}` : ""} = <b>${dmg}</b>`];
    if (dmg <= 0) return parts[0] + " (nenhum efeito)";
    if (this.isThreat && this.system.minion) {
      await this.markCondition(this.conditionBoxes);
      parts.push("Capanga: K.O.!");
      return this.#finish(parts, lethal);
    }
    const det = this.det.value;
    if (det <= 0 || this.statuses.has("vulneravel")) {
      if (pd) { await this.markCondition(this.conditionBoxes); parts.push("Página Dupla sem Determinação: K.O.!"); }
      else { const c = await this.markCondition(1); parts.push(`marca uma Condição (${c}/${this.conditionBoxes})`); }
      if (det > 0) await this.update({ "system.determination.value": Math.max(0, det - dmg) });
      if (this.statuses.has("adormecido")) await this.toggleStatusEffect("adormecido", { active: false });
      return this.#finish(parts, lethal);
    }
    const nv = det - dmg;
    if (nv <= 0) {
      await this.update({ "system.determination.value": 0 });
      const c = await this.markCondition(1);
      await this.toggleStatusEffect("vulneravel", { active: true });
      parts.push(`Determinação esgotada: marca uma Condição (${c}/${this.conditionBoxes}) e fica Vulnerável`);
    } else {
      await this.update({ "system.determination.value": nv });
      parts.push(`Determinação ${det} → ${nv}`);
    }
    if (this.statuses.has("adormecido")) await this.toggleStatusEffect("adormecido", { active: false });
    return this.#finish(parts, lethal);
  }

  #finish(parts, lethal) {
    if (this.system.conditions >= this.conditionBoxes) {
      parts.push(lethal ? "<b>Dano Letal: morte!</b>" : "<b>K.O.</b>");
      if (lethal) this.toggleStatusEffect("dead", { active: true, overlay: true });
    }
    return parts.join("; ");
  }

  /** Marca uma Condição voluntariamente para ignorar todo o Dano de um ataque. */
  async absorbWithCondition() {
    const c = await this.markCondition(1);
    return `${this.name} marca uma Condição (${c}/${this.conditionBoxes}) e ignora o Dano.`;
  }

  /* ---------- Efeitos temporários (buffs) ---------- */

  async addBuff(buff) {
    const list = foundry.utils.deepClone(this.system.buffs ?? []);
    list.push({ id: foundry.utils.randomID(), round: game.combat?.round ?? 0, ...buff });
    await this.update({ "system.buffs": list });
  }

  async removeBuffs(pred) {
    const list = (this.system.buffs ?? []).filter(b => !pred(b));
    if (list.length !== (this.system.buffs ?? []).length) await this.update({ "system.buffs": list });
  }

  /** Bônus de "próximo ataque" acumulados e consumidos. */
  async consumeNextAttack() {
    const list = this.system.buffs ?? [];
    const next = list.filter(b => b.nextAttack);
    if (next.length) await this.update({ "system.buffs": list.filter(b => !b.nextAttack) });
    return next;
  }

  /* ---------- Turnos ---------- */

  /** Início do Turno: zera Ataques Múltiplos/Reação, aplica Sangrando, Envolto, Queimado, Congelado e Envenenado. */
  async onTurnStart() {
    await this.update({ "system.combat.attacks": 0, "system.combat.reactionUsed": false });
    await this.removeBuffs(b => b.dur === "turn");
    const st = this.statuses;
    const msgs = [];
    const t = this.system.derived?.t ?? this.system.tierData?.n ?? 1;
    if (st.has("sangrando")) msgs.push(await this.applyDamage(t, { raw: true }) + " (Sangrando)");
    if (st.has("envolto") || st.has("queimado") || st.has("envenenado")) msgs.push(await this.applyDamage(2, { raw: true }) + " (Envolto/Queimado)");
    if (st.has("congelado")) msgs.push(await this.applyDamage(1, { raw: true }) + " (Congelado)");
    if (st.has("atordoado")) msgs.push(`${this.name} está Atordoado: −1 Ação neste Turno.`);
    if (st.has("confuso")) {
      const r = await new Roll("1d6").evaluate();
      msgs.push(`${this.name} está Confuso (1d6 = ${r.total}): ${r.total <= 4 ? "ataca o aliado mais próximo com todas as Ações!" : "age normalmente, mas custos de Determinação dobram."}`);
    }
    const built = (this.system.buffs ?? []).find(b => b.construct);
    if (built) {
      const up = Number(built.construct.upkeep) || 1;
      if (this.system.determination.value >= up) {
        await this.update({ "system.determination.value": this.system.determination.value - up });
        msgs.push(`${this.name} mantém o construto (−${up} de Determinação).`);
      } else {
        await this.removeBuffs(b => b.construct);
        msgs.push(`${this.name} não tem Determinação para manter o construto: ele se desfaz.`);
      }
    }
    msgs.push(...await wardTurnStart(this));
    for (const b of this.system.buffs ?? []) if (b.regen) msgs.push(`${this.name} recupera ${await this.heal(Number(b.regen) || 0)} (Regeneração).`);
    if (msgs.length) ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content: `<div class="jlu-card"><p>${msgs.join("</p><p>")}</p></div>` });
  }
}

export class JLUItem extends Item {
  /** Dados de contexto para fórmulas das habilidades. */
  formulaContext() {
    const actor = this.actor;
    const d = actor?.system?.derived ?? {};
    return {
      g: this.system.grade ?? 0, t: d.t ?? 1, attr: d.attributes ?? {},
      dd: Number(String(d.damageDie ?? "d6").slice(1)) || 6,
      choices: { ...(this.system.selections ?? {}) }
    };
  }
}

export { SYSTEM_ID };
