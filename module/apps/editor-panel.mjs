import { JLU, SYSTEM_ID } from "../config.mjs";
import { INTEGRITY } from "../rules/tiers.mjs";
import { editorState, setEditorState, endScene, newEdition, rollCrisis, registerPlotSpent } from "../rolls/actions.mjs";

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;

/** Painel do Editor: Edição, tipo de Cena, Tensão, Pontos de Edição, Dado de Crise, Relógios do Juízo Final e Integridade. */
export class EditorPanel extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "jlu-editor-panel",
    classes: ["jlu", "editor-panel"],
    window: { title: "Painel do Editor", icon: "fa-solid fa-newspaper", resizable: true },
    position: { width: 440, height: "auto" },
    actions: {
      endScene: EditorPanel.#endScene,
      newEdition: EditorPanel.#newEdition,
      crisis: EditorPanel.#crisis,
      crisisCheck: EditorPanel.#crisisCheck,
      pe: EditorPanel.#pe,
      plot: EditorPanel.#plot,
      addClock: EditorPanel.#addClock,
      clock: EditorPanel.#clock,
      delClock: EditorPanel.#delClock,
      integrity: EditorPanel.#integrity,
      unlock: EditorPanel.#unlock
    }
  };

  static PARTS = { main: { template: `systems/${SYSTEM_ID}/templates/apps/editor-panel.hbs` } };

  async _prepareContext() {
    const st = editorState();
    return {
      st, isGM: game.user.isGM,
      sceneTypes: JLU.sceneTypes,
      tensionLevels: Object.fromEntries(Object.entries(JLU.tensionLevels).map(([k, v]) => [k, game.i18n.localize(v)])),
      players: game.users.filter(u => !u.isGM).length,
      integrityLabel: INTEGRITY[st.integrity.value] ?? "",
      integrityPct: st.integrity.value * 10,
      clocks: st.clocks.map((c, i) => ({ ...c, i, segments: Array.from({ length: c.max }, (_, k) => ({ filled: k < c.value })) }))
    };
  }

  _onRender(ctx, opts) {
    super._onRender?.(ctx, opts);
    this.element.querySelectorAll("[data-field]").forEach(el => el.addEventListener("change", async ev => {
      const f = ev.currentTarget.dataset.field;
      const v = ev.currentTarget.type === "number" ? Number(ev.currentTarget.value) : ev.currentTarget.value;
      await setEditorState(foundry.utils.expandObject({ [f]: v }));
    }));
  }

  static async #endScene() { await endScene(); }
  static async #newEdition() {
    const ok = await DialogV2.confirm({ window: { title: "Nova Edição" }, content: "<p>Iniciar uma nova Edição? Zera Pontos de Roteiro, Dado de Crise e recarrega Apetrechos.</p>" });
    if (ok) await newEdition();
  }
  static async #crisis() { await rollCrisis({ check: false }); }
  static async #crisisCheck() { await rollCrisis({ check: true }); }
  static async #unlock() { await setEditorState({ crisisLocked: false }); }
  static async #pe(ev, el) {
    const st = editorState();
    const d = Number(el.dataset.d);
    if (d < 0 && st.editionPoints <= 0) return;
    await setEditorState({ editionPoints: st.editionPoints + d });
    if (d < 0) ChatMessage.create({ content: `<div class="jlu-card"><header><h3>Ponto de Edição</h3></header><p>O Editor gasta um Ponto de Edição${el.dataset.label ? `: <b>${el.dataset.label}</b>` : ""}.</p></div>` });
  }
  static async #plot(ev, el) {
    const d = Number(el.dataset.d);
    if (d > 0) return registerPlotSpent();
    const st = editorState();
    await setEditorState({ plotSpent: Math.max(0, st.plotSpent - 1) });
  }
  static async #addClock() {
    const res = await DialogV2.prompt({
      window: { title: "Relógio do Juízo Final" },
      content: `<div class="jlu-dialog"><div class="form-group"><label>Nome</label><input name="name" value="Relógio"></div>
        <div class="form-group"><label>Segmentos</label><select name="max"><option>2</option><option>4</option><option selected>6</option><option>8</option></select></div></div>`,
      rejectClose: false, ok: { callback: (e, b) => Object.fromEntries(new FormData(b.form)) }
    });
    if (!res) return;
    const st = editorState();
    await setEditorState({ clocks: [...st.clocks, { name: res.name, value: 0, max: Number(res.max) }] });
  }
  static async #clock(ev, el) {
    const st = editorState();
    const clocks = foundry.utils.deepClone(st.clocks);
    const c = clocks[Number(el.dataset.i)];
    c.value = Math.max(0, Math.min(c.max, c.value + Number(el.dataset.d)));
    await game.settings.set(SYSTEM_ID, "editorState", { ...st, clocks });
    if (c.value >= c.max) {
      const loss = c.max <= 4 ? 1 : c.max === 6 ? 2 : 3;
      ChatMessage.create({ content: `<div class="jlu-card crisis"><header><h3>${c.name}: o relógio se completou!</h3></header><p>A Integridade do Local cai ${loss} nível(is).</p></div>` });
      const ni = Math.max(1, st.integrity.value - loss);
      await game.settings.set(SYSTEM_ID, "editorState", { ...editorState(), integrity: { ...st.integrity, value: ni } });
    }
  }
  static async #delClock(ev, el) {
    const st = editorState();
    await game.settings.set(SYSTEM_ID, "editorState", { ...st, clocks: st.clocks.filter((_, i) => i !== Number(el.dataset.i)) });
  }
  static async #integrity(ev, el) {
    const st = editorState();
    const v = Math.max(1, Math.min(10, st.integrity.value + Number(el.dataset.d)));
    await game.settings.set(SYSTEM_ID, "editorState", { ...st, integrity: { ...st.integrity, value: v } });
    ChatMessage.create({ content: `<div class="jlu-card"><header><h3>Integridade: ${st.integrity.name}</h3></header><p>${v} — ${INTEGRITY[v]}</p></div>` });
  }
}
