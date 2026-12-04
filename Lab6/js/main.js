const form = document.querySelector("#candidate");
const status = document.querySelector("#status");
const result = document.querySelector("#result");
const fields = Array.from(form.querySelectorAll("input, select, textarea"));

const personName = /^\p{L}[\p{L}\p{M}]*(?:[ '’-]\p{L}[\p{L}\p{M}]*)*$/u;
const phone = /^(?:(?:\+7|8)[ -]?(?:\(\d{3}\)|\d{3})[ -]?\d{3}[ -]?\d{2}[ -]?\d{2}|\+[1-69]\d{7,14})$/;
const email = /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/i;

const errors = new Map();
for (const field of fields) {
  const hint = document.createElement("span");
  hint.className = "field-error";
  hint.id = field.id + "-error";
  hint.hidden = true;
  const container = field.closest(".field") || field.closest("label");
  container.append(hint);
  field.setAttribute("aria-describedby", hint.id);
  errors.set(field, hint);
}

function validationMessage(field) {
  const value = field.value.trim();
  if (field.type === "checkbox") return field.checked ? "" : "Подтвердите согласие на обработку анкеты.";
  if (field.id === "experience" && field.validity.badInput) return "Введите стаж целым числом от 0 до 60.";
  if (!value) return field.tagName === "SELECT" ? "Выберите уровень." : "Заполните это поле.";
  if (field.maxLength >= 0 && value.length > field.maxLength) return "Сократите введённый текст.";
  switch (field.id) {
    case "name":
    case "surname":
      return personName.test(value) ? "" : "Используйте буквы. Между частями допустимы пробел, дефис или апостроф.";
    case "email":
      return email.test(value) ? "" : "Введите адрес электронной почты, например name@example.org.";
    case "phone":
      return phone.test(value) ? "" : "Введите номер, например +7 (913) 123-45-67 или +31612345678.";
    case "experience":
      return /^\d+$/.test(value) && Number(value) <= 60 ? "" : "Введите стаж целым числом от 0 до 60.";
    case "level":
      return ["Junior", "Middle", "Senior"].includes(value) ? "" : "Выберите уровень из списка.";
    default:
      return "";
  }
}

function showError(field, message) {
  const hint = errors.get(field);
  hint.textContent = message;
  hint.hidden = !message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  result.hidden = true;
  result.replaceChildren();

  let firstInvalid;
  for (const field of fields) {
    const message = validationMessage(field);
    showError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  }
  if (firstInvalid) {
    status.textContent = "Проверьте выделенные поля.";
    firstInvalid.focus();
    return;
  }

  for (const field of fields) {
    const title = document.createElement("dt");
    const value = document.createElement("dd");
    title.textContent = field.type === "checkbox" ? "Согласие на обработку анкеты" : field.labels[0].textContent;
    value.textContent = field.type === "checkbox" ? "Подтверждено" : field.value.trim();
    result.append(title, value);
  }
  form.reset();
  status.textContent = "Анкета принята.";
  result.hidden = false;
});

form.addEventListener("input", event => {
  const field = event.target;
  if (field.getAttribute("aria-invalid") === "true") showError(field, validationMessage(field));
  if (result.hidden && !form.querySelector('[aria-invalid="true"]')) status.textContent = "";
});
form.noValidate = true;
