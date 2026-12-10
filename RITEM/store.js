import {byId, stock} from './catalog.js';
const key = 'ritem-shop-v1';
export const PROMO = 'RITEM10';
export const FREE_SHIPPING = 10000;
const empty = () => ({ cart: [], favorites: [], promo: false });
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (!data) return empty();
    const cart = (Array.isArray(data.cart) ? data.cart : []).filter((line) => line && Number.isInteger(line.qty) && line.qty > 0 && stock(line.id,line.color,line.size))
      .map((line) => ({ id:line.id, color:line.color, size:line.size, qty:Math.min(line.qty,stock(line.id,line.color,line.size)) }));
    const unique = new Map(cart.map((line) => [lineKey(line), line]));
    const favorites = (Array.isArray(data.favorites) ? data.favorites : []).filter((id) => Object.hasOwn(byId, id));
    return { cart:[...unique.values()], favorites:[...new Set(favorites)], promo:data.promo === true };
  } catch { return empty(); }
}
export const lineKey = ({id,color,size}) => [id,color,size].join(':');
export let state = read();
function save(kind) {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch {}
  window.dispatchEvent(new CustomEvent('ritem-change',{detail:kind}));
}
window.addEventListener('storage',(event) => {
  if (event.key === key || event.key === null) {
    state = read();
    window.dispatchEvent(new CustomEvent('ritem-change',{detail:'restore'}));
  }
});
export function toggleFavorite(id) {
  if (!Object.hasOwn(byId,id)) return false;
  const on = !state.favorites.includes(id);
  state.favorites = on ? [...state.favorites,id] : state.favorites.filter((entry) => entry !== id);
  save('favorites');
  return on;
}
export function cartQuantity(id,color,size) {
  return state.cart.find((line) => lineKey(line) === lineKey({id,color,size}))?.qty || 0;
}
export function addToCart(id,color,size) {
  const maximum = stock(id,color,size);
  const current = cartQuantity(id,color,size);
  if (!maximum || current >= maximum) return false;
  const line = state.cart.find((entry) => lineKey(entry) === lineKey({id,color,size}));
  if (line) line.qty++;
  else state.cart.push({id,color,size,qty:1});
  save('cart');
  return true;
}
export function changeQuantity(key, qty) {
  const line = state.cart.find((entry) => lineKey(entry) === key);
  if (!line || !Number.isInteger(qty)) return;
  if (qty <= 0) state.cart = state.cart.filter((entry) => entry !== line);
  else line.qty = Math.min(qty,stock(line.id,line.color,line.size));
  if (!state.cart.length) state.promo = false;
  save('cart');
}
export function applyPromo(code) {
  if (code.trim().toUpperCase() !== PROMO || !state.cart.length) return false;
  state.promo = true;
  save('cart');
  return true;
}
export function removePromo() {
  state.promo = false;
  save('cart');
}
export function totals() {
  const subtotal = state.cart.reduce((sum,line) => sum + line.qty * byId[line.id].price,0);
  const discount = state.promo ? Math.round(subtotal / 10) : 0;
  const shipping = subtotal && subtotal - discount < FREE_SHIPPING ? 490 : 0;
  return {subtotal,discount,shipping,total:subtotal - discount + shipping};
}
export function completeOrder() {
  state.cart = [];
  state.promo = false;
  save('order');
}
