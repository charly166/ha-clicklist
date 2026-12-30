/* Fälligkeits-Marke für To-dos (Panel und Card). */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** → { cls: "" | "soon" | "over", label } ; `t` braucht today/tomorrow/overdue. */
export function dueInfo(due, checked, t, lang, now = new Date()) {
  const day = due.slice(0, 10), today = iso(now);
  const tm = new Date(now); tm.setDate(tm.getDate() + 1);
  const time = due.length > 10 ? ` ${new Date(due).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "";
  let cls = "", label;
  if (day === today) { cls = checked ? "" : "soon"; label = t.today; }
  else if (day === iso(tm)) label = t.tomorrow;
  else {
    label = new Date(day + "T00:00").toLocaleDateString(lang || undefined, { day: "numeric", month: "short" });
    if (day < today && !checked) { cls = "over"; label = `${t.overdue} · ${label}`; }
  }
  return { cls, label: label + time };
}
