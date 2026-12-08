"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const mobileMenu = matchMedia("(max-width: 54rem)");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
}

menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.querySelector(".site-header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
mobileMenu.addEventListener("change", () => setMenu(false));

const serviceLayout = document.querySelector(".service-layout");
const servicePhoto = document.querySelector("#service-photo");
const serviceButtons = [...document.querySelectorAll("[data-service]")];
const serviceImages = [...servicePhoto.querySelectorAll("img")];
const inlineServicePhoto = matchMedia("(max-width: 42rem)");
let activeService = serviceButtons[0];

function placeServicePhoto() {
  if (inlineServicePhoto.matches) activeService.closest("article").after(servicePhoto);
  else serviceLayout.prepend(servicePhoto);
}

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button === activeService) return;
    activeService.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    activeService = button;
    serviceImages.forEach((image) => {
      const current = image.dataset.servicePhoto === button.dataset.service;
      image.classList.toggle("is-current", current);
      image.setAttribute("aria-hidden", String(!current));
    });
    if (inlineServicePhoto.matches) {
      placeServicePhoto();
      button.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  });
});
inlineServicePhoto.addEventListener("change", placeServicePhoto);
placeServicePhoto();

const filterButtons = [...document.querySelectorAll("[data-filter]")];
const projects = [...document.querySelectorAll(".project")];
const projectGrid = document.querySelector(".project-grid");
const filterStatus = document.querySelector("#filter-status");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxTitle = lightbox.querySelector("h3");
const lightboxCaption = lightbox.querySelector(".lightbox-caption p");
const lightboxControls = lightbox.querySelector(".lightbox-controls");
const imagePosition = document.querySelector("#image-position");
let galleryOpener;
let galleryIndex = 0;

function visibleProjects() {
  return projects.filter((project) => !project.hidden);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filterButtons.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
    projects.forEach((project) => {
      project.hidden = category !== "all" && project.dataset.category !== category;
    });
    projectGrid.classList.toggle("is-filtered", category !== "all");
    const count = visibleProjects().length;
    filterStatus.textContent = count === 1 ? "Prikazan je 1 primer." : "Prikazani so " + count + " primeri.";
  });
});

function showProject(index) {
  const active = visibleProjects();
  galleryIndex = (index + active.length) % active.length;
  const project = active[galleryIndex];
  lightboxImage.alt = project.querySelector("img").alt;
  lightboxImage.src = project.querySelector("a").href;
  lightboxTitle.textContent = project.querySelector("h3").textContent;
  lightboxCaption.textContent = project.querySelector("p").textContent + " · Vizualizacija";
  lightboxControls.hidden = active.length < 2;
  imagePosition.textContent = (galleryIndex + 1) + " / " + active.length;
}

