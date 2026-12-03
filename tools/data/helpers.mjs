/**
 * Auxiliares para escrever os dados dos compêndios de forma compacta.
 *
 * As descrições são resumos mecânicos escritos para este sistema (não reproduzem o texto do livro).
 *
 * Fórmulas (strings) aceitam: @g (Grau no poder), @t (número do Tier: D=1 … S=5),
 * @attr.<atributo>, @dd (faces do Dado de Dano) — avaliadas em module/rules/formula.mjs.
 *
 * Automação de uma habilidade (campo `auto`):
 *  mods:   { alvo: fórmula } — bônus passivos (Ativação Passiva) ou temporários (com dur)
 *          alvos: attr.<atributo>, defense, rd, determination, initiative, attack, attack.unarmed,
 *                 attack.melee, attack.ranged, damage, damage.unarmed, damage.melee, damage.ranged,
 *                 conditionBoxes, block, dodge
 *  dur:    "turn" | "round" | "scene" — com mods: cria um efeito temporário ao usar
 *  attack: { range, type, attr, melee, atk, dmg, dice, step, targets, half, ignoreRD, status, save, note }
 *  test:   { attr, vs, status, damage } — Teste Oposto: o alvo resiste com `vs` contra o seu `attr`
 *  heal:   fórmula — recupera Determinação
 *  grant:  { power: chave, grade } — concede um poder (ex.: Voo) enquanto ativo/passivo
 */

const ACT = { passiva: "passive", reacao: "reaction", livre: "free", variavel: "variable" };

/** Habilidade de um Poder. act: 1|2|3|"passiva"|"reacao"|"livre"|"variavel". cost: número de Determinação ou texto. */
export function A(name, act, cost, text, auto = null) {
  const activation = typeof act === "number" ? String(act) : (ACT[act] ?? act);
  const out = { name, activation, cost: typeof cost === "number" ? cost : null, costNote: typeof cost === "string" ? cost : "", text };
  if (auto) out.auto = auto;
  return out;
}

/** Técnica de Treinamento Marcial (o custo vem do Grau da técnica: 1/2/4/6/8). */
export function T(name, act, text, auto = null) {
  const a = A(name, act, null, text, auto);
  a.technique = true;
  return a;
}

export const TECHNIQUE_COST = { 1: 1, 2: 2, 3: 4, 4: 6, 5: 8 };

const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export { slug };

const html = t => (t ?? "").split(/\n\n+/).map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
export { html };

/**
 * Poder. category: "marcial" | "super" | "magia" | "tecnologia" | "artefato".
 * opts: { desc, sub, choices, grades: {1:[A…],…}, techniques: bool, notes, source }
 */
export function power(key, name, category, costPerGrade, opts = {}) {
  const abilities = [];
  for (const [g, list] of Object.entries(opts.grades ?? {})) {
    for (const a of list) {
      const ab = { id: slug(a.name), grade: Number(g), ...a };
      if (ab.technique && ab.cost === null) ab.cost = TECHNIQUE_COST[g];
      ab.description = html(a.text);
      delete ab.text;
      abilities.push(ab);
    }
  }
  const { desc, sub, choices, grades, techniques, notes, source, ...extra } = opts;
  return {
    name, type: "power",
    system: {
      ...extra,
      key, category, subcategory: opts.sub ?? "",
      costPerGrade, techniques: !!opts.techniques,
      description: html(opts.desc), choices: opts.choices ?? [],
      abilities, notes: opts.notes ?? "", source: opts.source ?? "Livro Básico"
    }
  };
}
