const menu = document.querySelector('.menu');
const nav = document.querySelector('#primary');
document.documentElement.classList.add('js');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  if (getComputedStyle(menu).display !== 'none') {
    const section = document.getElementById(link.hash.slice(1));
    if (section) {
      section.tabIndex = -1;
      section.focus({preventScroll:true});
    }
  }
  setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
const mobile = matchMedia('(max-width: 660px)');
const resetMenu = () => setMenu(false);
if (mobile.addEventListener) mobile.addEventListener('change', resetMenu);
else mobile.addListener(resetMenu);

const preview = document.querySelector('#showcase-image');
const previewLink = document.querySelector('#showcase-link');
const caption = document.querySelector('#showcase-label');
const choices = [...document.querySelectorAll('[data-preview]')];
const originalClick = (event) => event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
let requestedPreview;
for (const choice of choices) {
  choice.addEventListener('click', (event) => {
    if (originalClick(event)) return;
    if (choice.hasAttribute('aria-current') && (!requestedPreview || requestedPreview === choice)) return;
    event.preventDefault();
    requestedPreview = choice;
    const project = document.getElementById(choice.dataset.preview);
    const thumbnail = project.querySelector('.overview img');
    const next = new Image();
    next.addEventListener('load', () => {
      if (requestedPreview !== choice) return;
      preview.src = next.src;
      preview.alt = thumbnail.alt;
      previewLink.href = choice.hash;
      caption.textContent = choice.dataset.caption;
      for (const link of choices) link.removeAttribute('aria-current');
      choice.setAttribute('aria-current', 'true');
    }, {once:true});
    next.addEventListener('error', () => {
      if (requestedPreview === choice) location.hash = choice.hash;
    }, {once:true});
    next.src = thumbnail.src;
  });
}

const viewer = document.querySelector('#viewer');
const picture = document.querySelector('#viewer-image');
const title = document.querySelector('#viewer-title');
let viewerTrigger;
for (const link of document.querySelectorAll('[data-zoom]')) {
  link.addEventListener('click', (event) => {
    if (originalClick(event) || typeof viewer.showModal !== 'function') return;
    event.preventDefault();
    viewerTrigger = link;
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    title.textContent = link.closest('figure').querySelector('figcaption').textContent;
    viewer.showModal();
  });
}
viewer.addEventListener('click', (event) => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});
viewer.addEventListener('close', () => {
  picture.removeAttribute('src');
  viewerTrigger?.focus({preventScroll:true});
});
