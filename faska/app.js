'use strict';

const $ = selector => document.querySelector(selector);
const nav = $('#nav');
const burger = $('.burger');
function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
matchMedia('(max-width:800px)').addEventListener('change', () => setMenu(false));

const scenes = [
  ['Кухня', 'Орех и травертин', 'У острова две стороны. Со стороны мойки — рабочая поверхность, у окна — место для завтрака вдвоём. Высокие шкафы слева скрывают запасы, а рельефная полоса над фасадами закрывает пространство до потолка.'],
  ['Кухня', 'Светлый дуб', 'Пеналы из дуба занимают боковую стену. Вдоль рабочей поверхности проходит узкая открытая полка для чашек и специй. Матовые фасады подобраны в тон камня.'],
  ['Гардеробная', 'Орех и стекло', 'В центре — секция для одежды на плечиках. По бокам — полки с отдельной подсветкой. Раздвижные стеклянные двери оставляют место для банкетки в проходе.'],
  ['Библиотека', 'Домашняя библиотека', 'Высоту полок подбираем по книгам, от карманных изданий до больших альбомов. В нижнем ряду за глухими фасадами остаётся место для документов и техники.']
];
const items = [...document.querySelectorAll('[data-project]')];
const project = $('#project');
const form = $('#request');
let index = 0;
let selectedScene;

function showScene(number) {
  index = (number + scenes.length) % scenes.length;
  const image = index ? items[index].querySelector('img') : $('.hero-image');
  $('#photo').src = image.src;
  $('#photo').alt = image.alt;
  $('#title').textContent = scenes[index][1];
  $('#description').textContent = scenes[index][2];
  project.scrollTop = 0;
}
items.forEach(item => {
  item.onclick = () => {
    showScene(Number(item.dataset.project));
    project.showModal();
  };
});
$('.pages button:first-child').onclick = () => showScene(index-1);
$('.pages button:last-child').onclick = () => showScene(index+1);
project.onkeydown = event => {
  if (event.key === 'ArrowRight') showScene(index+1);
  if (event.key === 'ArrowLeft') showScene(index-1);
};
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };
});
const choice = document.createElement('p');
choice.hidden = true;
$('fieldset').append(choice);
function setExample(scene) {
  selectedScene = scene;
  choice.hidden = !scene;
  choice.textContent = scene ? 'Ориентир — «' + scene[1] + '»' : '';
}
$('#choose').onclick = () => {
  form.elements.type.value = scenes[index][0];
  setExample(scenes[index]);
  project.close();
};
$('fieldset').onchange = () => setExample(null);

const result = $('#result');
const statusLine = $('#status');
const share = $('#share');
const copy = $('#copy');
share.hidden = !navigator.share;
const heading = 'Фаска — бриф для мастера';
let brief = '';
let downloadUrl;
form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  brief = [heading, '', data.get('type'),
    ...(selectedScene ? [choice.textContent] : []),
    'Размеры — ' + (data.get('size').trim() || 'уточним на замере'),
    '', 'Пожелания', data.get('notes').trim() || 'Обсудить планировку и подобрать материалы вместе с мастером.'
  ].join('\n');
  $('#text').textContent = brief.slice(heading.length + 2);
  downloadUrl = URL.createObjectURL(new Blob(['\uFEFF', brief], {type:'text/plain;charset=utf-8'}));
  $('#download').href = downloadUrl;
  statusLine.textContent = '';
  result.showModal();
};
result.onclose = () => URL.revokeObjectURL(downloadUrl);
$('#edit').onclick = () => result.close();
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(brief);
    statusLine.textContent = 'Бриф скопирован';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#text'));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    statusLine.textContent = 'Браузер ограничил доступ к буферу. Скопируйте выделенный текст вручную.';
  }
};
share.onclick = async () => {
  try {
    await navigator.share({ title: heading, text: brief });
  } catch (error) {
    if (error.name !== 'AbortError') statusLine.textContent = 'Не удалось открыть меню. Скопируйте бриф или скачайте файл.';
  }
};