projectGrid.addEventListener("click", (event) => {
  const link = event.target.closest(".project-image");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !lightbox.showModal) return;
  event.preventDefault();
  galleryOpener = link;
  showProject(visibleProjects().indexOf(link.closest(".project")));
  lightbox.showModal();
});
lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
  const control = event.target.closest("[data-slide]");
  if (control) showProject(galleryIndex + Number(control.dataset.slide));
});
lightbox.addEventListener("keydown", (event) => {
  if (visibleProjects().length < 2) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showProject(galleryIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
lightbox.addEventListener("close", () => {
  if (!lightbox.open && (document.activeElement === document.body || document.activeElement === lightbox)) {
    galleryOpener?.focus();
  }
});

const form = document.querySelector("#quote-form");
const fields = document.querySelector("#step-fields");
const title = document.querySelector("#step-title");
const progress = document.querySelector("#step-progress");
const meter = document.querySelector("#step-meter");
const back = document.querySelector("#step-back");
const next = document.querySelector("#step-next");
const summary = document.querySelector("#live-summary");
const downloadStatus = document.querySelector("#download-status");
const sitePhotos = new Map();
let step = 0;

const types = {
  Nadstrešek: "canopy",
  Ograja: "fence",
  Vrata: "gate",
  "Kovinska konstrukcija": "frame"
};
const serviceImageById = Object.fromEntries(serviceImages.map((image) => [image.dataset.servicePhoto, image]));
const materials = ["Jeklo", "Aluminij", "Nerjavno jeklo", "Po dogovoru"];
const powder = "Prašni premaz";
const duplex = "Vroče cinkanje in prašni premaz";
const coatings = {
  Jeklo: [powder, "Vroče cinkanje", duplex],
  Aluminij: [powder, "Eloksiranje"],
  "Nerjavno jeklo": ["Brušena površina", powder],
  "Po dogovoru": ["Po dogovoru"]
};
const colors = [
  ["Antracitno siva · RAL 7016", "#383e42"],
  ["Kremenovo siva · RAL 7039", "#6b665e"],
  ["Signalno črna · RAL 9004", "#262729"],
  ["Signalno bela · RAL 9003", "#eeeae3"],
  ["Brez izbire barve", ""]
];
const optionsByType = {
  Nadstrešek: ["Samostoječi nadstrešek", "Pritrditev na objekt"],
  Ograja: ["Navpične letve", "Vodoravne letve", "Mrežno polnilo", "Perforirana pločevina"],
  Vrata: ["Drsna vrata", "Krilna vrata", "Vrata za osebni prehod"],
  "Kovinska konstrukcija": ["Stopnišče", "Podest", "Nosilni okvir"]
};
const dimensionFields = {
  Nadstrešek: [["width", "Širina", .5, 24, "5,5"], ["depth", "Dolžina", .5, 24, "4,2"], ["height", "Višina", .5, 12, "2,6"]],
  Ograja: [["width", "Dolžina ograje", .5, 30, "6"], ["depth", "Globina prikaza", .1, 3, "0,6"], ["height", "Višina ograje", .3, 5, "1,4"]],
  Vrata: [["width", "Širina prehoda", .5, 12, "4"], ["depth", "Globina prikaza", .1, 3, "0,8"], ["height", "Višina vrat", .4, 5, "1,7"]],
  "Kovinska konstrukcija": [["width", "Širina", .5, 24, "3,2"], ["depth", "Dolžina", .5, 24, "2,5"], ["height", "Višina", .5, 12, "2,8"]]
};
const extraLabels = { Nadstrešek: "Odvodnjavanje", Vrata: "Priprava za pogon", "Kovinska konstrukcija": "Dodatna prečka" };
const installationOptions = ["Po dogovoru", "Z montažo", "Brez montaže"];
const storageKey = "kovina-konfiguracija-v2";
const state = { type: "Nadstrešek", material: "Jeklo", coating: powder, color: colors[0][0], installation: installationOptions[0], mode: "visual", extra: false };
const getDimensions = () => dimensionFields[state.type];
const isPainted = () => [powder, duplex].includes(state.coating);
const canAddExtra = () => Boolean(extraLabels[state.type]) && !(state.type === "Vrata" && state.variant === "Vrata za osebni prehod");
const supportOptions = () => {
  if (state.type === "Ograja") return ["2", "3"];
  if (state.type === "Vrata" || state.variant === "Pritrditev na objekt") return ["2"];
  return ["4", "6"];
};
const metres = (value) => Number(String(value ?? "").trim().replace(",", "."));
const dimensionValid = ([name, , min, max], value = state[name]) =>
  /^\d+(?:[,.]\d{1,2})?$/.test(String(value ?? "").trim()) && metres(value) >= min && metres(value) <= max;

function normalizeOptions() {
  if (!optionsByType[state.type].includes(state.variant)) state.variant = optionsByType[state.type][0];
  if (!coatings[state.material].includes(state.coating)) state.coating = coatings[state.material][0];
  if (!isPainted()) state.color = colors.at(-1)[0];
  else if (!colors.some(([label]) => label === state.color) || state.color === colors.at(-1)[0]) state.color = colors[0][0];
  const supports = supportOptions();
  if (!supports.includes(state.posts)) state.posts = supports[0];
  if (!canAddExtra()) state.extra = false;
}

function restoreConfiguration() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  if (saved && Object.hasOwn(types, saved.type)) state.type = saved.type;
  getDimensions().forEach((dimension) => {
    const [key, , , , initial] = dimension;
    state[key] = dimensionValid(dimension, saved?.[key]) ? String(saved[key]) : initial;
  });
  if (materials.includes(saved?.material)) state.material = saved.material;
  if (installationOptions.includes(saved?.installation)) state.installation = saved.installation;
  if (saved?.mode === "technical") state.mode = saved.mode;
  for (const key of ["coating", "color", "variant", "posts", "extra"]) {
    if (typeof saved?.[key] === (key === "extra" ? "boolean" : "string")) state[key] = saved[key];
  }
  normalizeOptions();
}

function persistConfiguration() {
  if (!getDimensions().every((dimension) => dimensionValid(dimension))) return;
  const keys = ["type", "width", "depth", "height", "material", "coating", "color", "variant", "posts", "extra", "mode", "installation"];
  try { localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(keys.map((key) => [key, state[key]])))); } catch {}
}

