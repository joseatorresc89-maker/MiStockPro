export function formatInputNumber(value) {
  if (value === null || value === undefined) return "";
  let numeric = value.toString().replace(/\./g, "");
  if (numeric === "") return "";
  if (isNaN(numeric)) return "";
  return Number(numeric).toLocaleString("es-CL");
}

export function parseFormattedNumber(value) {
  if (!value) return 0;
  return Number(value.toString().replace(/\./g, ""));
}
