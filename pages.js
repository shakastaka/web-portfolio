import {byId, products, categories, colors, featured, looks, money, variant} from './catalog.js';
import {state, totals, completeOrder} from './store.js';
import {$, $$, card, empty, shopLink, options, productUrl, cartLines, summary} from './ui.js';

const normalized = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g,'');
const sizes = ['XS','S','M','L','XL','28','30','32','34','36','Enotna'];
const sorters = {
  'price-asc': (a,b) => a.price - b.price,
  'price-desc': (a,b) => b.price - a.price,
  name: (a,b) => a.name.localeCompare(b.name,'sl')
};
function checkboxes(name, legend, values, className = '') {
  return `<fieldset><legend>${legend}</legend><div class="filter-checks ${className}">${Object.entries(values).map(([id,label]) => `<label><input type="checkbox" name="${name}" value="${id}">${label}</label>`).join('')}</div></fieldset>`;
}
function getProduct(id) {
  return Object.hasOwn(byId,id) ? byId[id] : undefined;
}
export function home() {
  $('#featured').innerHTML = featured.map((id) => card(byId[id])).join('');
}
export function catalog() {
  const panel = $('#filter-panel');
  const form = $('#filters');
  const search = $('#iskanje');
  const sort = $('#sort');
  const results = $('#catalog');
  const count = $('#result-count');
  const selected = (name) => $$('[name="' + name + '"]:checked',form).map((node) => node.value);
  const number = (name) => form.elements[name].valueAsNumber;
  const mobile = matchMedia('(max-width: 690px)');
  const setPanel = () => { panel.open = !mobile.matches; };
  setPanel();
  mobile.addEventListener('change',setPanel);
  form.innerHTML = checkboxes('kategorija','Kategorija',categories,'categories')
    + '<fieldset><legend>Cena (€)</legend><div class="price-fields"><label>Od<input type="number" min="0" max="200" name="od" inputmode="decimal"></label><label>Do<input type="number" min="0" max="200" name="do" inputmode="decimal"></label></div></fieldset>'
    + checkboxes('velikost','Velikost',Object.fromEntries(sizes.map((size) => [size,size])))
    + checkboxes('barva','Barva',Object.fromEntries(Object.entries(colors).map(([id,[label]]) => [id,label])))
    + '<button type="button" class="button outline" data-clear>Počisti filtre</button>';
  function restore() {
    const params = new URLSearchParams(location.search);
    search.value = params.get('q') || '';
    sort.value = Object.hasOwn(sorters,params.get('sort')) ? params.get('sort') : '';
    for (const name of ['od','do']) form.elements[name].value = params.get(name) || '';
    for (const input of $$('input[type=checkbox]',form)) input.checked = params.getAll(input.name).includes(input.value);
  }
  function draw(updateUrl = true) {
    const terms = normalized(search.value.trim()).split(/\s+/).filter(Boolean);
    const group = selected('kategorija');
    const chosenSizes = selected('velikost');
    const chosenColors = selected('barva');
    const min = number('od');
    const max = number('do');
    const matches = [];
    for (const product of products) {
      const haystack = normalized(product.name + ' ' + categories[product.category]);
      if (!terms.every((term) => haystack.includes(term)) || (group.length && !group.includes(product.category))
        || (Number.isFinite(min) && product.price < min * 100) || (Number.isFinite(max) && product.price > max * 100)) continue;
      const available = product.variants.find((entry) => (!chosenColors.length || chosenColors.includes(entry.color))
        && (!chosenSizes.length || product.sizes.some((size,index) => chosenSizes.includes(size) && entry.stock[index] > 0)));
      if (available) matches.push(product);
    }
    if (sort.value) matches.sort(sorters[sort.value]);
    count.textContent = 'Zadetki: ' + matches.length;
    results.classList.toggle('is-empty',!matches.length);
    results.innerHTML = matches.length ? matches.map((product) => {
      const preferred = chosenColors.length ? product.variants.find((entry) => chosenColors.includes(entry.color)
        && (!chosenSizes.length || product.sizes.some((size,index) => chosenSizes.includes(size) && entry.stock[index] > 0))) : null;
      return card(product,preferred?.color);
    }).join('') : empty('Brez zadetkov.','Poskusi z drugim iskalnim izrazom ali odstrani katerega od filtrov.','<button class="button outline" data-clear type="button">Počisti filtre</button>');
    if (!updateUrl) return;
    const params = new URLSearchParams();
    for (const [name,value] of [['q',search.value.trim()],['sort',sort.value],['od',form.elements.od.value],['do',form.elements.do.value]]) {
      if (value) params.set(name,value);
    }
    for (const name of ['kategorija','barva','velikost']) for (const value of selected(name)) params.append(name,value);
    history.replaceState(null,'',location.pathname + (params.size ? '?' + params : ''));
  }
  function clear(event) {
    if (!event.target.closest('[data-clear]')) return;
    search.value = '';
    sort.value = '';
    form.reset();
    draw();
    if (results.contains(event.target) || !event.target.isConnected) search.focus();
  }
  restore();
  draw(false);
  form.addEventListener('input',draw);
  search.addEventListener('input',draw);
  sort.addEventListener('change',draw);
  $('.shop').addEventListener('click',clear);
  window.addEventListener('popstate',() => { restore(); draw(false); });
}
export function productPage() {
  const params = new URLSearchParams(location.search);
  const product = getProduct(params.get('id'));
  const root = $('#product');
  if (!product) {
    root.innerHTML = '<h1>Izdelek ni najden<span class="dot">.</span></h1>' + empty('Tega izdelka ni v katalogu.','Izberi drug kos iz kolekcije.',shopLink);
    return;
  }
  const initialColor = params.get('barva');
  const first = (variant(product,initialColor) || product.variants[0]).images[0];
  const similar = [...products.filter((item) => item.category === product.category && item.id !== product.id),
    ...products.filter((item) => item.category !== product.category)].slice(0,4);
  document.title = product.name + ' | RITEM.';
  root.innerHTML = `<div class="detail-grid"><div class="gallery"><img class="gallery-main" src="${first}" alt="${product.name}" width="520" height="520"><div class="gallery-thumbs" aria-label="Pogledi izdelka"></div></div><div class="item-copy">
  <p class="eyebrow">${categories[product.category]}</p><h1>${product.name}<span class="dot">.</span></h1><p class="item-price price">${money(product.price)}</p><p class="description">${product.description}</p><div id="item-options"></div></div></div>
  <section><div class="section-heading"><h2>Še iz kolekcije.</h2><a class="text-link" href="trgovina.html">Vsi izdelki ↗</a></div><div class="products">${similar.map((item) => card(item)).join('')}</div></section>`;
  options(product,$('#item-options'),initialColor,{galleryHost:$('.gallery',root)});
}
export function lookbook() {
  const root = $('#looks');
  root.innerHTML = looks.map((look,index) => `<article><div class="look-media"><img src="${look.image}" alt="${look.alt}" width="850" height="850">
  ${look.points.map(([id,x,y]) => `<button class="hotspot" type="button" data-spot="${id}" style="--x:${x}%;--y:${y}%" aria-pressed="false" aria-label="${byId[id].name}" aria-controls="look-${index}">+</button>`).join('')}</div>
  <div class="look-heading"><span class="eyebrow">VIDEZ 0${index + 1}</span><h2>${look.title}</h2></div>
  <div class="look-selection" id="look-${index}" aria-live="polite"><p>Izberi točko na fotografiji.</p></div></article>`).join('');
  root.addEventListener('click',(event) => {
    const button = event.target.closest('[data-spot]');
    if (!button) return;
    const article = button.closest('article');
    const item = byId[button.dataset.spot];
    for (const node of $$('[data-spot]',article)) node.setAttribute('aria-pressed',node === button);
    $('.look-selection',article).innerHTML = `<img src="${item.variants[0].images[0]}" alt="" width="68" height="68"><div><a class="text-link" href="${productUrl(item)}">${item.name} ↗</a><p>${money(item.price)}</p></div>`;
  });
}
export function favorites() {
  const root = $('#favorites');
  if (!root) return;
  root.innerHTML = state.favorites.length ? '<div class="products">' + state.favorites.map((id) => card(byId[id])).join('') + '</div>'
    : empty('Seznam je prazen.','Pritisni srce pri kosu, ki ga želiš shraniti.',shopLink);
}
export function cart() {
  const root = $('#cart');
  if (!root) return;
  root.innerHTML = state.cart.length
    ? '<div class="cart-layout"><div aria-label="Izdelki v košarici">' + cartLines() + '</div>' + summary({promo:true,link:true}) + '</div>'
    : empty('Košarica je prazna.','Izberi oblačila ali dodatke iz kolekcije.',shopLink);
}
let ordered = false;
export function checkout() {
  const root = $('#checkout');
  if (!root || ordered) return;
  if (!state.cart.length) {
    root.innerHTML = empty('Košarica je prazna.','Pred zaključkom nakupa izberi vsaj en kos.',shopLink);
    return;
  }
  if ($('#checkout-form',root)) {
    $('.summary-card',root).outerHTML = summary();
    $('.checkout-lines',root).innerHTML = checkoutLines();
    return;
  }
  root.innerHTML = `<div class="cart-layout"><form id="checkout-form" class="form-box"><h2>Podatki za dostavo</h2>
  <p>Za preizkus uporabi izmišljene podatke. Obrazec se ne pošlje.</p><div class="form-fields">
  <label>Ime<input name="first" autocomplete="given-name" required maxlength="70"></label>
  <label>Priimek<input name="last" autocomplete="family-name" required maxlength="70"></label>
  <label>E-pošta<input name="email" type="email" autocomplete="email" required maxlength="120"></label>
  <label>Ulica in hišna številka<input name="street" autocomplete="street-address" required maxlength="140"></label>
  <label>Poštna številka<input name="zip" autocomplete="postal-code" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" title="Vnesi štiri števke" required></label>
  <label>Kraj<input name="city" autocomplete="address-level2" required maxlength="70"></label></div>
  <p><strong>Država dostave</strong> Slovenija</p>
  <div class="checkout-method"><h3>Demonstracijsko naročilo</h3><p>Za prikaz potrditve plačilni podatki niso potrebni.</p>
  <button class="button ink" type="submit">Potrdi demonstracijsko naročilo ↗</button></div></form>
  <div>${summary()}<ul class="checkout-lines">${checkoutLines()}</ul></div></div>`;
  $('#checkout-form',root).addEventListener('submit',(event) => {
    event.preventDefault();
    const form = event.target;
    for (const name of ['first','last','street','city']) {
      if (!form.elements[name].value.trim()) {
        form.elements[name].setCustomValidity('Vnesi podatek.');
        form.elements[name].reportValidity();
        return;
      }
    }
    if (!state.cart.length) return;
    const {total} = totals();
    const lines = checkoutLines();
    const reference = 'RIT-' + Math.random().toString(36).slice(2,8).toUpperCase();
    ordered = true;
    completeOrder();
    root.innerHTML = `<section class="confirmation" tabindex="-1"><h2>Demonstracijsko naročilo je potrjeno.</h2><p>Oznaka ${reference}</p><ul>${lines}</ul><p><strong>Skupaj ${money(total)}</strong></p><p>Podatki niso bili poslani. Plačilo ni bilo izvedeno.</p>${shopLink}</section>`;
    $('.confirmation',root).focus();
  });
  $('#checkout-form',root).addEventListener('input',(event) => event.target.setCustomValidity?.(''));
}
function checkoutLines() {
  return state.cart.map(({id,color,size,qty}) => `<li>${qty} × ${byId[id].name} / ${colors[color][0]} / ${size}</li>`).join('');
}