function setType(type) {
  if (!Object.hasOwn(types, type) || type === state.type) return;
  state.type = type;
  state.variant = optionsByType[type][0];
  state.extra = false;
  getDimensions().forEach(([name, , , , initial]) => { state[name] = initial; });
  normalizeOptions();
}

function choices(name, legend, options) {
  return '<fieldset class="choices"><legend class="sr-only">' + legend + '</legend>' +
    options.map((option) => {
      const [label, swatch] = Array.isArray(option) ? option : [option, ""];
      return '<label><input type="radio" name="' + name + '" value="' + label + '" required>' +
        (swatch ? '<span class="swatch" style="--swatch:' + swatch + '" aria-hidden="true"></span>' : "") +
        '<span>' + label + '</span></label>';
    }).join("") + '</fieldset>';
}

function input(name, label, attributes) {
  return '<label class="field">' + label + '<input name="' + name + '" ' + attributes + '></label>';
}

function typeCards() {
  const cards = Object.entries(types).map(([label, id]) => {
    const image = serviceImageById[id];
    return '<label class="type-card"><input type="radio" name="type" value="' + label +
      '" required><img src="' + image.getAttribute("src") + '" alt="" width="' + image.getAttribute("width") +
      '" height="' + image.getAttribute("height") + '" loading="lazy"><span>' + label + '</span></label>';
  });
  return '<fieldset class="type-cards"><legend class="sr-only">Vrsta konstrukcije</legend>' + cards.join("") + '</fieldset>';
}

const selectField = (name, label, options) => '<label class="field">' + label + '<select name="' + name + '">' +
  options.map((option) => '<option>' + option + '</option>').join("") + '</select></label>';

function renderSitePhotos() {
  const list = fields.querySelector("#site-photos");
  if (!list) return;
  list.replaceChildren(...Array.from(sitePhotos, ([url, name]) => {
    const item = document.createElement("li");
    const image = document.createElement("img");
    const remove = document.createElement("button");
    const filename = document.createElement("span");
    image.src = url;
    image.alt = "Predogled fotografije mesta montaže";
    image.loading = "lazy";
    filename.textContent = name;
    remove.type = "button";
    remove.className = "button button-outline";
    remove.textContent = "Odstrani";
    remove.setAttribute("aria-label", "Odstrani fotografijo " + name);
    remove.addEventListener("click", () => {
      const nextItem = item.nextElementSibling || item.previousElementSibling;
      sitePhotos.delete(url);
      item.remove();
      URL.revokeObjectURL(url);
      (nextItem?.querySelector("button") || fields.querySelector("#site-photo-input")).focus();
      fields.querySelector("#photo-status").textContent = "Fotografija je odstranjena.";
    });
    item.append(image, filename, remove);
    return item;
  }));
}

