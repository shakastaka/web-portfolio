const menu = document.querySelector('.menu');
const nav = document.querySelector('#primary');
document.documentElement.classList.add('js');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    if (getComputedStyle(menu).display !== 'none') {
      const section = document.getElementById(event.target.closest('a').hash.slice(1));
      if (section) {
        section.tabIndex = -1;
        section.focus({preventScroll: true});
      }
    }
    toggleMenu(false);
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 660px)').addEventListener('change', () => toggleMenu(false));

const viewer = document.querySelector('#viewer');
const picture = document.querySelector('#viewer-image');
const title = document.querySelector('#viewer-title');
for (const link of document.querySelectorAll('[data-zoom]')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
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
viewer.addEventListener('close', () => picture.removeAttribute('src'));
