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
const summaryImage = document.querySelector("#summary-image");
const downloadStatus = document.querySelector("#download-status");
const state = Object.create(null);
const sitePhotos = new Map();
let step = 0;

const types = {
  Nadstrešek: "canopy",
  Ograja: "fence",
  Vrata: "gate",
  "Kovinska konstrukcija": "frame"
};
const serviceImageById = Object.fromEntries(serviceImages.map((image) => [image.dataset.servicePhoto, image]));
const materials = ["Vroče cinkano jeklo", "Jeklo s prašnim premazom", "Aluminij", "Po dogovoru"];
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
  Nadstrešek: [["width", "Širina"], ["depth", "Globina"], ["height", "Višina"]],
  Ograja: [["width", "Dolžina ograje"], ["height", "Višina ograje"]],
  Vrata: [["width", "Širina prehoda"], ["height", "Višina vrat"]],
  "Kovinska konstrukcija": [["width", "Širina"], ["depth", "Globina"], ["height", "Višina"]]
};
const getDimensions = () => dimensionFields[state.type] || dimensionFields.Nadstrešek;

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

function updateSummaryImage() {
  const image = serviceImageById[types[state.type]];
  summaryImage.hidden = !image;
  if (!image || summaryImage.getAttribute("src") === image.getAttribute("src")) return;
  summaryImage.alt = image.alt;
  summaryImage.src = image.getAttribute("src");
}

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
  ["Okvirne mere", () => '<p class="hint" id="dimension-hint">Vnesite mere v metrih, na primer 3,5. Natančne mere se določijo ob izmeri.</p><div class="fields-grid">' +
    getDimensions().map(([name, label]) => input(name, label + ' (m)', 'inputmode="decimal" maxlength="8" aria-describedby="dimension-hint" required')).join("") + '</div>'],
  ["Material", () => '<p class="hint">Izberite želeni material ali odločitev pustite odprto.</p>' + choices("material", "Material", materials)],
  ["Barva", () => '<p class="hint">Vzorci RAL so informativni. Na videz vplivata tudi svetloba in vrsta premaza.</p>' + choices("color", "Barva", colors)],
  ["Dodatne želje", () => '<label class="field">Izvedba (neobvezno)<select name="variant"><option value="">Izberite izvedbo</option>' +
    optionsByType[state.type].map((option) => '<option>' + option + '</option>').join("") + '</select></label>' +
    '<label class="field">Montaža<select name="installation"><option>Po dogovoru</option><option>Z montažo</option><option>Brez montaže</option></select></label>' +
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
  const sizes = getDimensions()
    .filter(([name]) => state[name]?.trim())
    .map(([name, label]) => label + " " + state[name].trim().replace(".", ",") + " m")
    .join(" · ");
  const rows = [
    ["Konstrukcija", state.type], ["Mere", sizes], ["Material", state.material],
    ["Barva", state.color], ["Izvedba", state.variant], ["Montaža", state.installation],
    ["Opomba", state.note]
  ];
  if (includeContact) rows.push(["Ime in priimek", state.name], ["E-pošta", state.email], ["Telefon", state.phone]);
  return rows;
}

function printSummary(target, includeContact) {
  const rows = summaryRows(includeContact).map(([label, value]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    row.className = "summary-row";
    term.textContent = label;
    description.textContent = value?.trim() || "—";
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
    else if (value !== undefined) control.value = value;
  });
  back.hidden = step === 0;
  next.textContent = step === stages.length - 1 ? "Prenesite TXT" : "Naprej";
  downloadStatus.textContent = "";
  printSummary(summary, false);
  renderSitePhotos();
  const review = document.querySelector("#review-summary");
  if (review) printSummary(review, true);
  if (moveFocus) {
    title.focus({ preventScroll: true });
    const top = title.getBoundingClientRect().top;
    if (top < 24 || top > window.innerHeight * .45) title.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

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
  if (control.name === "type" && state.type && state.type !== control.value) {
    delete state.variant;
    dimensionFields[state.type].forEach(([name]) => delete state[name]);
  }
  state[control.name] = control.value;
  clearErrors();
  if (control.name === "type") updateSummaryImage();
  printSummary(summary, false);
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
    const invalid = controls.find((control) => {
      const value = control.value.trim().replace(",", ".");
      return !/^\d+(?:\.\d+)?$/.test(value) || Number(value) < .01 || Number(value) > 1000;
    });
    if (invalid) return [invalid, "Vnesite mero med 0,01 in 1000 m, na primer 3,5."];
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

function downloadQuote() {
  const lines = summaryRows(true).map(([label, value]) => label + ": " + (value?.trim() || "—"));
  const content = [
    "KOVINA — Predstavitveno povpraševanje",
    "Povzetek konfiguracije. Podatki niso bili poslani.",
    "", ...lines, ""
  ].join("\r\n");
  const blob = new Blob(["\ufeff", content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "kovina-povprasevanje.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  downloadStatus.textContent = "Prenos datoteke je bil sprožen.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();
  const error = validationError();
  if (error) {
    const [control, message] = error;
    const originalDescription = control.getAttribute("aria-describedby") || "";
    control.dataset.originalDescription = originalDescription;
    control.setAttribute("aria-invalid", "true");
    control.setAttribute("aria-describedby", (originalDescription + " form-error").trim());
    fields.querySelector("#form-error").textContent = message;
    control.focus();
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

state.installation = "Po dogovoru";
renderStep();
