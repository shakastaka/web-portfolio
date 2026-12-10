export const categories = {
  majice: 'Majice', kapucarji: 'Kapučarji', jakne: 'Jakne in flisi', hlace: 'Hlače', dodatki: 'Dodatki'
};
export const colors = {
  crna: ['Črna', '#27272a'], bela: ['Kremna', '#e7e1d3'], limeta: ['Limeta', '#c4d854'],
  siva: ['Siva', '#b6b7b7'], kobalt: ['Kobaltna', '#2845e8'], olivna: ['Olivna', '#555b47']
};
const tops = ['XS', 'S', 'M', 'L', 'XL'];
const pants = ['28', '30', '32', '34', '36'];
const universal = ['Enotna'];
const photo = (slug) => 'assets/' + slug + '.jpg';
function color(color, image, stock, detail = image + '-detail') {
  return { color, images: [photo(image), photo(detail)], stock };
}
function item(id, name, category, price, description, sizes, variants) {
  return { id, name, category, price, description, sizes, variants };
}

export const products = [
  item('prehod','Vetrovka Prehod','jakne',8900,'Lahka, prostorno krojena vetrovka iz najlona. Visok ovratnik in poševna žepa dopolnjujejo raven kroj.', tops, [color('kobalt','blue-shell',[0,4,5,4,2])]),
  item('odmik','Kapučar Odmik','kapucarji',6900,'Mehak česan bombaž, spuščena ramena in prostoren sprednji žep.',tops,[color('siva','grey-hood',[2,3,7,5,0]),color('crna','black-hood',[1,4,4,3,1])]),
  item('tir','Cargo hlače Tir','hlace',7900,'Ravne široke hlače iz ripstopa z velikimi žepi na stegnih.',pants,[color('crna','black-cargo',[0,4,6,3,1]),color('olivna','olive-cargo',[1,4,5,2,0])]),
  item('nocni-signal','Kapa Nočni signal','dodatki',2900,'Šestdelna kapa iz spranega bombaža z ravnim ščitnikom in nastavljivim obsegom.',universal,[color('crna','black-cap',[7])]),
  item('osnova','Majica Osnova','majice',3400,'Široka majica iz gostega bombažnega jerseya z rebrastim ovratnikom.',tops,[color('crna','black-tee',[2,4,6,4,2]),color('bela','white-tee',[1,3,4,5,0]),color('limeta','lime-tee',[0,2,4,2,1])]),
  item('kanal','Torba Kanal','dodatki',4400,'Kompaktna torba iz ripstopa z nastavljivim pasom za nošenje čez ramo.',universal,[color('kobalt','blue-bag',[5])]),
  item('odboj','Flis Odboj','jakne',7400,'Mehak flis s kratko zadrgo in visokim ovratnikom za hladnejša jutra.',tops,[color('kobalt','blue-fleece',[0,3,5,3,1])]),
  item('podhod','Jakna Podhod','jakne',9400,'Matirana črna jakna s kovinskimi pritiskači, malce krajša v pasu.',tops,[color('crna','black-coach',[1,3,2,3,0])]),
  item('beton','Kapučar Beton','kapucarji',7200,'Svetel kapučar iz težjega frotirja s širokimi rokavi in dvojno kapuco.',tops,[color('siva','grey-hood',[1,2,5,3,0])]),
  item('utrip','Majica Utrip','majice',3600,'Kompaktna bombažna majica v živahni limetni barvi. Raven, sproščen kroj.',tops,[color('limeta','lime-tee',[1,3,6,3,0])]),
  item('obvoz','Hlače Obvoz','hlace',8200,'Olivne cargo hlače z ojačitvami na kolenih in prostornimi žepi.',pants,[color('olivna','olive-cargo',[1,3,4,2,0])]),
  item('prazna-linija','Majica Prazna linija','majice',3800,'Kremasta majica iz težjega jerseya. Čist zaključek in dovolj prostora za gibanje.',tops,[color('bela','white-tee',[0,3,4,4,1])])
];

export const byId = Object.fromEntries(products.map((product) => [product.id, product]));
export const featured = ['prehod','odmik','tir','nocni-signal'];
export const looks = [
  { title: 'Betonski prehod', image: 'assets/look-1.jpg', alt: 'Kobaltna vetrovka, črne cargo hlače in kapa ob betonskih stopnicah',
    points: [['prehod',52,38],['tir',55,65],['nocni-signal',51,12]] },
  { title: 'Pod mestom', image: 'assets/look-2.jpg', alt: 'Siv kapučar, olivne hlače in kobaltna torba v mestnem podhodu',
    points: [['beton',56,29],['obvoz',54,66],['kanal',46,42]] }
];
export const money = (cents) => new Intl.NumberFormat('sl-SI', { style: 'currency', currency: 'EUR' }).format(cents / 100);
export const variant = (product, color) => product?.variants.find((option) => option.color === color);
export const stock = (id, color, size) => {
  const product = byId[id];
  return variant(product, color)?.stock[product.sizes.indexOf(size)] || 0;
};
