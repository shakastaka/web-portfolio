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
  async function changeImage(img,src,alt){
    const token=(imageVersions.get(img)||0)+1;
    imageVersions.set(img,token);
    if(img.getAttribute('src')===src)return;
    const preview=new Image();
    preview.src=src;
    try { await preview.decode(); } catch { return; }
    if(imageVersions.get(img)!==token)return;
    img.src=src;
    img.alt=alt;
    if(!motion.matches){
      img.getAnimations().forEach(animation=>animation.cancel());
      img.animate([{opacity:.46},{opacity:1}],{duration:380,easing:'ease-out'});
    }
  }
  function selectCollection(key){
    if(!collections[key]||selected===key)return;
    selected=key;
    const item=collections[key];
    $$('[data-collection]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.collection===key)));
    changeImage($('#collection-main-image'),`assets/${item.image}.jpg`,item.alt);
    changeImage($('#collection-detail-image'),`assets/${item.image}-detail.jpg`,item.detail);
    $('#collection-kind').textContent=item.name;
    $('#collection-caption').textContent=item.title;
    $('#collection-counter').textContent=`${Object.keys(collections).indexOf(key)+1} / 5`;
    $('#collection-description').textContent=item.description;
    $('#collection-materials').textContent=item.materials;
    $('#open-collection').setAttribute('aria-label',`Oglejte si kolekcijo: ${item.name}`);
    updateSaveButtons();
  }
  $$('[data-collection]').forEach(button=>button.addEventListener('click',()=>selectCollection(button.dataset.collection)));
  const toggle=$('.menu-toggle'),menu=$('#menu-panel');
  function setMenu(open,restore=false){
    toggle.setAttribute('aria-expanded',String(open));
    $('.menu-label').textContent=open?'Zapri':'Meni';
    menu.classList.toggle('is-open',open);
    menu.inert=!open;
    menu.setAttribute('aria-hidden',String(!open));
    if(restore)toggle.focus();
  }
  function updateNavigation(){
    $$('.desktop-nav a').forEach(link=>{
      if(link.hash===location.hash)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange',updateNavigation);
  updateNavigation();
  toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
  $$('.brand, .desktop-nav a, .saved-nav').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  $$('[data-collection-nav]').forEach(a=>a.addEventListener('click',()=>selectCollection(a.dataset.collectionNav)));
  $$('#menu-panel a').forEach(a=>a.addEventListener('click',()=>{setMenu(false);const target=document.querySelector(a.getAttribute('href'));if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){e.preventDefault();setMenu(false,true);}});
  document.addEventListener('click',e=>{if(menu.classList.contains('is-open')&&!e.target.closest('.header'))setMenu(false,menu.contains(document.activeElement));});
  menu.addEventListener('focusout',()=>{queueMicrotask(()=>{if(!menu.contains(document.activeElement)&&document.activeElement!==toggle)setMenu(false);});});
  let selectedMaterial='oak';
  $$('[data-material]').forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.material;
    const m=materials[key];
    selectedMaterial=key;
    $$('[data-material]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    changeImage($('#material-image'),`assets/material-${key}.jpg`,m.alt);
    $('#material-name').textContent=m.name;
    $('#material-description').textContent=m.description;
    $('#material-character').textContent=m.character;
    $('#material-use').textContent=m.use;
    $('#material-photo-label').textContent=m.label;
    $('#material-index').textContent=`Vzorec ${String(Object.keys(materials).indexOf(key)+1).padStart(2,'0')} / 06`;
    updateSaveButtons();
  }));
  const collectionDetails={
    kitchen:{feature:'Otok z delovno površino in sedeži ob zunanjem robu',points:[[56,63,'Kamnita površina','Delovna površina in debel kamniti rob tvorita enoten volumen.'],[42,30,'Hrastove fronte','Visoke fronte sledijo navpični lesni risbi.']]},
    living:{feature:'Nizka omarica in odprta stenska polica',points:[[80,64,'Nizka omarica','Zaprt orehov niz umiri steno in skrije drobne predmete.'],[67,27,'Odprta polica','Plitva polica je namenjena knjigam in izbranim predmetom.']]},
    wardrobe:{feature:'Odprti elementi ob strani in zaprte omare na koncu',points:[[53,57,'Zaprta omara','Visoke mat fronte skrijejo vsebino, podolgovati ročaji pa ponovijo navpične linije.'],[18,70,'Leseni predali','Predali pod obešenimi oblačili so namenjeni manjšim kosom.']]},
    bathroom:{feature:'Viseča omarica s kamnitim pultom',points:[[53,65,'Kamniti pult','Površina z izrazitim robom poveže umivalnik in odlagalni prostor.'],[64,79,'Orehova omarica','Viseča izvedba odpre pogled na tla pod omarico.']]},
    office:{feature:'Vgrajena miza ob oknu in odprte police',points:[[34,69,'Delovna površina','Miza je umeščena ob okno, da svetloba prihaja s strani.'],[78,40,'Knjižne police','Odprte police segajo do delovne površine in ohranijo knjige pri roki.']]}
  };
  const dialog=$('#image-dialog');
  let dialogOpener;
  function showGallery(view){
    const item=collections[selected];
    const detail=view==='detail';
    const img=$('#dialog-image');
    img.src=`assets/${item.image}${detail?'-detail':''}.jpg`;
    img.alt=detail?item.detail:item.alt;
    $$('[data-gallery-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.galleryView===view)));
    const points=$('#hotspots');
    points.replaceChildren();
    $('#hotspot-note').textContent=detail?'Povečan izrez istega prostora.':'Izberite označeno podrobnost na sliki.';
    if(detail)return;
    collectionDetails[selected].points.forEach(([x,y,title,description],index)=>{
      const point=document.createElement('button');
      point.type='button';
      point.className='hotspot';
      point.style.setProperty('--x',x+'%');
      point.style.setProperty('--y',y+'%');
      point.textContent=String(index+1);
      point.setAttribute('aria-label',title);
      point.setAttribute('aria-controls','hotspot-note');
      point.setAttribute('aria-pressed','false');
      point.addEventListener('click',()=>{
        Array.from(points.children).forEach(button=>button.setAttribute('aria-pressed',String(button===point)));
        const label=document.createElement('strong');
        label.textContent=title;
        $('#hotspot-note').replaceChildren(label,document.createTextNode(' '+description));
        $('#hotspot-note').scrollIntoView({block:'nearest',behavior:'instant'});
      });
      points.append(point);
    });
  }
  function openCollection(opener){
    const item=collections[selected];
    dialogOpener=opener;
    $('#dialog-title').textContent=`${item.name} — ${item.title}`;
    $('#dialog-description').textContent=item.description;
    $('#dialog-materials').textContent=item.materials;
    $('#dialog-feature').textContent=collectionDetails[selected].feature;
    showGallery('room');
    dialog.showModal();
    document.body.classList.add('dialog-open');
    $('#close-dialog').focus();
    updateSaveButtons();
  }
  $('#open-collection').addEventListener('click',e=>openCollection(e.currentTarget));
  $$('[data-gallery-view]').forEach(button=>button.addEventListener('click',()=>showGallery(button.dataset.galleryView)));
  $('#close-dialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');dialogOpener?.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

  const shelfData={collections,materials};
  const shelfKey='forma-favorites-v3';
  const shelf={collections:new Set(),materials:new Set()};
  try {
    const saved=JSON.parse(localStorage.getItem(shelfKey));
    for(const group of Object.keys(shelf)){
      if(Array.isArray(saved?.[group])){
        saved[group].filter(key=>typeof key==='string'&&Object.hasOwn(shelfData[group],key)).forEach(key=>shelf[group].add(key));
      }
    }
  } catch { /* The current page still supports a selection. */ }

  function updateSaveButtons(){
    for(const [selector,group,key,kind] of [
      ['#save-collection','collections',selected,'kolekcijo'],
      ['#dialog-save','collections',selected,'kolekcijo'],
      ['#save-material','materials',selectedMaterial,'material']
    ]){
      const button=$(selector);
      const saved=shelf[group].has(key);
      button.setAttribute('aria-pressed',String(saved));
      button.textContent=saved?'Odstrani '+kind:'Shrani '+kind;
    }
  }

  function shelfNames(group){
    return Array.from(shelf[group],key=>shelfData[group][key].name);
  }

  function toggleSaved(group,key){
    const wasSaved=shelf[group].has(key);
    if(wasSaved)shelf[group].delete(key);
    else shelf[group].add(key);
    let persisted=true;
    try { localStorage.setItem(shelfKey,JSON.stringify({collections:[...shelf.collections],materials:[...shelf.materials]})); }
    catch { persisted=false; }
    $('#saved-status').textContent=shelfData[group][key].name+(wasSaved?' · odstranjeno.':' · dodano.')+
      (persisted?'':' Izbira velja v tem zavihku.');
    renderSaved();
  }
  const saveCollection=()=>toggleSaved('collections',selected);
  $('#save-collection').addEventListener('click',saveCollection);
  $('#dialog-save').addEventListener('click',saveCollection);
  $('#save-material').addEventListener('click',()=>toggleSaved('materials',selectedMaterial));

  function renderSaved(){
    const count=shelf.collections.size+shelf.materials.size;
    const counter=$('.saved-count');
    counter.textContent=String(count);
    counter.parentElement.setAttribute('aria-label',`Moja izbira, shranjeno: ${count}`);
    updateSaveButtons();
    const list=$('#saved-list');
    list.replaceChildren();
    for(const [group,heading] of [['collections','Kolekcije'],['materials','Materiali']]){
      if(!shelf[group].size)continue;
      const section=document.createElement('section');
      const title=document.createElement('h3');
      const items=document.createElement('ul');
      title.textContent=heading;
      items.className='saved-items';
      for(const key of shelf[group]){
        const info=shelfData[group][key];
        const item=document.createElement('li');
        const img=document.createElement('img');
        const link=document.createElement('a');
        const remove=document.createElement('button');
        img.src=group==='collections'?`assets/${info.image}.jpg`:`assets/material-${key}.jpg`;
        img.alt='';
        img.loading='lazy';
        link.textContent=info.name;
        link.href=group==='collections'?'#kolekcije':'#materiali';
        link.addEventListener('click',()=>{
          if(group==='collections')selectCollection(key);
          else $(`[data-material="${key}"]`).click();
        });
        remove.type='button';
        remove.textContent='Odstrani';
        remove.setAttribute('aria-label',`Odstrani: ${info.name}`);
        remove.addEventListener('click',()=>{
          toggleSaved(group,key);
          (list.querySelector('button')||$('#moja-izbira .understated-link')).focus();
        });
        item.append(img,link,remove);
        items.append(item);
      }
      section.append(title,items);
      list.append(section);
    }
    if(!count){
      const empty=document.createElement('p');
      empty.className='saved-empty';
      empty.textContent='Ko shranite kolekcijo ali material, ga boste našli tukaj.';
      list.append(empty);
    }
    $('#plan-saved').textContent=count?[...shelfNames('collections'),...shelfNames('materials')].join(' · '):'Vaša izbira je za zdaj prazna.';
    if(planStep===6)renderPlanSummary();
  }

  const palettes={
    sand:{name:'Topli pesek',colors:['#e8ddc8','#baa488','#777861']},
    olive:{name:'Olivna senca',colors:['#e1ddc8','#8e9176','#4c5040']},
    clay:{name:'Glina in oreh',colors:['#e6cebb','#ad775e','#5e4439']},
    chalk:{name:'Kreda in grafit',colors:['#efede2','#b6b5aa','#43443e']}
  };
  const finishes={...materials,none:{name:'Brez dodatne obdelave'}};
  const compositionFields=[
    ['front','Material front',['oak','walnut','ash','lacquer','laminate'],materials],
    ['counter','Delovna plošča',['stone','oak','laminate'],materials],
    ['palette','Barvna paleta',Object.keys(palettes),palettes],
    ['finish','Dodatna obdelava',['none','lacquer','walnut','ash'],finishes]
  ];
  function createCompositionFields(container,studio){
    compositionFields.forEach(([key,label,options,source])=>{
      const field=document.createElement('label');
      field.textContent=label;
      const select=document.createElement('select');
      select.name=key;
      if(!studio)select.add(new Option('Po dogovoru',''));
      options.forEach(value=>select.add(new Option(source[value].name,value)));
      if(studio&&key==='finish')select.value='lacquer';
      field.append(select);
      container.append(field);
    });
  }
  const studio=$('#studio-controls');
  const planForm=$('#plan-form');
  const planField=name=>planForm.elements.namedItem(name);
  createCompositionFields(studio,true);
  createCompositionFields($('#plan-composition'),false);

  function renderComposition(){
    const data=new FormData(studio);
    for(const key of ['front','counter','finish']){
      const part=$('.board-'+key);
      const value=data.get(key);
      part.hidden=value==='none';
      if(part.hidden)continue;
      const img=part.querySelector('img');
      changeImage(img,`assets/material-${value}.jpg`,materials[value].alt);
      part.querySelector('figcaption').textContent=compositionFields.find(field=>field[0]===key)[1]+' · '+materials[value].name;
    }
    const palette=palettes[data.get('palette')];
    $('.composition-board').style.setProperty('--board-tone',palette.colors[0]);
    $('.board-swatches').replaceChildren(...palette.colors.map(color=>{
      const swatch=document.createElement('span');
      swatch.style.backgroundColor=color;
      return swatch;
    }));
    $('#composition-caption').textContent=`Paleta: ${palette.name}. Končni videz preverite na fizičnih vzorcih.`;
  }
  studio.addEventListener('change',renderComposition);
  studio.addEventListener('submit',e=>e.preventDefault());
  $('#apply-studio').addEventListener('click',()=>{
    for(const [key,value] of new FormData(studio))planField(key).value=value;
    $('#studio-applied').textContent='Izbor je prenesen iz Material Studia.';
    if(planStep===6)renderPlanSummary();
  });

  const photos=[];
  let planStep=0;
  const steps=$$('.plan-step');
  const rooms=[['Kuhinja','kitchen'],['Dnevni prostor','living'],['Garderoba','wardrobe'],['Kopalnica','bathroom'],['Delovni kotiček','office']];
  const styles=['Sodobni minimalizem','Topel naravni slog','Sodobna klasika'];
  function addPlanChoices(target,name,choices){
    for(const [nameText,asset] of choices){
      const label=document.createElement('label');
      const radio=document.createElement('input');
      radio.type='radio';
      radio.name=name;
      radio.value=nameText;
      label.append(radio);
      if(asset){
        const image=document.createElement('img');
        image.src=`assets/${asset}.jpg`;
        image.alt='';
        image.loading='lazy';
        label.append(image);
      }
      const text=document.createElement('span');
      text.textContent=nameText;
      label.append(text);
      target.append(label);
    }
  }
  addPlanChoices($('#room-fields'),'room',rooms);
  addPlanChoices($('#style-fields'),'style',styles.map(style=>[style]));
  const dims=[['width','Širina',.5,20],['length','Dolžina',.5,20],['height','Višina',1.8,5]];
  planField('unknown').addEventListener('change',()=>{
    dims.forEach(([key])=>planField(key).disabled=planField('unknown').checked);
  });
  $('#plan-composition').addEventListener('change',()=>$('#studio-applied').textContent='');
  $('#include-saved').addEventListener('change',()=>{if(planStep===6)renderPlanSummary();});
  planForm.addEventListener('input',()=>{
    $('#plan-error').textContent='';
    steps[planStep].querySelectorAll('[aria-invalid]').forEach(field=>field.removeAttribute('aria-invalid'));
  });

  function planRows(){
    const sizes=planField('unknown').checked?'Mere še niso znane.':dims.map(([key,label])=>
      `${label} ${planField(key).value.trim().replace('.',',')} m`).join(' · ');
    const choices=compositionFields.map(([key,label,,catalogue])=>[label,catalogue[planField(key).value]?.name||'Po dogovoru']);
    const rows=[['Prostor',planField('room').value],['Mere',sizes],['Slog',planField('style').value],...choices,
      ['Opombe',planField('notes').value.trim()||'—'],['Fotografije',photos.filter(photo=>photo.ready).map(photo=>photo.name).join(', ')||'—']];
    if($('#include-saved').checked){
      rows.push(['Shranjene kolekcije',shelfNames('collections').join(', ')||'—'],['Shranjeni materiali',shelfNames('materials').join(', ')||'—']);
    }
    return rows;
  }
  function renderPlanSummary(){
    $('#plan-summary').replaceChildren(...planRows().map(([label,value])=>{
      const entry=document.createElement('div');
      const title=document.createElement('dt');
      const detail=document.createElement('dd');
      title.textContent=label;
      detail.textContent=value;
      entry.append(title,detail);
      return entry;
    }));
  }
  function showPlanStep(){
    steps.forEach((section,index)=>section.hidden=index!==planStep);
    $('#plan-meter').value=planStep+1;
    $('#plan-step-count').textContent=`Korak ${planStep+1} od ${steps.length}`;
    $('#plan-back').hidden=planStep===0;
    $('#plan-next').textContent=planStep===6?'Prenesi načrt TXT':'Nadaljuj';
    $('#plan-error').textContent='';
    $('#plan-status').textContent='';
    if(planStep===6)renderPlanSummary();
    const heading=steps[planStep].querySelector('h3');
    heading.focus({preventScroll:true});
    const top=heading.getBoundingClientRect().top;
    if(top<$('.header').offsetHeight+12||top>innerHeight*.45)heading.scrollIntoView({block:'start',behavior:'instant'});
  }
  function planValidation(){
    if(planStep===0&&!planField('room').value)return [$('#room-fields input'),'Izberite vrsto prostora.'];
    if(planStep===2&&!planField('style').value)return [$('#style-fields input'),'Izberite slog prostora.'];
    if(planStep===5&&photos.some(photo=>!photo.ready))return [$('#plan-photos'),'Počakajte, da se pripravijo predogledi.'];
    if(planStep!==1||planField('unknown').checked)return null;
    for(const [key,label,min,max] of dims){
      const field=planField(key);
      const value=field.value.trim().replace(',','.');
      if(!/^\d+(?:\.\d{1,2})?$/.test(value)||Number(value)<min||Number(value)>max){
        return [field,`${label}: vnesite mero med ${String(min).replace('.',',')} in ${max} m ali označite, da mer še ne poznate.`];
      }
    }
    return null;
  }
  function downloadPlan(){
    const rows=planRows().map(([key,value])=>key+': '+value);
    const blob=new Blob(['\ufeff',['FORMA · Načrt prostora','Povzetek izbire. Podatki niso bili poslani.','',...rows,''].join('\r\n')],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;
    link.download='forma-nacrt-prostora.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    $('#plan-status').textContent='Prenos datoteke je bil sprožen.';
  }
  planForm.addEventListener('submit',e=>{
    e.preventDefault();
    if(planStep===6){downloadPlan();return;}
    const error=planValidation();
    if(error){
      const [input,message]=error;
      $('#plan-error').textContent=message;
      input.setAttribute('aria-invalid','true');
      input.focus();
      return;
    }
    planStep+=1;
    showPlanStep();
  });
  $('#plan-back').addEventListener('click',()=>{
    planStep-=1;
    showPlanStep();
  });

  const fileInput=$('#plan-photos');
  function renderPhotos(){
    $('#photo-list').replaceChildren(...photos.filter(photo=>photo.ready).map(photo=>{
      const item=document.createElement('li');
      const img=document.createElement('img');
      const name=document.createElement('span');
      const remove=document.createElement('button');
      img.src=photo.url;
      img.alt='Predogled fotografije prostora';
      name.textContent=photo.name;
      remove.type='button';
      remove.textContent='Odstrani';
      remove.setAttribute('aria-label',`Odstrani fotografijo ${photo.name}`);
      remove.addEventListener('click',()=>{
        photos.splice(photos.indexOf(photo),1);
        item.remove();
        URL.revokeObjectURL(photo.url);
        $('#photo-message').textContent='Fotografija je odstranjena.';
        fileInput.focus();
      });
      item.append(img,name,remove);
      return item;
    }));
    if(planStep===6)renderPlanSummary();
  }
  fileInput.addEventListener('change',async()=>{
    const files=[...fileInput.files];
    fileInput.value='';
    const permitted=files.filter(file=>/^image\/(jpeg|png|webp)$/.test(file.type)&&file.size<=5*1024*1024);
    const queued=permitted.slice(0,5-photos.length).map(file=>({name:file.name,url:URL.createObjectURL(file),ready:false}));
    photos.push(...queued);
    await Promise.all(queued.map(async photo=>{
      const preview=new Image();
      preview.src=photo.url;
      try { await preview.decode(); photo.ready=true; }
      catch { photos.splice(photos.indexOf(photo),1); URL.revokeObjectURL(photo.url); }
    }));
    renderPhotos();
    fileInput.removeAttribute('aria-invalid');
    $('#plan-error').textContent='';
    $('#photo-message').textContent=files.length===queued.filter(photo=>photo.ready).length?
      'Fotografije so pripravljene za predogled.':'Nekaterih fotografij ni bilo mogoče dodati. Preverite obliko, velikost in število datotek.';
  });

  const consult=$('#consult-form');
  const dateField=consult.elements.namedItem('date');
  const localDate=new Date();
  dateField.min=[localDate.getFullYear(),String(localDate.getMonth()+1).padStart(2,'0'),String(localDate.getDate()).padStart(2,'0')].join('-');
  consult.addEventListener('input',()=>$('#consult-result').textContent='');
  consult.addEventListener('submit',e=>{
    e.preventDefault();
    const values=new FormData(consult);
    const name=consult.elements.namedItem('name');
    if(!name.value.trim()){
      name.setCustomValidity('Vnesite ime.');
      name.reportValidity();
      name.setCustomValidity('');
      return;
    }
    const date=new Date(dateField.value+'T12:00');
    $('#consult-result').textContent=`Izbrali ste ${new Intl.DateTimeFormat('sl-SI',{dateStyle:'long'}).format(date)} ob ${values.get('time')}. Termin ni rezerviran in podatki niso poslani.`;
  });

  renderComposition();
  renderSaved();
  planForm.hidden=false;
  consult.hidden=false;
})();
