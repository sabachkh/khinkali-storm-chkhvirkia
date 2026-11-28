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

// Feature branch: independent leaderboard integration. All failures remain outside game logic.
export class LeaderboardUI extends UI {
  constructor(api){super();this.api=api;this.screen='menu';this.refreshId=0;this.roundId=0;this.submitting=false;this.setStatus('pending');setInterval(()=>{if(!this.submitting)this.refresh();},5000);}
  show(screen){super.show(screen);this.screen=screen;if(screen==='play'){this.roundId++;this.submitting=false;$('submission-message').hidden=true;}if(screen!=='over')this.refresh();}
  setStatus(status){const el=$('service-status');el.hidden=false;el.className=`status ${status}`;el.setAttribute('role','status');el.textContent=status==='online'?'ლიდერბორდი: ონლაინ':status==='offline'?'ლიდერბორდი: ოფლაინ':'ლიდერბორდი: მოწმდება';}
  renderRanking(rows){for(const id of ['menu-leaderboard','over-leaderboard']){const root=$(id);root.hidden=false;root.replaceChildren();const title=document.createElement('h3');title.textContent='TOP 10 / საუკეთესო მოთამაშეები';root.append(title);
    if(!rows||!rows.length){const p=document.createElement('p');p.textContent=rows?'ჯერ შედეგები არ არის. იყავი პირველი!':'ლიდერბორდი დროებით მიუწვდომელია';root.append(p);continue;}
    const table=document.createElement('table');const head=table.createTHead().insertRow();for(const text of ['#','მოთამაშე','ქულა']){const th=document.createElement('th');th.scope='col';th.textContent=text;head.append(th);}const body=table.createTBody();rows.slice(0,10).forEach((row,i)=>{const tr=body.insertRow();for(const value of [i+1,row.name,row.score])tr.insertCell().textContent=String(value);});root.append(table);
  }}
  async refresh(){const id=++this.refreshId;try{if(!await this.api.health())throw new Error('Health check failed');const rows=this.screen==='play'?null:await this.api.scores();if(id!==this.refreshId)return;this.setStatus('online');if(rows)this.renderRanking(rows);}catch{if(id!==this.refreshId)return;this.setStatus('offline');this.renderRanking(null);}}
  finish(name,score){super.finish(name,score);const round=this.roundId;this.submitting=true;const message=$('submission-message');message.hidden=false;message.textContent='შედეგი იგზავნება…';this.save(name,score,round);}
  async save(name,score,round){let saved=false;try{await this.api.submit(name,score);saved=true;}catch{/* independent service may be down */}if(round!==this.roundId)return;this.submitting=false;const message=$('submission-message');message.textContent=saved?'შედეგი შენახულია.':'შედეგი ვერ გაიგზავნა; პირადი რეკორდი შენარჩუნებულია.';await this.refresh();}
}
