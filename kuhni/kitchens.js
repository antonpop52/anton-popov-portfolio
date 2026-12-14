'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const plans = {line:'Прямая',corner:'Угловая',island:'С островом'};
const kitchens = [
  ['cherry','Вишня','line','Винный лак и сталь','Свободная стена над столешницей делает небольшую кухню светлее. На двух узких полках помещается посуда на каждый день, под варочной панелью — духовка.','Для открытых полок заранее отберите вещи, которыми пользуетесь часто. Для запасов добавим высокий шкаф сбоку.'],
  ['flax','Лён','corner','Светлый дуб и травертин','Вдоль длинной стены оставили место для подготовки продуктов. Варочную панель перенесли за угол, ближе к пеналам. Деревянные фасады продолжают рисунок обеденного стола.','Перед заказом проверьте, где окажется край стола при выдвинутых стульях. Он не должен мешать открывать ящики.'],
  ['walnut','Кофе','island','Тёмный орех и камень','Техника собрана в одну колонну. Напротив — широкий остров с каменными боковинами, за которым удобно раскатывать тесто или завтракать вдвоём.','На замере отметим открытые дверцы духовки и посудомойки. Так станет понятно, какой ширины остров оставит удобный проход.'],
  ['sky','Небо','line','Голубая эмаль и стекло','Два узких пенала обрамляют рабочую зону. Посуда за стеклом остаётся на виду, а бытовые мелочи можно убрать за глухие дверцы.','Если посуда бывает разной высоты, сделаем полки переставными. Измерьте самый высокий кувшин и стопку любимых тарелок.'],
  ['copper','Топлёное молоко','corner','Сливочная эмаль и дуб','Мойка обращена к окну. Рядом с плитой — свободная столешница, а на рейлинге над ней удобно держать сотейники и небольшие сковороды.','Проверьте траекторию оконной створки. Если она задевает смеситель, сместим мойку или подберём складной излив.'],
  ['terra','Терра','island','Рельефный дуб и кварц','Остров с закруглёнными торцами оставляет плавный проход к террасе. На нём нет мойки и плиты, поэтому всю поверхность можно использовать для готовки и сервировки.','Продумайте, с какой стороны удобнее садиться. Со стороны стульев нужен свободный свес столешницы для коленей.'],
  ['oliva','Олива','island','Оливковая эмаль и дуб','Высокие шкафы собраны у боковой стены. Над рабочей зоной осталась одна длинная полка, а на острове есть место для завтрака и для совместной готовки.','Если планируете печь, предусмотрите рядом с островом розетку для миксера и секцию для противней.']
].map(([id,name,plan,material,about,tip])=>({id,name,plan,material,about,tip}));
const find = id => kitchens.find(k=>k.id===id);
const photo = k => `<img src="img/${k.id}.webp" alt="Кухня «${k.name}». ${k.material}" width="762" height="506">`;
const meta = k => plans[k.plan]+' · '+k.material;
const saveButton = k => `<button class="save" data-save="${k.id}"><svg aria-hidden="true"><use href="#heart"/></svg></button>`;
const dialog = $('dialog');
const menu = $('.menu');
function toggleMenu(show){
  menu.setAttribute('aria-expanded',show);
  $('#nav').classList.toggle('open',show);
}
menu.onclick=()=>toggleMenu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')){toggleMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header')) toggleMenu(false)});
matchMedia('(max-width:860px)').onchange=()=>toggleMenu(false);

