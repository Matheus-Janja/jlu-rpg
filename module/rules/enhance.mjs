/**
 * Melhorias de habilidade: habilidades de Grau maior que aprimoram uma habilidade de Grau menor
 * do mesmo Poder (ex.: Disparo Brutamonte, Potente e Focado melhoram o Disparo Básico).
 *
 * Nos dados, a melhoria tem `auto.enhance: "<id da habilidade base>"`; o restante do `auto` é um
 * "patch" mesclado sobre o `auto` da base.
 *  - Melhoria passiva: aplicada sempre que o Grau do Poder permite.
 *  - Melhoria ativada (com custo): opção escolhida ao usar a base.
 *    `auto.replaceCost: true` — é uma versão da base: o custo dela substitui o custo da base
 *    (várias versões juntas somam seus custos). Sem isso, o custo é somado ao da base.
 */
import { abilityActive } from "./calc.mjs";

const isObj = v => v && typeof v === "object" && !Array.isArray(v);

/** Mescla profunda (sem alterar as entradas). */
export function deepMerge(base, patch) {
  const out = isObj(base) ? { ...base } : {};
  for (const [k, v] of Object.entries(patch ?? {})) out[k] = isObj(v) && isObj(out[k]) ? deepMerge(out[k], v) : structuredClone(v);
  return out;
}

const META_KEYS = ["enhance", "replaceCost"];
const patchOf = ab => Object.fromEntries(Object.entries(ab.auto ?? {}).filter(([k]) => !META_KEYS.includes(k)));
export const isPassive = ab => ab.activation === "passive";

/** Melhorias disponíveis (Grau atingido) para a habilidade base. */
export function enhancementsOf(power, base) {
  const id = base.id ?? base.key;
  return (power.system.abilities ?? []).filter(ab => ab.auto?.enhance && ab.auto.enhance === id && abilityActive(power, ab));
}

/** A habilidade base de uma melhoria (ou null). */
export function baseOf(power, ab) {
  const id = ab.auto?.enhance;
  return id ? (power.system.abilities ?? []).find(x => (x.id ?? x.key) === id) ?? null : null;
}

/**
 * Monta a versão melhorada da habilidade base.
 * chosen: melhorias ativadas escolhidas. Passivas disponíveis entram sempre.
 * Retorna { ability, applied: [melhorias aplicadas], cost: custo base ajustado, activation }.
 */
export function enhancedAbility(power, base, chosen = []) {
  const all = enhancementsOf(power, base);
  const passive = all.filter(isPassive);
  const picked = all.filter(ab => !isPassive(ab) && chosen.some(c => c === ab.id || c === ab.name));
  let auto = structuredClone(base.auto ?? {});
  for (const ab of [...passive, ...picked]) auto = deepMerge(auto, patchOf(ab));
  const versions = picked.filter(ab => ab.auto.replaceCost);
  const extras = picked.filter(ab => !ab.auto.replaceCost);
  const baseCost = versions.length ? versions.reduce((s, ab) => s + (Number(ab.cost) || 0), 0) : Number(base.cost) || 0;
  const cost = baseCost + extras.reduce((s, ab) => s + (Number(ab.cost) || 0), 0);
  // Ativação: a maior entre a base (ou versões escolhidas) e a soma das Ações extras
  const acts = (versions.length ? versions : [base]).map(ab => Number(ab.activation)).filter(n => n > 0);
  const extraActs = extras.map(ab => Number(ab.activation)).filter(n => n > 0).reduce((s, n) => s + n, 0);
  const mainAct = acts.length ? Math.max(...acts) : null;
  const activation = mainAct !== null ? String(mainAct + extraActs) : base.activation;
  const applied = [...passive, ...picked];
  const ability = {
    ...base, auto, cost, activation,
    name: picked.length ? `${base.name} (${picked.map(a => a.name).join(", ")})` : base.name,
    enhanced: applied.map(a => a.name)
  };
  return { ability, applied, cost, activation };
}