fields.addEventListener("change", async (event) => {
  if (event.target.id !== "site-photo-input") return;
  const files = Array.from(event.target.files);
  if (!files.length) return;
  event.target.value = "";
  const decoded = await Promise.all(files.map(async (file) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      return [url, file.name];
    } catch {
      URL.revokeObjectURL(url);
      return null;
    }
  }));
  decoded.filter(Boolean).forEach(([url, name]) => sitePhotos.set(url, name));
  renderSitePhotos();
  const status = fields.querySelector("#photo-status");
  if (status) {
    status.textContent = decoded.every(Boolean) ? "Fotografije so dodane za predogled." :
      "Predogled nekaterih datotek ni mogoč. Izberite fotografijo v obliki JPEG, PNG ali WebP.";
  }
});

const stages = [
  ["Vrsta konstrukcije", () => '<p class="hint">Kaj želite izdelati?</p>' + typeCards()],
  ["Okvirne mere", () => '<p class="hint" id="dimension-hint">Vnesite mere v metrih. Meje veljajo za prikaz v orodju.</p><div class="fields-grid">' +
    getDimensions().map(([name, label, min, max]) => '<label class="field">' + label + ' (m)<input name="' + name +
      '" inputmode="decimal" maxlength="7" aria-describedby="dimension-hint range-' + name + '" required><span class="range-text" id="range-' + name +
      '">' + diagramMetres.format(min) + '–' + max + ' m</span></label>').join("") + '</div>'],
  ["Material in površinska zaščita", () => '<p class="hint">Razpoložljive obdelave so odvisne od materiala.</p><div class="fields-grid">' +
    selectField("material", "Material", materials) + selectField("coating", "Površinska obdelava", coatings[state.material]) + '</div><p class="options-help" id="coating-help" role="status"></p>'],
  ["Barva RAL", () => isPainted() ?
    '<p class="hint">Prikaz barv RAL je informativen. Končni odtenek preverite na vzorcu.</p>' + choices("color", "Barva RAL", colors.slice(0, -1)) :
    '<p class="hint">Izbrana obdelava nima nastavitve RAL. Za barvo RAL izberite prašni premaz v prejšnjem koraku.</p>'],
  ["Izvedba in dodatki", () => '<div class="fields-grid">' +
    selectField("variant", "Izvedba", optionsByType[state.type]) +
    selectField("posts", "Število opor v shemi", supportOptions()) + '</div>' +
    '<p class="options-help" id="variant-help" role="status"></p>' +
    '<label class="feature-toggle" id="extra-choice"><input type="checkbox" name="extra">' + (extraLabels[state.type] || '') + '</label>' +
    selectField("installation", "Montaža", installationOptions) +
    '<label class="field">Opomba (neobvezno)<textarea name="note" rows="3" maxlength="800" placeholder="Na primer vrsta podlage, odvodnjavanje ali priprava za pogon"></textarea></label>' +
    '<div class="site-photo-picker"><h4>Fotografije mesta montaže (neobvezno)</h4>' +
    '<p class="hint" id="photo-hint">Fotografije so na voljo za predogled v tem brskalniku. Ne pošljejo se in niso del datoteke TXT.</p>' +
    '<label class="button button-outline photo-picker">Izberite fotografije<input id="site-photo-input" type="file" accept="image/*" multiple aria-describedby="photo-hint"></label>' +
    '<p id="photo-status" role="status"></p><ul id="site-photos" aria-label="Izbrane fotografije"></ul></div>'],
  ["Kontaktni podatki", () => '<p class="hint">Za preizkus lahko uporabite vzorčne podatke. Vnos bo vključen samo v preneseno datoteko.</p><div class="fields-grid">' +
    input("name", "Ime in priimek", 'type="text" maxlength="100" required') +
    input("email", "E-pošta", 'type="email" inputmode="email" maxlength="180" required') +
    '</div>' + input("phone", "Telefon (neobvezno)", 'type="tel" inputmode="tel" maxlength="32"')],
  ["Pregled povpraševanja", () => '<p class="hint">Preverite podatke in prenesite predstavitveno povpraševanje v obliki TXT.</p><dl id="review-summary" class="review"></dl>']
];

