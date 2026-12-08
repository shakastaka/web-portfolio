'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const collections = {
    kitchen:{name:'Kuhinje',title:'Svetloba in hrast',image:'kitchen',alt:'Hrastova kuhinja s kamnitim otokom',detail:'Izrez: kamnita delovna površina in leseni stoli',description:'Prosta delovna površina, pregledno shranjevanje in prostor, kjer se dan začne in konča.',materials:'Naravni hrast / svetel kamen'},
    living:{name:'Dnevni prostori',title:'Mirna linija',image:'living',alt:'Dnevna soba z nizko orehovo omarico in svetlim kavčem',detail:'Izrez: orehova omarica in detajli dnevnega prostora',description:'Nizka linija pohištva, nekaj odprtih polic in dovolj prostora za predmete z osebnim pomenom.',materials:'Oreh / svetle matirane površine'},
    wardrobe:{name:'Garderobne omare',title:'Prostor za red',image:'wardrobe',alt:'Garderoba z lesenimi policami in svetlimi zaprtimi omarami',detail:'Izrez: razporeditev polic in garderobnih elementov',description:'Pregledna notranjost, prilagojena vašim stvarem. Različne višine, globine in načini shranjevanja.',materials:'Hrast / mat lak'},
    bathroom:{name:'Kopalnice',title:'Topel dotik',image:'bathroom',alt:'Kopalnica z visečo orehovo omarico in kamnitim pultom',detail:'Izrez: lesena kopalniška omarica in kamniti rob',description:'Viseča omarica in mirna kamnita površina. Les v prostor vnese toplino, tla pa ostanejo prosta.',materials:'Zaščiten oreh / kamen'},
    office:{name:'Delovni kotički',title:'Ob oknu',image:'office',alt:'Delovni kotiček ob oknu z vgrajeno leseno mizo in policami',detail:'Izrez: lesena delovna površina in stol',description:'Miza v pravi višini, svetloba ob strani in prostor za vse, kar potrebujete pri delu.',materials:'Jasen / naravni ton'}
  };
  const materials={
    oak:{name:'Naravni hrast',label:'Hrast / naravni ton',description:'Topel ton in prepoznavna lesna risba. Površina, ki prostoru doda globino, ne da bi ga obtežila.',character:'Topel. Živ. Umirjen.',use:'Kuhinjske fronte, omare, police.',alt:'Predstavitveni vzorec naravnega hrasta z vidno lesno risbo'},
    walnut:{name:'Oreh',label:'Oreh / globoki rjavi toni',description:'Globoki rjavi toni in mehko valovita risba. Izrazit poudarek ob svetlih stenah ali umirjeni kamniti plošči.',character:'Globok. Izrazit. Topel.',use:'Nizki elementi, fronte, leseni detajli.',alt:'Predstavitveni vzorec temnega oreha z valovito naravno risbo'},
    ash:{name:'Jasen',label:'Jasen / svetla lesna risba',description:'Svetla površina z razločno, podolgovato risbo. Lahkotno izhodišče za prostore, ki potrebujejo več zračnosti.',character:'Svetel. Lahkoten. Živ.',use:'Police, mize in vgradni elementi.',alt:'Predstavitveni vzorec svetlega jasena s podolgovato lesno risbo'},
    lacquer:{name:'Mat lak',label:'Mat lak / peščeni odtenek',description:'Mirna, enotna barva in mehak odboj svetlobe. Poudari obliko pohištva, ne vzorca njegove površine.',character:'Enoten. Mehak. Zadržan.',use:'Kuhinjske in garderobne fronte.',alt:'Predstavitveni vzorec mat lakirane plošče v peščenem odtenku'},
    stone:{name:'Kamen',label:'Travertin / mineralna struktura',description:'Drobne pore, mineralne plasti in naravne razlike. Vsak kos ima svojo risbo; izbira vrste kamna določa uporabo.',character:'Porozen. Plasten. Naraven.',use:'Pulti in poudarki; ustreznost preverite za izbrani kamen.',alt:'Predstavitveni vzorec svetlega travertina z naravnimi porami'},
    laminate:{name:'Laminat',label:'Laminat / topli grafit',description:'Drobna, zadržana tekstura v temnem nevtralnem tonu. Umirjena površina za vsakodnevno uporabljene elemente.',character:'Nevtralen. Enoten. Praktičen.',use:'Korpusi, police in izbrane fronte.',alt:'Predstavitveni vzorec grafitnega laminata s fino površinsko teksturo'}
  };
  let selected='kitchen';
  const imageVersions=new WeakMap();
  function changeImage(img,src,alt){const token=(imageVersions.get(img)||0)+1;imageVersions.set(img,token);const preview=new Image();preview.src=src;const ready=preview.decode().catch(()=>{});if(!motion.matches)img.classList.add('is-changing');Promise.all([ready,new Promise(resolve=>setTimeout(resolve,motion.matches?0:170))]).then(()=>{if(imageVersions.get(img)!==token)return;img.src=src;img.alt=alt;img.classList.remove('is-changing');});}
  function selectCollection(key){if(!collections[key])return;selected=key;const item=collections[key];$$('[data-collection]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.collection===key)));changeImage($('#collection-main-image'),`assets/${item.image}.jpg`,item.alt);changeImage($('#collection-detail-image'),`assets/${item.image}-detail.jpg`,item.detail);$('#collection-caption').textContent=`${item.name} — ${item.title}`;$('#collection-counter').textContent=`${Object.keys(collections).indexOf(key)+1} / 5`;$('#collection-description').textContent=item.description;$('#collection-materials').textContent=item.materials;$('#open-collection').setAttribute('aria-label',`Povečaj vizualizacijo: ${item.name}`);}
  $$('[data-collection]').forEach(button=>button.addEventListener('click',()=>selectCollection(button.dataset.collection)));
  const toggle=$('.menu-toggle'),menu=$('#menu-panel');
  function setMenu(open,restore=false){toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Zapri meni':'Odpri meni');menu.classList.toggle('is-open',open);menu.inert=!open;menu.setAttribute('aria-hidden',String(!open));if(restore)toggle.focus();}
  toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
  $$('.header a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  $$('#menu-panel a').forEach(a=>a.addEventListener('click',()=>{if(a.dataset.collectionNav)selectCollection(a.dataset.collectionNav);setMenu(false);const target=document.querySelector(a.getAttribute('href'));if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){e.preventDefault();setMenu(false,true);}});
  document.addEventListener('click',e=>{if(!e.target.closest('.header')&&!e.target.closest('#menu-panel'))setMenu(false);});
  menu.addEventListener('focusout',()=>{queueMicrotask(()=>{if(!menu.contains(document.activeElement)&&document.activeElement!==toggle)setMenu(false);});});
  $$('[data-material]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.material;const m=materials[key];$$('[data-material]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));changeImage($('#material-image'),`assets/material-${key}.jpg`,m.alt);$('#material-name').textContent=m.name;$('#material-description').textContent=m.description;$('#material-character').textContent=m.character;$('#material-use').textContent=m.use;$('#material-photo-label').textContent=m.label;$('#material-index').textContent=`Vzorec ${String(Object.keys(materials).indexOf(key)+1).padStart(2,'0')} / 06`;}));
  const dialog=$('#image-dialog');
  $('#open-collection').addEventListener('click',()=>{const p=collections[selected];$('#dialog-title').textContent=`${p.name} — ${p.title}`;$('#dialog-image').src=`assets/${p.image}.jpg`;$('#dialog-image').alt=p.alt;dialog.showModal();document.body.classList.add('dialog-open');});
  $('#close-dialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');$('#open-collection').focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
})();
