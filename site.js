"use strict";

(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");
  const compact = matchMedia("(max-width: 42rem)");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }

  function syncMenu() {
    toggle.hidden = !compact.matches;
    setMenu(false);
  }

  toggle.closest("header").classList.add("menu-enhanced");
  syncMenu();
  compact.addEventListener("change", syncMenu);
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  toggle.closest("header").addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.querySelectorAll("[data-compare]").forEach((comparison) => {
    const slider = comparison.querySelector('input[type="range"]');
    const frame = comparison.querySelector(".compare-frame");
    const update = () => {
      frame.style.setProperty("--split", slider.value + "%");
      slider.setAttribute("aria-valuetext", slider.value + " odstotkov slike pred čiščenjem");
    };
    slider.disabled = false;
    slider.addEventListener("input", update);
    update();
  });
})();
