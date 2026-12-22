"use strict";
const endpoint = document.querySelector("#endpoint");
const getButton = document.querySelector("#send-get");
const postButton = document.querySelector("#send-post");
const itemName = document.querySelector("#item-name");
const badge = document.querySelector("#badge");
const statusText = document.querySelector("#status-text");
const responseBody = document.querySelector("#response-body");
const requestInfo = document.querySelector("#request-info");

function showResult(status, payload, ok, extra = "") {
  badge.textContent = String(status);
  badge.className = "badge " + (ok ? "ok" : "error");
  statusText.textContent = ok ? "Запрос выполнен" : "Ошибка HTTP или сети";
  responseBody.textContent =
    typeof payload === "string" ? payload : JSON.stringify(payload, null, 2);
  requestInfo.textContent = extra;
}

getButton.addEventListener("click", async () => {
  // TODO 1: выполните fetch(endpoint.value) и получите объект Response.
  // TODO 2: проверьте response.ok, status и redirected.
  // TODO 3: для 204 не вызывайте response.json(); для остальных прочитайте JSON.
  // TODO 4: покажите результат через showResult, обработайте исключение try/catch.
  getButton.disabled = true;
  statusText.textContent = "Загрузка...";
  try {
    const response = await fetch(endpoint.value);
    const payload = response.status === 204 ? "Тело ответа отсутствует" : await response.json();
    showResult(response.status, payload, response.ok, response.redirected ? "Перенаправление: " + response.url : "");
  } catch (error) {
    showResult("Сеть", error.message, false, "Сетевая ошибка: ответ не получен");
  } finally { getButton.disabled = false; }
});

postButton.addEventListener("click", async () => {
  // TODO 5: выполните POST /api/items с JSON {name: itemName.value}.
  // Используйте method, headers и body: JSON.stringify(...).
  // TODO 6: покажите 201 при успехе и 400 при ошибке.
  postButton.disabled = true;
  statusText.textContent = "Загрузка...";
  try {
    const response = await fetch("/api/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: itemName.value }) });
    const payload = await response.json();
    showResult(response.status, payload, response.ok);
  } catch (error) {
    showResult("Сеть", error.message, false, "Сетевая ошибка: ответ не получен");
  } finally { postButton.disabled = false; }
  
});
