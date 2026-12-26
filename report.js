'use strict';
const $=id=>document.getElementById(id);
const fmt=(n,precision=1)=>n.toLocaleString('ru-RU',{maximumFractionDigits:precision});
function group(id,init,change) {
  const buttons=[...$(id).querySelectorAll('button')];
  function select(index){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    change(index);
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  select(init);
  return select;
}
const bars=$('bars');
bars.innerHTML=months.map(({name,warm,hot})=>`<button class="pair" aria-label="${name}, тёплых контактов ${warm}, горячих заявок ${hot}">
<span><i style="height:${warm/2}%"><b>${warm}</b></i><i style="height:${hot/2}%"><b>${hot}</b></i></span>${name}</button>`).join('');
const chooseMonth=group('months',2,i=>{
  for(const [j,b] of [...bars.children].entries())b.setAttribute('aria-pressed',String(j===i));
  const m=months[i];
  $('daily').innerHTML=['warm','hot'].map((k,j)=>{
    const growth=i?'+'+fmt(100*(m[k]/months[i-1][k]-1))+'% к '+(i===1?'июню':'июлю'):'Начало периода';
    return `<div><span>${j?'Горячие заявки':'Тёплые контакты'}</span><b>${m[k]}</b><small>${growth}</small></div>`;
  }).join('');
  $('relation').textContent=m.name+' · На одну горячую заявку приходится около '+fmt(m.warm/m.hot)+' тёплого контакта.';
});
[...bars.children].forEach((b,i)=>b.onclick=()=>chooseMonth(i));

group('types',1,i=>{
  const values=funnels[i],labels=[i?'Горячие заявки':'Тёплые контакты','Начали диалог','Оформили заказ или внесли деньги','Оплатили полностью за 14 дней'];
  $('steps').innerHTML=values.map((n,j)=>`<div class="stage"><div>${labels[j]} <b>${n}</b></div><div class="track"><i style="width:${n}%"></i></div></div>`).join('');
  $('conversion').innerHTML=values[3]+'% <span>полных оплат за 14 дней</span>';
  $('loss').textContent=i?'Из 100 горячих заявок 82 доходят до диалога, 61 — до заказа или взноса, 43 — до полной оплаты.':'Самое большое снижение — от диалога до заказа. Из 64 вступивших в разговор лишь 18 оформили заказ или внесли деньги.';
});
const input=$('count');
let days=5;
function calculate(value){
  input.value=value;
  const n=+input.value;
  const x=scenario(n,days);
  $('minus').disabled=n===+input.min;
  $('plus').disabled=n===+input.max;
  input.style.setProperty('--pos',(n-input.min)/(input.max-input.min)*100+'%');
  $('num').value=n;
  $('status').textContent=x.state;
  $('status').dataset.level=n<7?'low':n>7?'high':'ok';
  $('metrics').innerHTML=[
    ['Нагрузка на человека',fmt(x.load,2)+' ч'],
    ['Мощность смены',x.capacity+' ч'],
    ['Загрузка',fmt(x.utilization)+'%'],
    [x.spare<0?'Не хватает':'Свободно',Math.abs(x.spare)+' ч']
  ].map(([label,v])=>`<div>${label}<b>${v}</b></div>`).join('');
  $('roster').innerHTML=`<div><b>${x.employees}</b>Базовый штат</div><div><b>${x.withCover}</b>С резервом +2</div>`;
  $('formula').textContent=n+' × 7 дней = '+n*7+' смен в неделю. Делим на '+days+' и округляем вверх.'+(n<7?' Такой смены недостаточно даже при полном составе.':n===7?' Один свободный час — минимальный запас.':' В смене есть запас сверх минимума.');
  $('choice').textContent='Ваш расчёт при '+days+' сменах в неделю — '+n+' в день, '+x.employees+' в штате, '+x.withCover+' с резервом. '+x.state+' по часам в обычный день.';
}
group('schedule',0,i=>{days=i+5;calculate(input.value)});
input.oninput=()=>calculate(input.value);
$('minus').onclick=()=>calculate(+input.value-1);
$('plus').onclick=()=>calculate(+input.value+1);
$('reset').onclick=()=>calculate(7);
const modal=document.querySelector('dialog');
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{menu(false);modal.showModal();modal.scrollTop=0;});
$('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}};
function menu(open){
  $('menu').setAttribute('aria-expanded',String(open));
  $('nav').classList.toggle('open',open);
}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const navLinks=[...$('nav').querySelectorAll('a')];
function highlight(){
  const active=navLinks.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=145).pop()||navLinks[0];
  navLinks.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();
