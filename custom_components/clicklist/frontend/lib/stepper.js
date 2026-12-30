/* Mengen-Stepper: [ − | 3 Stk. | + ]. Reine Hilfsfunktionen sind testbar; createStepper baut das DOM. */

const DEFAULT_QTY = { pcs: 1, pack: 1, g: 500, kg: 1, ml: 500, l: 1 };

export const defaultQty = (unit) => DEFAULT_QTY[unit] ?? 1;
export const roundQty = (q) => Math.round(q * 1000) / 1000;

/** Eine Stufe rauf/runter; die Menge bleibt immer größer 0. */
export function stepQty(qty, dir, step) {
  const s = step > 0 ? step : 1;
  const next = roundQty(qty + dir * s);
  return dir < 0 && next <= 0 ? qty : next;
}

/** „1,5" / "1.5" → 1.5, sonst null (auch für 0 und negative Werte). */
export function parseQty(text) {
  const n = parseFloat(String(text).trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? roundQty(n) : null;
}

export const formatQty = (q) => String(roundQty(q)).replace(".", ",");

export const STEPPER_CSS = `
.stepper { display:flex; align-items:center; gap:2px; background:var(--secondary-background-color); border-radius:30px; padding:4px; flex:none; }
.s-btn { width:38px; height:38px; border-radius:50%; border:none; background:var(--card-background-color); color:var(--primary-text-color); font-size:22px; line-height:1; cursor:pointer; padding:0; }
.s-btn:active { filter:brightness(1.3); }
.s-mid { display:flex; flex-direction:column; align-items:center; min-width:58px; }
.s-val { width:58px; text-align:center; font-size:17px; font-weight:600; border:none; background:none; color:var(--primary-text-color); padding:0; outline:none; }
.s-unit { appearance:none; -webkit-appearance:none; border:none; background:none; color:var(--secondary-text-color); font-size:11px; text-align:center; text-align-last:center; cursor:pointer; padding:0; max-width:58px; }
`;

/**
 * Baut den Stepper. opts: { onSubmit?: () => void }
 * API: el, get() → {qty, unit, touched}, set(qty, unit, touched?), reset(), setUnits(units, labelFn)
 */
export function createStepper(doc, opts = {}) {
  const el = doc.createElement("div");
  el.className = "stepper";
  el.innerHTML = `<button type="button" class="s-btn" data-dir="-1" aria-label="−">−</button>
    <div class="s-mid"><input class="s-val" type="text" inputmode="decimal" value="1" aria-label="qty"><select class="s-unit" aria-label="unit"></select></div>
    <button type="button" class="s-btn" data-dir="1" aria-label="+">+</button>`;
  const val = el.querySelector(".s-val");
  const sel = el.querySelector(".s-unit");
  const state = { qty: 1, unit: "pcs", touched: false, units: [], label: (u) => u };

  const step = () => state.units.find((u) => u.id === state.unit)?.step ?? 1;
  const paint = () => { val.value = formatQty(state.qty); if (sel.value !== state.unit) sel.value = state.unit; };

  el.querySelectorAll(".s-btn").forEach((b) =>
    b.addEventListener("click", () => {
      state.qty = stepQty(state.qty, Number(b.dataset.dir), step());
      state.touched = true;
      paint();
    }));
  val.addEventListener("change", () => {
    const q = parseQty(val.value);
    if (q !== null) { state.qty = q; state.touched = true; }
    paint();
  });
  val.addEventListener("keydown", (e) => { if (e.key === "Enter") { val.dispatchEvent(new Event("change")); opts.onSubmit?.(); } });
  sel.addEventListener("change", () => {
    // Steht noch die Standardmenge der alten Einheit, gleich die der neuen vorschlagen (1 Stk. → 500 g)
    if (state.qty === defaultQty(state.unit)) state.qty = defaultQty(sel.value);
    state.unit = sel.value;
    state.touched = true;
    paint();
  });

  return {
    el,
    get: () => ({ qty: state.qty, unit: state.unit, touched: state.touched }),
    set(qty, unit, touched = false) {
      state.qty = qty > 0 ? qty : 1;
      state.unit = unit || "pcs";
      state.touched = touched;
      paint();
    },
    reset() { this.set(1, "pcs", false); },
    setUnits(units, label) {
      state.units = units;
      state.label = label || state.label;
      sel.innerHTML = units.map((u) => `<option value="${u.id}">${state.label(u.id)}</option>`).join("");
      paint();
    },
  };
}
