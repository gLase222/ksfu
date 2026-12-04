function decimal(value) {
  const clean = value.trim().replace(",", ".");
  if (!/^[+-]?\d{1,12}(?:\.\d{1,6})?$/.test(clean)) throw Error("Введите число: до 12 цифр до точки и до 6 после.");
  return clean;
}
function millionths(value) {
  const [whole, fraction = ""] = decimal(value).split(".");
  const magnitude = BigInt(whole.replace(/^[+-]/, "")) * 1000000n + BigInt(fraction.padEnd(6, "0"));
  return whole.startsWith("-") ? -magnitude : magnitude;
}
function loan(data) {
  let debt = millionths(data.get("principal"));
  let threshold = millionths(data.get("limit"));
  if (debt < 0n || threshold < 0n) throw Error("Суммы должны быть положительными.");
  if (!debt || !threshold) throw Error("Обе суммы должны быть больше нуля.");
  let years = 0;
  while (debt <= threshold) {
    debt *= 6n;
    threshold *= 5n;
    years++;
  }
  return "Полных лет: " + years;
}
function processArray(data) {
  const tokens = data.get("values").trim().split(/\s+/);
  const values = [];
  let precision = 0;
  for (const token of tokens) {
    const value = token.replace(",", ".");
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || !Number.isFinite(Number(value))) {
      throw Error("Введите действительные числа через пробел.");
    }
    const [whole, fraction = ""] = value.replace(/^[+-]/, "").split(".");
    values[values.length] = {value, whole: BigInt(whole || "0"), fraction};
    precision = Math.max(precision, fraction.length);
  }
  let start = values.length - 1;
  while (start >= 0 && Math.sin(Number(values[start].value)) >= 0) start--;
  let sum = 0n;
  const scale = 10n ** BigInt(precision);
  if (start >= 0) {
    for (let i = start; i < values.length; i++) {
      const item = values[i];
      const units = item.whole * scale + BigInt(item.fraction.padEnd(precision, "0") || "0");
      sum += item.value.startsWith("-") ? -units : units;
    }
  }
  const remaining = tokens.filter((_, i) => !/^[2357]+$/.test(String(values[i].whole)));
  const magnitude = sum < 0n ? -sum : sum;
  const fraction = String(magnitude % scale).padStart(precision, "0").replace(/0+$/, "");
  const total = (sum < 0n ? "-" : "") + String(magnitude / scale) + (fraction ? "." + fraction : "");
  return "А. " + (start < 0 ? "Элемент с отрицательным синусом отсутствует" : "Сумма: " + total) +
    "\nБ. " + (remaining.length ? remaining.join(" ") : "Массив пуст");
}
function folders(data) {
  const path = data.get("path").trim().replace(/\\/g,"/");
  const root = path.match(/^(?:[A-Za-z]:\/|\/\/[^/]+\/[^/]+\/|\/)/);
  if (!root || path.endsWith("/")) throw Error("Введите полный путь с именем файла.");
  if (/^(?:[A-Za-z]:|\/\/)/.test(path)) {
    const components = path.replace(/^[A-Za-z]:\/|^\/\//, "").split("/");
    if (components.some(part => /[<>:"|?*\x00-\x1f]|[. ]$/.test(part) || /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(part))) {
      throw Error("Недопустимое имя файла или папки Windows.");
    }
  }
  const parts = path.slice(root[0].length).split("/");
  if (parts.some(part => !part.trim() || part === "." || part === ".." || /[\u0000-\u001f]/.test(part))) throw Error("Проверьте названия папок и файла.");
  parts.pop();
  return parts.length ? parts.join("\n") : "Файл лежит в корне.";
}
const actions = {loan, array: processArray, path: folders};
for (const form of document.forms) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    const out = form.querySelector("output");
    try { out.value = actions[form.id](new FormData(form)); }
    catch (error) { out.value = error.message; }
  });
}
