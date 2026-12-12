'use client';
import {useEffect,useRef} from 'react';
import screens from '../../data/screens.json';

const markup=screens.map(screen=>({__html:screen}));
const tabs=['Today','Streaks','Focus','Insights'];
const months=['Oct','Nov','Dec','Jan','Feb','Mar'];
const days=['M','T','W','T','F','S','S'];

export default function Phone({mode,onMode,checked,setChecked,session}){
 const view=useRef(null);
 const {remaining,total,running,period,setPeriod,toggleTimer,resetTimer,addTime}=session;
 useEffect(()=>{
   const root=view.current;
   const count=Object.values(checked).filter(Boolean).length;
   const monthly=period==='month';
   const values={
     done:count+' of 6 done',percentage:Math.round(count*100/6)+'%',
     streak:count===6?'215':'214','next-streak':count===6?'216':'215',
     time:Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'),
     duration:'of '+Math.round(total/60)+' minutes',range:monthly?'Last 6 months':'March 6 – 12',
     rate:monthly?'79%':'87%',delta:monthly?'+31% since October':'+12% vs last week'
   };
   root.querySelectorAll('[data-value]').forEach(el=>{
     if(el.dataset.value==='streak'&&el.querySelector('svg'))el.replaceChildren(el.querySelector('svg'),values.streak);
     else el.textContent=values[el.dataset.value];
   });
   if(mode===0){
     const bars=root.querySelector('[data-value="done"]').parentElement.nextElementSibling.children;
     [...bars].forEach((bar,i)=>bar.style.backgroundColor=i<count?'var(--brand)':'var(--border)');
     root.querySelectorAll('button[data-action]').forEach(b=>{
       const name=b.dataset.action,on=checked[name];
       b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',name+': '+(on?'done':'not done'));
       const circle=b.lastElementChild;
       circle.style.backgroundColor=on?'var(--brand)':'transparent';
       circle.style.borderColor=on?'var(--brand)':'var(--border)';
       circle.firstElementChild.style.opacity=on?'1':'0';circle.firstElementChild.style.scale=on?'1':'.75';
       b.children[1].firstElementChild.style.textDecoration=on?'line-through':'none';
     });
   }
   if(mode===2){
     const b=root.querySelector('[data-action="Start"]');
     b.setAttribute('aria-label',running?'Pause':'Start');
     b.firstElementChild.style.display=running?'none':'';
     b.classList.toggle('timer-running',running);
     const ring=root.querySelector('circle[stroke-dasharray]');
     if(ring)ring.setAttribute('stroke-dashoffset',Number(ring.getAttribute('stroke-dasharray'))*(remaining/total));
   }
   if(mode===3){
     const labels=monthly?months:days;
     const heights=monthly?[.48,.56,.61,.72,.8,.87]:[.55,.7,.62,.85,.78,.94,.88];
     const chart=root.querySelector('[class*="h-[118px]"]');
     [...chart.children].forEach((row,i)=>{
       row.style.display=i<labels.length?'':'none';if(i>=labels.length)return;
       row.lastElementChild.textContent=labels[i];
       row.firstElementChild.style.height=96*heights[i]+'px';
       row.firstElementChild.style.backgroundColor=i===labels.length-1?'var(--brand)':'color-mix(in srgb,var(--brand) 25%,transparent)';
     });
     root.querySelectorAll('[role="tab"]').forEach(b=>{const active=b.textContent===period;b.setAttribute('aria-selected',String(active));b.style.backgroundColor=active?'var(--card)':'transparent'});
   }
   root.querySelectorAll('button').forEach(b=>{b.tabIndex=0});
 },[mode,checked,remaining,total,running,period]);
 function click(e){
   const b=e.target.closest('button');if(!b)return;
   const name=b.dataset.action,text=b.textContent.trim();
   if(tabs.includes(text))return onMode(tabs.indexOf(text));
   if(Object.hasOwn(checked,name))return setChecked(old=>({...old,[name]:!old[name]}));
   if(name==='Start')toggleTimer();
   if(name==='Stop and reset')resetTimer();
   if(name==='Add 5 minutes')addTime();
   if(text==='week'||text==='month')setPeriod(text);
 }
 return <div className="habit-phone"><div className="habit-screen" ref={view} onClick={click} key={mode} dangerouslySetInnerHTML={markup[mode]}/></div>;
}
