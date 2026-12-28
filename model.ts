export const steps = [
  "Корпус без повреждений",
  "Экран и сенсор",
  "Питание и зарядка",
  "Камера и звук",
  "Комплект кабелей",
];
export type Row = { value: "ok" | "issue" | "pending"; note: string };
export const empty = (): Row[] =>
  steps.map(() => ({ value: "pending", note: "" }));
export function parse(s: string): Row[] {
  const a = JSON.parse(s);
  if (
    !Array.isArray(a) ||
    a.length !== steps.length ||
    a.some(
      (r) =>
        !r ||
        !["ok", "issue", "pending"].includes(r.value) ||
        typeof r.note !== "string" ||
        r.note.length > 2000,
    )
  )
    throw Error("Некорректный черновик");
  return a;
}
export function summary(rows: Row[]) {
  const issues = rows.filter((r) => r.value === "issue");
  const done = rows.filter((r) => r.value !== "pending").length;
  return {
    done,
    issues: issues.length,
    ready:
      rows.length === steps.length &&
      done === steps.length &&
      issues.every((r) => r.note.trim()),
  };
}
export function report(rows: Row[]) {
  if (!summary(rows).ready) throw Error("Заполните чек-лист");
  return [
    "Приёмка планшета",
    ...rows.map(
      (r, i) => steps[i] + " — " + (r.value === "ok" ? "OK" : r.note.trim()),
    ),
  ].join("\n");
}