let saved = new Set();
const storageKey='dom-kuhni.collection.v1';
try{saved=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]').filter(find))}catch{}
function refresh(){
  all('[data-save]').forEach(btn=>{
    const k=find(btn.dataset.save);
    btn.setAttribute('aria-pressed',saved.has(k.id));
    btn.setAttribute('aria-label','В избранное — '+k.name);
  });
  const badge=$('.favorites span');
  badge.hidden=!saved.size;
  badge.textContent=saved.size;
  $('#count').textContent='('+saved.size+')';
  $('.favorites').setAttribute('aria-label','Избранное, '+saved.size);
}
function catalog(filter){
  all('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.filter===filter));
  const models=kitchens.filter(k=>k.id!=='oliva'&&(filter==='all'||k.plan===filter));
  $('#grid').innerHTML=models.map(k=>`<article class="tile">
    <button class="view" data-view="${k.id}">${photo(k)}
      <span class="row"><span class="name">${k.name}</span></span>
      <span class="meta">${meta(k)}</span>
    </button>${saveButton(k)}</article>`).join('');
  refresh();
}
catalog('all');

function show(page,html){
  dialog.dataset.page=page;
  $('#content').innerHTML=html;
  refresh();
  if(!dialog.open)dialog.showModal();
  $('.close').focus({preventScroll:true});
  dialog.scrollTop=0;
}
function view(id,fromSaved){
  const k=find(id);
  show('model',`${photo(k)}<div class="paper">
    <div class="row"><h2 id="dialogTitle">${k.name}</h2>${saveButton(k)}</div>
    <p class="meta">${meta(k)}</p><p>${k.about}</p>
    <details><summary>Что проверить у себя дома</summary><p>${k.tip}</p></details>
    <div class="controls"><button class="btn dark" data-brief="${id}">Запрос на расчёт</button>
    ${fromSaved?'<button class="link" data-favorites>К подборке</button>':''}</div></div>`);
}
function favorites(){
  const cards=[...saved].map(id=>{
    const k=find(id);
    return `<div class="savedRow"><button data-view="${id}">${photo(k)}<span>${k.name}<small>${meta(k)}</small></span></button>${saveButton(k)}</div>`;
  }).join('');
  show('favorites',`<div class="paper"><h2 id="dialogTitle">Избранное</h2>
  ${cards||'<p>Отметьте сердцем кухни из каталога, чтобы сравнить планировки и материалы здесь.</p>'}
  <div class="controls">${cards?'<button class="btn dark" data-brief>Составить запрос</button>':''}
  <a class="link" href="#catalog" data-exit>К каталогу</a></div></div>`);
}

const styles={line:['Насыщенный винный','Светлый голубой'],corner:['Светлый дуб','Сливочная эмаль'],island:['Тёмный орех','Рельефный дуб','Оливковая эмаль']};
const habits=['Готовить вместе','Принимать гостей','Хранить запасы'];
const advice=['Разделите мойку и плиту свободной столешницей и предусмотрите второе место для нарезки. Так вы сможете готовить вдвоём, не пересекаясь.','Выделите ящик для сервировки ближе к столу. Гости смогут доставать приборы, пока вы заканчиваете готовить.','Добавьте выдвижные секции на всю глубину шкафа. Так даже у задней стенки будет видно, какие продукты остались.'];
let step=0, plan='corner', tone=0, habit=0, match=null;
const diagram=$('.drawing').innerHTML;
function quiz(moveFocus=false){
  const result=step===3;
  match=kitchens.filter(k=>k.plan===plan)[tone];
  $('.drawing').innerHTML=result?photo(match):diagram;
  if(!result){
    $('#wing').style.display=plan==='corner'?'':'none';
    $('#table').style.display=plan==='island'?'none':'';
    $('#isle').style.display=plan==='island'?'':'none';
  }
  const questions=['Как разместим кухню?','Какие фасады вам ближе?','Что для вас важнее всего?'];
  const labels=[Object.values(plans),styles[plan],habits][step];
  const active=[Object.keys(plans).indexOf(plan),tone,habit][step];
  const body=result?`<p>${match.about}</p><p>${advice[habit]}</p>`:
    `<div class="options">${labels.map((v,i)=>`<button class="option" data-opt="${i}" aria-pressed="${i===active}">${v}</button>`).join('')}</div>`;
  $('#steps').innerHTML=`<p class="kicker">${result?'По вашим ответам':'Подбор кухни · '+(step+1)+' из 3'}</p>
   <h2 tabindex="-1">${result?'Вам подойдёт «'+match.name+'»':questions[step]}</h2>${body}
   <div class="controls">
   ${result?`<button class="btn" data-brief="${match.id}" data-recommend>Составить запрос</button>`:`<button class="btn" data-next>${step===2?'Показать кухню':'Продолжить'}</button>`}
   ${step?'<button class="link" data-prev>Назад</button>':''}
   ${result?'<button class="link" data-restart>Сначала</button>':''}</div>`;
  if(moveFocus){
    $('#steps h2').focus({preventScroll:true});
    $('#quiz').scrollIntoView({block:'center'});
  }
}
quiz();
const fields={size:'',note:''};
function request(id,recommend){
  const chosen=id?[find(id)]:[...saved].map(find);
  show('request',`<form class="paper"><h2 id="dialogTitle">Запрос на расчёт</h2>
    <p>Дополните описание и передайте его мастеру удобным способом.</p>
    <label>Кухня<input name="model" placeholder="Например, угловая кухня" maxlength="260"></label>
    <label>Размеры комнаты<input name="size" maxlength="180" placeholder="Две стены 3 и 2 м, потолок 2,7 м"></label>
    <label>Пожелания<textarea name="note" rows="3" maxlength="1600" placeholder="Что нужно разместить, какую технику встроить"></textarea></label>
    <button class="btn dark">Подготовить текст</button></form>`);
  const form=$('form');
  form.elements.model.value=chosen.map(k=>'«'+k.name+'» ('+meta(k)+')').join(', ');
  form.elements.size.value=fields.size;
  form.elements.note.value=fields.note;
  form.oninput=()=>{fields.size=form.elements.size.value;fields.note=form.elements.note.value};
  form.onsubmit=e=>{
    e.preventDefault();
    const [model,size,note]=Array.from(new FormData(form).values(),s=>s.trim());
    const text=['Здравствуйте! Хочу узнать стоимость кухни на заказ.',model&&'Ориентир — '+model+'.',recommend&&'Для меня важно — '+habits[habit].toLowerCase()+'.',size&&'Размеры — '+size,note,'Что войдёт в стоимость и когда можно обсудить проект?'].filter(Boolean).join('\n');
    $('#summary')?.remove();
    form.hidden=true;
    const panel=document.createElement('div');
    panel.id='summary';
    panel.className='paper';
    panel.innerHTML=`<h2 id="ready">Текст для мастера</h2><p></p><div class="controls">
      <button class="btn dark" id="copy">Скопировать</button>
      ${navigator.share?'<button class="link" id="share">Поделиться</button>':''}
      <a class="link" download="Дом кухни — запрос.txt">Скачать</a>
      <button class="link" id="edit">Изменить</button></div><div role="status"></div>`;
    $('#content').append(panel);
    dialog.setAttribute('aria-labelledby','ready');
    $('#summary p').textContent=text;
    $('#summary a').href='data:text/plain;charset=utf-8,'+encodeURIComponent('\uFEFF'+text);
    $('#copy').focus({preventScroll:true});dialog.scrollTop=0;
    $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(text);panel.lastChild.textContent='Текст скопирован'}
      catch{window.getSelection().selectAllChildren($('#summary p'));panel.lastChild.textContent='Скопируйте выделенный текст вручную.'}
    };
    if($('#share')) $('#share').onclick=async()=>{
      try{await navigator.share({text})}catch(err){if(err.name!=='AbortError')panel.lastChild.textContent='Скопируйте текст и вставьте его в сообщение.'}
    };
    $('#edit').onclick=()=>{panel.remove();form.hidden=false;dialog.setAttribute('aria-labelledby','dialogTitle');form.elements.model.focus()};
  };
}
dialog.onclose=()=>dialog.setAttribute('aria-labelledby','dialogTitle');
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(!e.target.closest('.menu'))toggleMenu(false);
  if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }
  if(!b)return;
  const d=b.dataset;
  if(b.matches('.close,[data-exit]'))dialog.close();
  else if(d.filter)catalog(d.filter);
  else if(d.view)view(d.view,dialog.open&&dialog.dataset.page==='favorites');
  else if(d.save){
    saved.has(d.save)?saved.delete(d.save):saved.add(d.save);
    try{localStorage.setItem(storageKey,JSON.stringify([...saved]))}catch{}
    if(dialog.open&&dialog.dataset.page==='favorites')favorites();
    else refresh();
  } else if('favorites' in d)favorites();
  else if('brief' in d)request(d.brief,'recommend' in d);
  else if('quiz' in d || 'restart' in d){step=0;quiz(true)}
  else if('next' in d){step++;quiz(true)}
  else if('prev' in d){step--;quiz(true)}
  else if('opt' in d){
    const i=Number(d.opt);
    if(step===0){plan=Object.keys(plans)[i];tone=0}
    if(step===1)tone=i;
    if(step===2)habit=i;
    quiz();all('.option')[i].focus({preventScroll:true});
  }else if(d.detail){
    for(const tab of all('[data-detail]')){
      tab.setAttribute('aria-expanded',b===tab);
      $('#'+tab.dataset.detail+'-text').hidden=b!==tab;
    }
    $('#detailPhoto').src='img/'+d.detail+'.webp';
    $('#detailPhoto').alt=d.detail==='boards'?'Палитра фасадов и фурнитуры':'Ящик со столовыми приборами и дубовыми разделителями';
  }
});