function summaryRows(includeContact = false) {
  const model = drawingModel();
  const sizes = getDimensions()
    .map(([name, label]) => label + " " + diagramMetres.format(model[name]) + " m")
    .join(" · ");
  const rows = [
    ["Konstrukcija", state.type], ["Mere", sizes], ["Material", state.material],
    ["Površinska obdelava", state.coating], ["Barva RAL", isPainted() ? state.color : "Ni predvidena"],
    ["Izvedba", state.variant], ["Opore v shemi", state.posts], ["Dodatek", state.extra ? extraLabels[state.type] : "Brez dodatka"],
    ["Montaža", state.installation], ["Opomba", state.note]
  ];
  if (includeContact) rows.push(["Ime in priimek", state.name], ["E-pošta", state.email], ["Telefon", state.phone]);
  return rows;
}

function printSummary(target, values) {
  const rows = values.map(([label, value]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    row.className = "summary-row";
    term.textContent = label;
    description.textContent = String(value ?? "").trim() || "—";
    row.append(term, description);
    return row;
  });
  target.replaceChildren(...rows);
}

function renderStep(moveFocus = false) {
  const [heading, content] = stages[step];
  progress.textContent = "Korak " + (step + 1) + " od " + stages.length;
  meter.value = step + 1;
  title.textContent = heading;
  fields.innerHTML = '<div class="step-motion">' + content() + '</div><p id="form-error" class="form-error" role="alert"></p>';
  fields.querySelectorAll("[name]").forEach((control) => {
    const value = state[control.name];
    if (control.type === "radio") control.checked = control.value === value;
    else if (control.type === "checkbox") control.checked = Boolean(value);
    else if (value !== undefined) control.value = value;
  });
  back.hidden = step === 0;
  next.textContent = step === stages.length - 1 ? "Prenesite TXT" : "Naprej";
  downloadStatus.textContent = "";
  syncOptions();
  updateViews();
  renderSitePhotos();
  const review = document.querySelector("#review-summary");
  if (review) printSummary(review, summaryRows(true));
  if (moveFocus) {
    title.focus({ preventScroll: true });
    const top = title.getBoundingClientRect().top;
    if (top < 24 || top > window.innerHeight * .45) title.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

function replaceOptions(control, options, value) {
  if ([...control.options].map((option) => option.value).join("|") !== options.join("|")) {
    control.replaceChildren(...options.map((option) => new Option(option, option)));
  }
  control.value = value;
}

function syncOptions() {
  const coating = form.elements.coating;
  if (coating) {
    replaceOptions(coating, coatings[state.material], state.coating);
    document.querySelector("#coating-help").textContent = isPainted() ?
      "S prašnim premazom lahko izberete odtenek RAL." : "Ta obdelava nima nastavitve RAL.";
  }
  const posts = form.elements.posts;
  if (posts) {
    const options = supportOptions();
    replaceOptions(posts, options, state.posts);
    posts.disabled = options.length === 1;
    document.querySelector("#variant-help").textContent = posts.disabled ?
      "Pri tej izvedbi shema uporablja dve opori." : "Število opor vpliva na prikaz, izbiro za izvedbo določa projektant.";
    const extra = form.elements.extra;
    extra.checked = state.extra;
    extra.disabled = !canAddExtra();
    document.querySelector("#extra-choice").hidden = extra.disabled;
  }
}

function drawingModel() {
  const dimensions = Object.fromEntries(getDimensions().map((dimension) => {
    const [key, , , , initial] = dimension;
    return [key, metres(dimensionValid(dimension) ? state[key] : initial)];
  }));
  const swatch = colors.find(([label]) => label === state.color)?.[1];
  const neutral = { Jeklo: "#a9aba3", Aluminij: "#babdb4", "Nerjavno jeklo": "#8f9690" };
  return {
    ...dimensions,
    type: state.type,
    kind: types[state.type],
    variant: state.variant,
    posts: Number(state.posts),
    extra: state.extra,
    color: isPainted() && swatch ? swatch : neutral[state.material] || "#85877e",
    surface: isPainted() ? "powder" : "neutral"
  };
}

const heroType = document.querySelector("#hero-type");
const modeButtons = [...document.querySelectorAll("[data-mode]")];
const workspace = document.querySelector("#config-workspace");
const specification = document.querySelector("#specification");
const specStatus = document.querySelector("#spec-status");
const copyFallback = document.querySelector("#copy-fallback");

function updateViews() {
  const model = drawingModel();
  heroType.value = state.type;
  document.querySelector("#hero-diagram").innerHTML = makeKovinaDrawing(model, "technical", "cover");
  document.querySelector("#live-diagram").innerHTML = makeKovinaDrawing(model, state.mode, "live");
  document.querySelector("#diagram-type").textContent = state.type;
  modeButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.mode === state.mode)));
  printSummary(summary, summaryRows());
}

