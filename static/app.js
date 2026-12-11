(() => {
  const KEY = 'habitflow:v1';
  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const localDate = (date = new Date()) => { const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0'); return `${y}-${m}-${d}`; };
  const today = localDate();
  const shiftDate = (date, amount) => { const value = new Date(`${date}T12:00:00`); value.setDate(value.getDate()+amount); return localDate(value); };
  const dateLabel = new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date(`${today}T12:00:00`));
  const seed = [
    {id:'seed-water',name:'Drink a glass of water',emoji:'💧',done:[]},
    {id:'seed-read',name:'Read for 10 minutes',emoji:'📚',done:[]},
    {id:'seed-stretch',name:'Take a mindful stretch',emoji:'🧘',done:[]}
  ];
  let habits;
  try { const parsed=JSON.parse(localStorage.getItem(KEY)); habits=Array.isArray(parsed)?parsed:seed; }
  catch { habits=seed; }
  let chosenEmoji='🌱', toastTimer;
  const save=()=>localStorage.setItem(KEY,JSON.stringify(habits));
  const streakFor=(habit)=>{ const days=new Set(habit.done||[]); let date=days.has(today)?today:shiftDate(today,-1),n=0; while(days.has(date)&&n<3660){n++;date=shiftDate(date,-1)} return n; };
  const notify=(message)=>{const el=$('#toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)};
  const renderHome=()=>{
    const list=$('#habit-list'); if(!list)return;
    $('#top-date').textContent=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(new Date(`${today}T12:00:00`));
    $('#full-date').textContent=dateLabel;
    const doneCount=habits.filter(h=>(h.done||[]).includes(today)).length;
    const pct=habits.length?Math.round(doneCount/habits.length*100):0;
    $('#progress-number').textContent=pct; $('#progress-fill').style.width=`${pct}%`;
    $('#habit-total').textContent=habits.length; $('#count-pill').textContent=habits.length;
    $('#best-streak').textContent=Math.max(0,...habits.map(streakFor));
    $('#progress-caption').textContent=habits.length?(pct===100?'You showed up for every habit today. Beautiful.':`${doneCount} of ${habits.length} habits complete. Keep your rhythm.`):'A fresh start. Pick one small win.';
    $('#empty-state').hidden=habits.length>0; list.hidden=habits.length===0;
    list.innerHTML=habits.map(h=>{const checked=(h.done||[]).includes(today);return `<article class="habit-row ${checked?'is-done':''}" data-id="${esc(h.id)}"><button class="check-button" data-action="toggle" aria-label="${checked?'Mark incomplete':'Mark complete'}: ${esc(h.name)}" aria-pressed="${checked}">${checked?'✓':''}</button><span class="habit-emoji">${esc(h.emoji)}</span><div class="habit-info"><strong>${esc(h.name)}</strong><small>${streakFor(h)>0?`<span class="streak-flame">✳</span> ${streakFor(h)} day${streakFor(h)===1?'':'s'} in a row`:'A new habit starts today'}</small></div><button class="delete-button" data-action="delete" aria-label="Delete ${esc(h.name)}" title="Delete habit">×</button></article>`}).join('');
  };
  const renderInsights=()=>{
    if(!$('#week-chart'))return;
    $('#habit-total').textContent=habits.length; $('#best-streak').textContent=Math.max(0,...habits.map(streakFor));
    const days=Array.from({length:7},(_,i)=>shiftDate(today,i-6));
    const counts=days.map(d=>habits.filter(h=>(h.done||[]).includes(d)).length);
    $('#week-completions').textContent=counts.reduce((a,b)=>a+b,0);
    const max=Math.max(1,habits.length,...counts);
    $('#week-chart').innerHTML=days.map((d,i)=>{const height=counts[i]?Math.max(9,counts[i]/max*100):4;const label=new Intl.DateTimeFormat(undefined,{weekday:'short'}).format(new Date(`${d}T12:00:00`));return `<div class="chart-column"><span class="bar-value">${counts[i]||''}</span><div class="bar-track"><div class="bar-fill ${d===today?'today-bar':''}" style="height:${height}%" title="${counts[i]} completion${counts[i]===1?'':'s'}"></div></div><span class="bar-label ${d===today?'today-label':''}">${label}</span></div>`}).join('');
    $('#insight-empty').hidden=habits.length>0; $('#streak-list').hidden=habits.length===0;
    $('#streak-list').innerHTML=habits.map(h=>`<div class="streak-row"><span class="habit-emoji">${esc(h.emoji)}</span><strong>${esc(h.name)}</strong><span class="streak-count">✳ ${streakFor(h)} day${streakFor(h)===1?'':'s'}</span><span class="week-dots">${days.map(d=>`<i class="${(h.done||[]).includes(d)?'filled':''}" title="${d}"></i>`).join('')}</span></div>`).join('');
  };
  renderHome();renderInsights();
  const dialog=$('#habit-dialog');
  const open=()=>{if(dialog){dialog.showModal();$('#habit-name').focus()}};
  $('#open-add')?.addEventListener('click',open); $('#empty-add')?.addEventListener('click',open);
  $('#close-dialog')?.addEventListener('click',()=>dialog.close());
  $('#emoji-picker')?.addEventListener('click',(event)=>{const button=event.target.closest('[data-emoji]');if(!button)return;chosenEmoji=button.dataset.emoji;document.querySelectorAll('.emoji-option').forEach(el=>el.classList.toggle('selected',el===button))});
  $('#habit-form')?.addEventListener('submit',(event)=>{event.preventDefault();const input=$('#habit-name'),name=input.value.trim();if(!name)return;habits.push({id:crypto.randomUUID(),name,emoji:chosenEmoji,done:[]});save();renderHome();renderInsights();input.value='';chosenEmoji='🌱';document.querySelectorAll('.emoji-option').forEach((el,i)=>el.classList.toggle('selected',i===0));dialog.close();notify('Your new habit is on the list.')});
  $('#habit-list')?.addEventListener('click',(event)=>{const button=event.target.closest('[data-action]');if(!button)return;const row=button.closest('[data-id]'),habit=habits.find(h=>h.id===row.dataset.id);if(!habit)return;if(button.dataset.action==='toggle'){const done=new Set(habit.done||[]);done.has(today)?done.delete(today):done.add(today);habit.done=[...done];save();renderHome();renderInsights();if(done.has(today))notify('Nice work. That counts.')}else if(button.dataset.action==='delete'){habits=habits.filter(h=>h.id!==habit.id);save();renderHome();renderInsights();notify('Habit removed.')}});
})();
