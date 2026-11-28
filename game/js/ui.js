const $ = id => document.getElementById(id);
const RECORD_KEY = 'khinkali-storm.personal-best';
export class UI {
  constructor(){this.best=0;try{const value=Number(localStorage.getItem(RECORD_KEY));if(Number.isFinite(value)&&value>0)this.best=value;}catch{/* storage unavailable */}}
  bind(actions){
    $('start-form').addEventListener('submit',e=>{e.preventDefault();const input=$('player-name');const name=input.value.trim();if(!name){input.setCustomValidity('შეიყვანე სახელი');input.reportValidity();return;}actions.start(name);});
    $('player-name').addEventListener('input',e=>e.target.setCustomValidity(''));
    $('restart').addEventListener('click',actions.restart);$('back-menu').addEventListener('click',actions.menu);$('pause').addEventListener('click',actions.pause);$('resume').addEventListener('click',actions.pause);
  }
  show(screen){for(const id of ['menu','play','over'])$(id).hidden=id!==screen;$('personal-best').textContent=String(this.best);if(screen==='play')$('canvas').scrollIntoView({block:'nearest'});}
  update(state,multiplier){$('score').textContent=state.score;$('lives').textContent=Array.from({length:3},(_,i)=>i<state.lives?'♥':'♡').join(' ');$('lives').setAttribute('aria-label',`${state.lives} სიცოცხლე`);$('level').textContent=state.level;$('combo').textContent=`COMBO ×${multiplier}`;$('slow-status').textContent=state.slow>0?`SLOW ${Math.ceil(state.slow)}s`:'';}
  setPaused(paused){$('pause-overlay').hidden=!paused;$('pause').textContent=paused?'▶ გაგრძელება':'Ⅱ პაუზა';}
  finish(name,score){const record=score>this.best;if(record){this.best=score;try{localStorage.setItem(RECORD_KEY,String(score));}catch{/* storage unavailable */}}$('final-score').textContent=score;$('record-message').textContent=record?'ახალი პირადი რეკორდი!':`პირადი რეკორდი: ${this.best}`;this.show('over');}
}