function chooseType(type, startAtDimensions = false) {
  setType(type);
  workspace.hidden = false;
  specification.hidden = true;
  step = startAtDimensions ? 1 : 0;
  persistConfiguration();
  renderStep(startAtDimensions);
}

heroType.replaceChildren(...Object.keys(types).map((type) => new Option(type, type)));
heroType.addEventListener("change", () => chooseType(heroType.value));
document.querySelectorAll("[data-configure]").forEach((link) => {
  link.addEventListener("click", () => chooseType(Object.keys(types).find((type) => types[type] === link.dataset.configure), true));
});
modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;
    persistConfiguration();
    updateViews();
  });
});

function clearErrors() {
  fields.querySelector("#form-error").textContent = "";
  fields.querySelectorAll("[aria-invalid]").forEach((control) => {
    control.removeAttribute("aria-invalid");
    const description = control.dataset.originalDescription;
    if (description) control.setAttribute("aria-describedby", description);
    else control.removeAttribute("aria-describedby");
  });
}

form.addEventListener("input", (event) => {
  const control = event.target;
  if (!control.name) return;
  if (control.name === "type") setType(control.value);
  else state[control.name] = control.type === "checkbox" ? control.checked : control.value;
  clearErrors();
  normalizeOptions();
  syncOptions();
  if (!["name", "email", "phone", "note"].includes(control.name)) {
    persistConfiguration();
    updateViews();
  } else if (control.name === "note") printSummary(summary, summaryRows());
});

