import {byId, colors, money, stock, variant} from './catalog.js';
import {state, lineKey, cartQuantity, totals, FREE_SHIPPING, PROMO, addToCart} from './store.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const paths = {
  heart:'M20.8 8.6c0 3.8-8.8 9.1-8.8 9.1S3.2 12.4 3.2 8.6a4.5 4.5 0 0 1 8.8-1.3 4.5 4.5 0 0 1 8.8 1.3Z',
  bag:'M5 8h14l1.5 12h-17L5 8Zm4 1V6a3 3 0 0 1 6 0v3',
  menu:'M3 8h18M3 16h18', close:'m6 6 12 12M18 6 6 18'
};
export const icon = (name) => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
export const productUrl = (product, color) => 'izdelek.html?id=' + product.id + (color ? '&amp;barva=' + color : '');
export function announce(message) { $('#announce').textContent = message; }
const chip = (color) => '<i class="chip" aria-hidden="true" style="--swatch:' + colors[color][1] + '"></i>';
export function favoriteButton(product) {
  return `<button class="icon-button favorite" type="button" data-favorite="${product.id}" aria-pressed="${state.favorites.includes(product.id)}" aria-label="Priljubljeni: ${product.name}">${icon('heart')}</button>`;
}
export function card(product, preferredColor) {
  const view = variant(product,preferredColor) || product.variants[0];
  const href = productUrl(product, preferredColor);
  return `<article class="product-card"><div class="card-media"><a href="${href}"><img src="${view.images[0]}" alt="${product.name}, ${colors[view.color][0].toLowerCase()}" loading="lazy" width="520" height="520"></a>${favoriteButton(product)}</div>
  <div class="card-meta"><h3><a href="${href}">${product.name}</a></h3><p class="price">${money(product.price)}</p></div>
  <div class="card-foot"><span class="card-colors" aria-label="Barve: ${product.variants.map(({color}) => colors[color][0]).join(', ')}">${product.variants.map(({color}) => chip(color)).join('')}</span><button type="button" class="quick" data-quick="${product.id}" data-color="${view.color}">Hitri nakup <span aria-hidden="true">+</span></button></div></article>`;
}
export function empty(title, detail, action = '') {
  return `<div class="empty"><h2>${title}</h2><p>${detail}</p>${action}</div>`;
}
export const shopLink = '<a class="button ink" href="trgovina.html">V trgovino ↗</a>';
const mark = '<a class="wordmark" href="index.html" aria-label="RITEM. Domov">RITEM<b>.</b></a>';
const current = (page) => page === document.body.dataset.page ? ' aria-current="page"' : '';
export function setChrome() {
  $('#site-header').innerHTML = `<div class="store-note">Brezplačna dostava po Sloveniji od ${money(FREE_SHIPPING)}</div>
  <div class="site-nav wrap"><button type="button" class="icon-button nav-menu" aria-label="Meni" aria-controls="primary-nav" aria-expanded="false">${icon('menu')}</button>
  <nav class="nav-links" id="primary-nav" aria-label="Glavna navigacija"><a href="trgovina.html"${current('trgovina')}>Trgovina</a><a href="kolekcije.html"${current('kolekcije')}>Lookbook</a></nav>
  ${mark}<div class="nav-actions"><a href="priljubljeni.html" aria-label="Priljubljeni"${current('priljubljeni')}>${icon('heart')}<span class="label">Priljubljeni</span><span id="favorite-count" aria-hidden="true"></span></a>
  <a href="kosarica.html" data-open-cart aria-label="Košarica"${current('kosarica')}>${icon('bag')}<span class="label">Košarica</span><span id="cart-count" aria-hidden="true">0</span></a></div></div>`;
  $('#site-footer').innerHTML = `<div class="site-footer inverse"><div class="wrap"><div class="footer-row">${mark}<nav aria-label="Navigacija v nogi"><a href="trgovina.html">Trgovina</a><a href="kolekcije.html">Lookbook</a><a href="priljubljeni.html">Priljubljeni</a><a href="kosarica.html">Košarica</a></nav></div><p>Predstavitveni projekt spletnega oblikovanja.</p></div></div>`;
  $('#dialogs').innerHTML = `<dialog class="drawer" id="drawer" aria-labelledby="drawer-title"><div class="dialog-inner"><div class="dialog-heading"><h2 id="drawer-title">Košarica<span class="dot">.</span></h2><button class="icon-button" data-close aria-label="Zapri košarico">${icon('close')}</button></div><div class="drawer-cart"></div></div></dialog>
  <dialog class="quick-dialog" id="quick-dialog" aria-labelledby="quick-title"><div class="dialog-inner"><div class="dialog-heading"><h2 id="quick-title">Hitri nakup</h2><button class="icon-button" data-close aria-label="Zapri hitri nakup">${icon('close')}</button></div><div id="quick-content"></div></div></dialog>`;
  const menu = $('.nav-menu');
  const nav = $('#primary-nav');
  const toggleMenu = (on) => {
    menu.setAttribute('aria-expanded',on);
    nav.classList.toggle('is-open',on);
  };
  menu.addEventListener('click',() => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown',(event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) { toggleMenu(false); menu.focus(); }
  });
  for (const dialog of $$('dialog')) {
    dialog.addEventListener('click',(event) => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      }
    });
  }
}
export function updateChrome() {
  const count = state.cart.reduce((sum,line) => sum + line.qty,0);
  $('#cart-count').textContent = count;
  $('[data-open-cart]').setAttribute('aria-label','Košarica (' + count + ')');
  $('#favorite-count').textContent = state.favorites.length || '';
  for (const button of $$('[data-favorite]')) button.setAttribute('aria-pressed',state.favorites.includes(button.dataset.favorite));
}
export function cartLines() {
  return state.cart.map((line) => {
    const {id,color,size,qty} = line;
    const product = byId[id];
    const key = lineKey(line);
    return `<article class="cart-line"><a href="${productUrl(product,color)}"><img src="${variant(product,color).images[0]}" alt="${product.name}" width="520" height="520"></a>
    <div><h3><a href="${productUrl(product,color)}">${product.name}</a></h3><p>${colors[color][0]} / ${size}</p>
    <div class="quantity" aria-label="Količina"><button type="button" data-quantity="${key}" data-next="${qty - 1}" aria-label="Zmanjšaj količino za ${product.name}" ${qty <= 1 ? 'disabled' : ''}>−</button><output aria-label="Količina">${qty}</output><button type="button" data-quantity="${key}" data-next="${qty + 1}" aria-label="Povečaj količino za ${product.name}" ${qty >= stock(id,color,size) ? 'disabled' : ''}>+</button></div><br><button class="remove" type="button" data-quantity="${key}" data-next="0" aria-label="Odstrani: ${product.name}">Odstrani</button></div><span class="price">${money(qty * product.price)}</span></article>`;
  }).join('');
}
export function summary({ promo = false, link = false } = {}) {
  const {subtotal,discount,shipping,total} = totals();
  const toFree = Math.max(0,FREE_SHIPPING - subtotal + discount);
  return `<aside class="summary-card" aria-label="Povzetek nakupa"><h2>Povzetek.</h2><dl>
  <div><dt>Izdelki</dt><dd data-subtotal>${money(subtotal)}</dd></div>${discount ? '<div><dt>Popust</dt><dd data-discount>−' + money(discount) + '</dd></div>' : ''}
  <div><dt>Dostava</dt><dd data-shipping>${shipping ? money(shipping) : 'Brezplačno'}</dd></div><div class="total"><dt>Skupaj</dt><dd data-total>${money(total)}</dd></div></dl>
  <p>${toFree ? 'Do brezplačne dostave manjka ' + money(toFree) + '.' : 'Tvoje naročilo vključuje brezplačno dostavo.'}</p>
  ${promo ? state.promo ? '<p>Koda ' + PROMO + ' je uporabljena.</p><button class="remove" type="button" data-remove-promo>Odstrani kodo</button>' : '<form id="promo-form"><label for="promo">Promocijska koda</label><div class="promo-row"><input id="promo" name="promo" type="text" required autocomplete="off" placeholder="' + PROMO + '"><button>Uporabi</button></div><p class="form-msg" id="promo-message" role="status"></p></form>' : ''}
  ${link ? '<a class="button ink" href="blagajna.html">Na blagajno ↗</a>' : ''}</aside>`;
}
export function renderDrawer() {
  $('.drawer-cart').innerHTML = state.cart.length ? cartLines() + '<p><strong>Skupaj z dostavo ' + money(totals().total) + '</strong></p><a class="button ink" href="kosarica.html">Poglej košarico ↗</a>' : '<p>Košarica je prazna.</p>' + shopLink;
}
export function openDrawer() {
  renderDrawer();
  if (!$('#drawer').open) $('#drawer').showModal();
}
export function options(product, host, initialColor, { galleryHost, onAdd } = {}) {
  let color = variant(product,initialColor)?.color || product.variants[0].color;
  let size = product.sizes.length === 1 ? product.sizes[0] : '';
  let photoIndex = 0;
  let added = false;
  function showGallery() {
    if (!galleryHost) return;
    const { images } = variant(product,color);
    const alt = product.name + ', ' + colors[color][0].toLowerCase();
    $('.gallery-main',galleryHost).src = images[photoIndex];
    $('.gallery-main',galleryHost).alt = alt + (photoIndex ? ' – podrobnost' : '');
    $('.gallery-thumbs',galleryHost).innerHTML = images.map((path,index) => `<button type="button" data-photo="${index}" aria-pressed="${index === photoIndex}" aria-label="${index ? 'Podrobnost' : 'Celoten izdelek'}"><img src="${path}" alt="" width="520" height="520"></button>`).join('');
  }
  function draw(focus) {
    const remaining = size ? stock(product.id,color,size) - cartQuantity(product.id,color,size) : 0;
    const last = remaining > 0 && remaining <= 2;
    const info = size ? remaining > 0 ? (last ? 'Na voljo samo še ' + remaining + '.' : 'Na zalogi.') : 'Ta kombinacija ni več na voljo.' : 'Izberi velikost. Prečrtane velikosti niso na voljo.';
    host.innerHTML = `<div class="options">
    <fieldset class="option-group"><legend>Barva</legend><div class="option-list">${product.variants.map((entry) => `<button type="button" data-option="color" data-value="${entry.color}" aria-pressed="${entry.color === color}">${chip(entry.color)}${colors[entry.color][0]}</button>`).join('')}</div></fieldset>
    <fieldset class="option-group"><legend>Velikost</legend><div class="option-list">${product.sizes.map((entry) => `<button type="button" data-option="size" data-value="${entry}" aria-pressed="${entry === size}" ${stock(product.id,color,entry) ? '' : 'disabled'}>${entry}</button>`).join('')}</div></fieldset>
    <p class="option-status" role="status">${info}</p></div>
    <div class="item-actions"><button class="button ink" data-add type="button" ${remaining < 1 ? 'disabled' : ''}>${added ? 'Dodano v košarico' : 'Dodaj v košarico'} <span aria-hidden="true">↗</span></button>${favoriteButton(product)}</div>`;
    if (focus) ($$(focus,host).find((button) => !button.disabled) || $('button:not(:disabled)',host))?.focus();
  }
  host.addEventListener('click',(event) => {
    const choice = event.target.closest('[data-option]');
    if (choice) {
      added = false;
      if (choice.dataset.option === 'color') {
        color = choice.dataset.value;
        if (!stock(product.id,color,size)) size = product.sizes.length === 1 ? product.sizes[0] : '';
        photoIndex = 0;
        showGallery();
      } else size = choice.dataset.value;
      draw('[data-value="' + choice.dataset.value + '"]');
    }
    if (event.target.closest('[data-add]') && addToCart(product.id,color,size)) {
      added = true;
      draw('[data-add]');
      announce(product.name + ' je dodan v košarico.');
      onAdd?.();
    }
  });
  galleryHost?.addEventListener('click',(event) => {
    const button = event.target.closest('[data-photo]');
    if (!button) return;
    photoIndex = Number(button.dataset.photo);
    showGallery();
    $('[data-photo="' + photoIndex + '"]',galleryHost)?.focus();
  });
  window.addEventListener('ritem-change',(event) => {
    if (host.isConnected && event.detail === 'restore') draw();
  });
  showGallery();
  draw();
}
