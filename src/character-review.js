import {CharacterPresenter} from './character.js';
import {CHARACTER_STATES,CHARACTER_DESIGNS} from './character-design.js';
import {CHARACTER_EVENTS} from './character-state.js';
const presenter=new CharacterPresenter();const stage=document.querySelector('#review-stage');presenter.mount(stage);
const labels={idle:'通常',greeting:'挨拶',happy:'よろこび',discover:'発見',thinking:'確認中',rest:'休息',syncing:'同期中',error:'通信エラー'};
document.querySelector('#state-controls').innerHTML=CHARACTER_STATES.map(s=>`<button data-state="${s}" aria-pressed="${s==='idle'}">${s} · ${labels[s]}</button>`).join('');
document.querySelector('#state-grid').innerHTML=CHARACTER_STATES.map(s=>`<article class="state-tile"><img src="./assets/characters/${s}.webp" width="1254" height="1254" alt="こより：${CHARACTER_DESIGNS[s].label}"><h2>${s} · ${labels[s]}</h2><p>${CHARACTER_DESIGNS[s].label}</p></article>`).join('');
const caption=document.querySelector('#state-caption');caption.textContent='idle · '+CHARACTER_DESIGNS.idle.label;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.state){const state=b.dataset.state;const event=Object.entries(CHARACTER_EVENTS).find(([,s])=>s===state)[0];presenter.send(event);document.querySelectorAll('[data-state]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.state===state)));caption.textContent=state+' · '+CHARACTER_DESIGNS[state].label;}if(b.dataset.background){stage.dataset.background=b.dataset.background;document.querySelectorAll('button[data-background]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))}if(b.id==='motion'){const paused=stage.dataset.paused!=='true';stage.dataset.paused=String(paused);b.setAttribute('aria-pressed',String(paused));b.textContent=paused?'動きを再開':'動きを止める'}});
