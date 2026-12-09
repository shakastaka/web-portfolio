"use strict";

(() => {
  const $ = (selector) => document.querySelector(selector);
  const {services,rooms,frequencies,extras,areaRange,validArea,estimate} = CistoPricing;
  const form = $("#booking-form");
  const layout = $("#booking-layout");
  const confirmation = $("#confirmation");
  const error = $("#order-error");
  const dates = $("#calendar-dates");
  const times = $("#calendar-times");
  const fields = form.elements;
  const storageKey = "cisto-narocilo-v1";
  const weeks = 4;
  const timesOfDay = ["08:00","10:30","13:00","15:30"];
  const currency = new Intl.NumberFormat("sl-SI",{style:"currency",currency:"EUR"});
  const dayFormat = new Intl.DateTimeFormat("sl-SI",{dateStyle:"full"});
  const shortDate = new Intl.DateTimeFormat("sl-SI",{day:"numeric",month:"numeric"});
  const bookingDate = new Intl.DateTimeFormat("sl-SI",{dateStyle:"medium"});
  const dayName = new Intl.DateTimeFormat("sl-SI",{weekday:"short"});
  const baseDay = new Date();
  baseDay.setDate(baseDay.getDate()+1);
  baseDay.setHours(12,0,0,0);
  const money = (cents) => currency.format(cents / 100);
  const iso = (date) => [date.getFullYear(),date.getMonth()+1,date.getDate()].map(value => String(value).padStart(2,"0")).join("-");
  const dateAt = (offset) => {
    const date = new Date(baseDay);
    date.setDate(date.getDate()+offset);
    return date;
  };
  const availableDates = Array.from({length:weeks*7},(_,index) => dateAt(index));
  const dateIndex = (key) => availableDates.findIndex(date => iso(date) === key);
  const has = (table,key) => typeof key === "string" && Object.hasOwn(table,key);

  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  const serviceFromUrl = new URLSearchParams(location.search).get("storitev");
  const areaFromUrl = Number(new URLSearchParams(location.search).get("povrsina"));
  const state = {
    service: has(services,serviceFromUrl) ? serviceFromUrl : has(services,saved?.service) ? saved.service : "redno",
    room: has(rooms,saved?.room) ? saved.room : "stanovanje",
    area: validArea(areaFromUrl) ? areaFromUrl : validArea(saved?.area) ? saved.area : 60,
    frequency: has(frequencies,saved?.frequency) ? saved.frequency : "enkrat",
    extras: Array.isArray(saved?.extras) ? [...new Set(saved.extras.filter(key => has(extras,key)))] : [],
    date: dateIndex(saved?.date) >= 0 ? saved.date : iso(baseDay),
    time: timesOfDay.includes(saved?.time) ? saved.time : ""
  };
  let week = Math.floor(dateIndex(state.date) / 7);

  function selectOptions(control, values, showDiscount = false) {
    control.replaceChildren(...Object.entries(values).map(([key,item]) =>
      new Option(item.label + (showDiscount && item.discount ? " (" + item.discount + " % popusta)" : ""),key)));
  }

  selectOptions(fields.service,services);
  selectOptions(fields.room,rooms);
  selectOptions(fields.frequency,frequencies,true);
  fields.area.min = areaRange.min;
  fields.area.max = areaRange.max;
  fields.area.value = state.area;
  fields.service.value = state.service;
  fields.room.value = state.room;
  Object.entries(extras).forEach(([key,item]) => {
    const label = document.createElement("label");
    const box = document.createElement("input");
    const name = document.createElement("span");
    const price = document.createElement("span");
    label.className = "extra";
    box.type = "checkbox";
    box.name = "extras";
    box.value = key;
    box.checked = state.extras.includes(key);
    name.textContent = item.label;
    price.textContent = "+" + money(item.cents);
    label.append(box,name,price);
    $("#extras").append(label);
  });

  function persist() {
    if (!validArea(state.area)) return;
    try { localStorage.setItem(storageKey,JSON.stringify(state)); } catch {}
  }

  function statusFor(date,time,quote) {
    const index = timesOfDay.indexOf(time);
    const [hour,minute] = time.split(":").map(Number);
    const busy = (date.getDate()+index*3) % 5 === 0;
    if (busy) return "Zasedeno";
    if (quote && hour*60+minute+quote.minutes > 20*60) return "Prekratek termin";
    return "Prosto";
  }

  function duration(minutes) {
    const hours = Math.floor(minutes / 60);
    return (hours ? hours + " h" : "") + (minutes % 60 ? (hours ? " " : "") + minutes % 60 + " min" : "");
  }

  function slotButton(key, label, top, bottom, pressed) {
    const button = document.createElement("button");
    const primary = document.createElement("strong");
    const secondary = document.createElement("span");
    button.type = "button";
    button.dataset.key = key;
    button.setAttribute("aria-label",label);
    button.setAttribute("aria-pressed",String(pressed));
    primary.textContent = top;
    secondary.textContent = bottom;
    button.append(primary,secondary);
    return button;
  }

  function renderDates() {
    const first = week * 7;
    const days = availableDates.slice(first, first + 7);
    $("#calendar-range").textContent = shortDate.formatRange(days[0],days.at(-1));
    $("#week-back").disabled = week === 0;
    $("#week-next").disabled = week === weeks - 1;
    dates.replaceChildren(...days.map(date => slotButton(iso(date),dayFormat.format(date),date.getDate(),dayName.format(date),iso(date) === state.date)));
  }

  function currentDate() {
    return availableDates[dateIndex(state.date)];
  }

  function renderTimes(quote) {
    const date = currentDate();
    if (state.time && statusFor(date,state.time,quote)!=="Prosto") state.time = "";
    times.replaceChildren(...timesOfDay.map(time => {
      const stateLabel = statusFor(date,time,quote);
      const button = slotButton(time,time+", "+stateLabel,time,stateLabel,state.time===time);
      button.disabled = stateLabel !== "Prosto";
      return button;
    }));
    updateSchedule();
  }

  function updateSchedule() {
    const action = $("#mobile-action");
    action.href = state.time ? "#order-submit" : "#termin";
    action.textContent = state.time ? "Preglejte naročilo" : "Izberite termin";
    $("#schedule-status").textContent = state.time ? "Izbrano: " + shortDate.format(currentDate()) + " ob " + state.time + "." :
      times.querySelector("button:not(:disabled)") ? "Izberite prost termin za " + shortDate.format(currentDate()) :
      "Za ta obseg na izbrani dan ni prostega termina. Izberite drug dan.";
  }

  function orderRows(quote) {
    const selection = [
      ["Čiščenje",services[state.service].label],["Prostor",rooms[state.room].label],
      ["Površina",validArea(state.area) ? state.area+" m²" : "—"],
      ["Pogostost",frequencies[state.frequency].label],
      ["Dodatki",state.extras.map(key => extras[key].label).join(", ") || "Brez dodatkov"],
      ["Termin",state.time ? bookingDate.format(currentDate()) + " ob " + state.time : "Še ni izbran"]
    ];
    if (!quote) return selection;
    return [...selection,["Osnova",money(quote.base)],
      ...(quote.surcharge ? [["Doplačilo za prostor","+" + money(quote.surcharge)]] : []),
      ...(quote.additional ? [["Doplačilo za dodatke","+" + money(quote.additional)]] : []),
      ...(quote.discount ? [["Popust za pogostost","−" + money(quote.discount)]] : []),
      ...(quote.minimumAdjustment ? [["Do minimalnega naročila","+" + money(quote.minimumAdjustment)]] : [])];
  }

  function renderRows(element, specifications) {
    element.replaceChildren(...specifications.map(([name,value]) => {
      const row = document.createElement("div");
      const label = document.createElement("dt");
      const detail = document.createElement("dd");
      label.textContent = name;
      detail.textContent = value;
      row.append(label,detail);
      return row;
    }));
  }

  function update() {
    const recurring = services[state.service].recurring;
    if (!recurring) state.frequency = "enkrat";
    fields.frequency.value = state.frequency;
    fields.frequency.disabled = !recurring;
    $("#frequency-hint").textContent = recurring ? "Popust velja za ponavljajoče obiske." : "Ta storitev je na voljo enkratno.";
    const quote = estimate(state);
    renderTimes(quote);
    $("#summary-price").textContent = quote ? money(quote.total) : "—";
    $("#mobile-price").textContent = $("#summary-price").textContent;
    $("#summary-time").textContent = quote ? "Okvirno trajanje · " + duration(quote.minutes) : "Vnesite veljavno površino.";
    renderRows($("#summary-rows"),orderRows(quote));
    persist();
  }

  form.addEventListener("input",(event) => {
    const field = event.target;
    if (field.name === "service") {
      state.service = field.value;
      try {
        const url = new URL(location.href);
        url.searchParams.set("storitev",state.service);
        history.replaceState(null,"",url);
      } catch {}
    } else if (field.name === "extras") {
      state.extras = Array.from(form.querySelectorAll('[name="extras"]:checked'),box => box.value);
    } else if (field.name === "area") {
      state.area = field.valueAsNumber;
    } else if (field.name === "room" || field.name === "frequency") {
      state[field.name] = field.value;
    } else {
      return;
    }
    fields.area.removeAttribute("aria-invalid");
    fields.area.setAttribute("aria-describedby","area-hint");
    error.textContent = "";
    update();
  });

  function changeWeek(direction) {
    week += direction;
    renderDates();
    const currentControl = direction < 0 ? $("#week-back") : $("#week-next");
    if (currentControl.disabled) dates.querySelector("button").focus();
  }
  $("#week-back").addEventListener("click",() => changeWeek(-1));
  $("#week-next").addEventListener("click",() => changeWeek(1));
  dates.addEventListener("click",(event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (state.date !== button.dataset.key) state.time = "";
    state.date = button.dataset.key;
    dates.querySelectorAll("button").forEach(option => option.setAttribute("aria-pressed",String(option===button)));
    error.textContent = "";
    update();
  });
  times.addEventListener("click",(event) => {
    const button = event.target.closest("button:not(:disabled)");
    if (!button) return;
    state.time = button.dataset.key;
    times.querySelectorAll("button").forEach(option => option.setAttribute("aria-pressed",String(option===button)));
    error.textContent = "";
    updateSchedule();
    renderRows($("#summary-rows"),orderRows(estimate(state)));
    persist();
  });

  let textToCopy;
  form.addEventListener("submit",(event) => {
    event.preventDefault();
    const quote = estimate(state);
    if (!quote) {
      error.textContent = "Vnesite površino od 15 do 250 m² v celih številih.";
      fields.area.setAttribute("aria-invalid","true");
      fields.area.setAttribute("aria-describedby","area-hint order-error");
      fields.area.focus();
      return;
    }
    if (!state.time || statusFor(currentDate(),state.time,quote) !== "Prosto") {
      error.textContent = "Izberite prost dan in uro.";
      (times.querySelector("button:not(:disabled)") || dates).focus();
      return;
    }
    const review = [...orderRows(quote),["Okvirno trajanje",duration(quote.minutes)],["Okvirna cena",money(quote.total)]];
    renderRows($("#confirmation-rows"),review);
    textToCopy = ["ČISTO · Povzetek naročila","Demonstracijski izračun. Termin ni rezerviran.","",
      ...review.map(([label,detail]) => label+": "+detail)].join("\n");
    $("#copy-fallback").hidden = true;
    $("#copy-status").textContent = "";
    layout.hidden = true;
    confirmation.hidden = false;
    $("#confirmation-title").focus();
  });
  $("#edit-order").addEventListener("click",() => {
    confirmation.hidden = true;
    layout.hidden = false;
    fields.service.focus();
  });
  $("#copy-order").addEventListener("click",async() => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      $("#copy-fallback").hidden = true;
      $("#copy-status").textContent = "Povzetek je kopiran.";
    } catch {
      const fallback = $("#copy-fallback");
      fallback.value = textToCopy;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      $("#copy-status").textContent = "Besedilo je označeno. Uporabite ukaz za kopiranje.";
    }
  });

  renderDates();
  update();
  if (validArea(areaFromUrl)) {
    try {
      const url = new URL(location.href);
      url.searchParams.delete("povrsina");
      history.replaceState(null, "", url);
    } catch {}
  }
  layout.hidden = false;
})();