function validationError() {
  const controls = [...fields.querySelectorAll("[name]")];
  const missing = controls.find((control) => control.required &&
    (control.type === "radio" ? !state[control.name] : !control.value.trim()));
  if (missing) {
    if (missing.type === "radio") return [missing, "Izberite eno možnost za nadaljevanje."];
    if (step === 1) return [missing, "Vnesite vse zahtevane mere."];
    return [missing, missing.name === "name" ? "Vnesite ime in priimek." : "Vnesite e-poštni naslov."];
  }
  if (step === 1) {
    const invalid = getDimensions().find((dimension) => !dimensionValid(dimension));
    if (invalid) return [form.elements[invalid[0]], `Vnesite mero med ${diagramMetres.format(invalid[2])} in ${invalid[3]} m z največ dvema decimalkama.`];
  }
  if (step === 5 && form.elements.email.validity.typeMismatch) {
    return [form.elements.email, "Vnesite veljaven e-poštni naslov, na primer ime@example.com."];
  }
  const phone = form.elements.phone?.value.trim();
  if (phone && (!/^\+?[\d\s()./-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6)) {
    return [form.elements.phone, "Vnesite telefonsko številko z vsaj 6 števkami ali pustite polje prazno."];
  }
  return null;
}

function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function quoteText(includeContact, date = "") {
  const lines = summaryRows(includeContact).map(([label, value]) => label + ": " + (String(value ?? "").trim() || "—"));
  return [
    "KOVINA — Predstavitveno povpraševanje",
    ...(date ? ["Datum: " + date] : []),
    "Podatki niso bili poslani.",
    "", ...lines, "", "Predstavitvena shema brez statičnega izračuna ali preverjanja varnosti."
  ].join("\r\n");
}

function downloadQuote() {
  downloadFile(new Blob(["\ufeff", quoteText(true)], { type: "text/plain;charset=utf-8" }), "kovina-povprasevanje.txt");
  downloadStatus.textContent = "Prenos datoteke je bil sprožen.";
}

function showValidation([control, message]) {
  const originalDescription = control.getAttribute("aria-describedby") || "";
  control.dataset.originalDescription = originalDescription;
  control.setAttribute("aria-invalid", "true");
  control.setAttribute("aria-describedby", (originalDescription + " form-error").trim());
  fields.querySelector("#form-error").textContent = message;
  control.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();
  const error = validationError();
  if (error) {
    showValidation(error);
    return;
  }
  if (step === stages.length - 1) {
    downloadQuote();
    return;
  }
  step += 1;
  renderStep(true);
});

back.addEventListener("click", () => {
  step -= 1;
  renderStep(true);
});

let specDate;
let specSvg;
document.querySelector("#open-spec").addEventListener("click", () => {
  if (!getDimensions().every((dimension) => dimensionValid(dimension))) {
    step = 1;
    renderStep(true);
    const error = validationError();
    if (error) showValidation(error);
    return;
  }
  specDate = new Intl.DateTimeFormat("sl-SI", { dateStyle: "long" }).format(new Date());
  specSvg = makeKovinaDrawing(drawingModel(), state.mode, "spec");
  document.querySelector("#spec-date").textContent = "Datum · " + specDate;
  document.querySelector("#spec-diagram").innerHTML = specSvg;
  document.querySelector("#spec-mode").textContent = state.mode === "technical" ? "Tehnična shema z merami" : "Aksonometrični prikaz";
  printSummary(document.querySelector("#spec-rows"), summaryRows());
  specStatus.textContent = "";
  copyFallback.hidden = true;
  workspace.hidden = true;
  specification.hidden = false;
  document.querySelector("#spec-title").focus();
});
document.querySelector("#edit-spec").addEventListener("click", () => {
  specification.hidden = true;
  workspace.hidden = false;
  renderStep(true);
});
document.querySelector("#copy-spec").addEventListener("click", async () => {
  const value = quoteText(false, specDate);
  copyFallback.hidden = true;
  try {
    await navigator.clipboard.writeText(value);
    specStatus.textContent = "Povzetek je kopiran.";
  } catch {
    copyFallback.value = value;
    copyFallback.hidden = false;
    copyFallback.select();
    specStatus.textContent = "Besedilo je označeno. Uporabite ukaz za kopiranje.";
  }
});
document.querySelector("#download-svg").addEventListener("click", () => {
  downloadFile(new Blob([specSvg], { type: "image/svg+xml;charset=utf-8" }), "kovina-shema.svg");
  specStatus.textContent = "Prenos sheme SVG je bil sprožen.";
});
document.querySelector("#print-spec").addEventListener("click", () => window.print());

restoreConfiguration();
workspace.hidden = false;
document.querySelector("#hero-preview").hidden = false;
renderStep();
