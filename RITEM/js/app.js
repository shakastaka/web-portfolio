import {byId} from './catalog.js';
import {toggleFavorite, applyPromo, removePromo, changeQuantity} from './store.js';
import {$, $$, announce, setChrome, updateChrome, openDrawer, renderDrawer, options, productUrl} from './ui.js';
import {home, catalog, productPage, lookbook, favorites, cart, checkout} from './pages.js';

const page = document.body.dataset.page;
const routes = {index:home,trgovina:catalog,izdelek:productPage,kolekcije:lookbook,priljubljeni:favorites,kosarica:cart,blagajna:checkout};
setChrome();
routes[page]?.();
updateChrome();

window.addEventListener('ritem-change',(event) => {
  const {detail} = event;
  if (detail === 'favorites' || detail === 'restore') {
    const focused = document.activeElement?.dataset.favorite;
    const next = focused && $$('#favorites [data-favorite]').filter((button) => button.dataset.favorite !== focused);
    favorites();
    if (page === 'priljubljeni' && focused) {
      const buttons = $$('#favorites [data-favorite]');
      (buttons.find((button) => button.dataset.favorite === next?.[0]?.dataset.favorite) || buttons[0] || $('#favorites a'))?.focus();
    }
  }
  if (detail !== 'favorites') {
    cart();
    checkout();
    if ($('#drawer').open) renderDrawer();
  }
  updateChrome();
});
document.addEventListener('click',(event) => {
  const target = event.target.closest('button,a');
  if (!target) return;
  if (target.hasAttribute('data-open-cart') && page !== 'kosarica' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    openDrawer();
  }
  if (target.hasAttribute('data-close')) target.closest('dialog').close();
  if (target.dataset.favorite) {
    const product = byId[target.dataset.favorite];
    const on = toggleFavorite(product.id);
    announce(on ? product.name + ' je na seznamu priljubljenih.' : product.name + ' je odstranjen s seznama priljubljenih.');
  }
  if (target.dataset.quick) {
    const product = byId[target.dataset.quick];
    const dialog = $('#quick-dialog');
    $('#quick-content').innerHTML = '<p><a class="text-link" href="' + productUrl(product,target.dataset.color) + '">' + product.name + ' ↗</a></p><div class="quick-options"></div>';
    options(product,$('.quick-options',dialog),target.dataset.color,{onAdd:() => { dialog.close(); openDrawer(); }});
    dialog.showModal();
  }
  if (target.dataset.quantity) {
    const {quantity:key,next} = target.dataset;
    const container = target.closest('dialog') || $('#cart');
    const wasRemove = Number(next) === 0;
    const wasIncrease = target.textContent.trim() === '+';
    changeQuantity(key,Number(next));
    const eligible = $$('#cart [data-quantity]:not(:disabled),#drawer [data-quantity]:not(:disabled)',document).filter((button) => container.contains(button));
    const same = eligible.filter((button) => button.dataset.quantity === key);
    const control = same.find((button) => button.textContent.trim() === (wasIncrease ? '+' : '−')) || same[0] || eligible[0] || $('a.button',container);
    if (control) control.focus();
    announce(wasRemove ? 'Izdelek je odstranjen.' : 'Količina v košarici je posodobljena.');
  }
  if (target.hasAttribute('data-remove-promo')) {
    removePromo();
    $('#promo')?.focus();
    announce('Promocijska koda je odstranjena.');
  }
});
document.addEventListener('submit',(event) => {
  if (event.target.id !== 'promo-form') return;
  event.preventDefault();
  if (applyPromo($('#promo').value)) {
    $('[data-remove-promo]')?.focus();
    announce('Promocijska koda je uporabljena.');
  } else {
    $('#promo-message').textContent = 'Koda ni veljavna. Preizkusi RITEM10.';
  }
});
