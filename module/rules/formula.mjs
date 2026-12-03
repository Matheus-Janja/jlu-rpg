/**
 * Fórmulas dos dados: @g (Grau), @t (Tier 1–5), @attr.<atributo>, @dd (faces do Dado de Dano), @<escolha>.
 * Sem dependência do Foundry.
 */
export function substitute(expr, ctx = {}) {
  if (expr === null || expr === undefined) return "";
  return String(expr)
    .replace(/@attr\.([a-z]+)/g, (_, k) => num(ctx.attr?.[k]))
    .replace(/@g\b/g, () => num(ctx.g))
    .replace(/@t\b/g, () => num(ctx.t))
    .replace(/@dd\b/g, () => String(ctx.dd ?? 6))
    .replace(/@([a-zA-Z][\w-]*)/g, (m, k) => (ctx.choices && k in ctx.choices ? String(ctx.choices[k]) : m));
}
const num = v => String(Number(v) || 0);

const SAFE = /^[\d\s+\-*/().,a-z]*$/;
/** Avalia uma expressão numérica (sem dados). Aceita min, max, floor, ceil, round, abs. */
export function evaluate(expr, ctx = {}) {
  if (typeof expr === "number") return expr;
  const s = substitute(expr, ctx).trim();
  if (!s) return 0;
  if (!SAFE.test(s) || /d\d/.test(s)) return 0;
  const body = s.replace(/\b(min|max|floor|ceil|round|abs)\b/g, "Math.$1");
  if (/[a-z]/i.test(body.replace(/Math\.(min|max|floor|ceil|round|abs)/g, ""))) return 0;
  try {
    const v = Function(`"use strict";return (${body});`)();
    return Number.isFinite(v) ? v : 0;
  } catch { return 0; }
}

/** Resolve uma referência de atributo (ex.: "@dmgAttr" → "espirito"). */
export function resolveAttr(ref, ctx = {}) {
  if (!ref) return null;
  const s = substitute(ref, ctx);
  return s.startsWith("@") ? null : s;
}
