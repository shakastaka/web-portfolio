"use strict";

(() => {
  const form = document.querySelector("[data-quick-quote]");
  const { services, areaRange, estimate } = CistoPricing;
  const service = form.elements.storitev;
  const area = form.elements.povrsina;
  const output = form.querySelector("output");
  const money = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "EUR" });
  service.replaceChildren(...Object.entries(services).map(([key, item]) => new Option(item.label, key)));
  area.min = areaRange.min;
  area.max = areaRange.max;

  function update() {
    const quote = estimate({ service: service.value, room: "stanovanje", area: area.valueAsNumber, frequency: "enkrat", extras: [] });
    output.textContent = quote ? money.format(quote.total / 100) : "—";
    form.querySelector("button").disabled = !quote;
  }

  form.addEventListener("input", update);
  update();
  form.hidden = false;
})();
