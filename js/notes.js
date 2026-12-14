// Regolazioni e note per esercizio, condivise tra atleta e coach.
// Tabella exercise_notes (client_id, exercise_id): settings = [{k:'Sedile',v:'4'}], rir, note.
(function(){
  const KINDS=['Sedile','Schienale','Altezza cavo','Leve / braccia','Supporto petto','Supporto gambe','Inclinazione panca','Presa','Posizione piedi'];
  const VALS={'Presa':['Stretta','Media','Larga','Prona','Supina','Neutra'],'Posizione piedi':['Alti','Medi','Bassi','Stretti','Larghi'],'Inclinazione panca':['0°','15°','30°','45°','60°','75°']};
  const QUICK=['Ottima sensazione','Troppo facile','Troppo pesante','Fastidio','Macchina occupata, ho cambiato','Tecnica da rivedere'];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css=`.xn-back{position:fixed;inset:0;background:rgb(0 0 0/.55);z-index:60;display:none;align-items:flex-end;justify-content:center}
.xn-back.on{display:flex}@media(min-width:700px){.xn-back{align-items:center}}
.xn{background:var(--card,#1b1b1d);color:var(--ink,#f2f0eb);width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom,0px));display:grid;gap:12px;box-shadow:0 -10px 40px rgb(0 0 0/.4)}
@media(min-width:700px){.xn{border-radius:16px}}
.xn h3{margin:0;font:700 24px/1.1 'Barlow Condensed',system-ui,sans-serif}
.xn .xs{color:var(--mute,#9a9a9f);font-size:13px;margin:0}
.xn .xl{font-weight:700;font-size:13px;color:var(--mute,#9a9a9f);text-transform:uppercase;letter-spacing:.05em;margin-top:4px}
.xn .xrow{display:grid;grid-template-columns:minmax(0,1fr) auto 32px;gap:8px;align-items:center;background:var(--card2,#242427);border-radius:12px;padding:8px 8px 8px 12px}
.xn .xrow b{font-size:15px}
.xn .xst{display:flex;align-items:center;gap:2px}
.xn .xst button{min-width:40px;min-height:40px;border-radius:10px;border:1px solid var(--line,#333);background:transparent;color:inherit;font-size:20px;padding:0}
.xn .xst output{min-width:58px;text-align:center;font:700 20px 'Barlow Condensed',system-ui,sans-serif}
.xn .xdel{border:0;background:none;color:var(--mute,#9a9a9f);font-size:18px;min-height:40px;padding:0}
.xn .xchips{display:flex;flex-wrap:wrap;gap:6px}
.xn .xchips button{border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:999px;padding:8px 12px;min-height:38px;font-size:14px}
.xn .xchips button[aria-pressed=true]{background:var(--acc,#ff5a3d);border-color:var(--acc,#ff5a3d);color:#fff}
.xn textarea{width:100%;min-height:80px;font:inherit;font-size:16px;padding:10px;border-radius:10px;border:1px solid var(--line,#333);background:var(--bg,#0f0f10);color:inherit;box-sizing:border-box}
.xn .xacts{display:flex;gap:8px;justify-content:flex-end}
.xn .xacts button{min-height:46px;padding:0 18px;border-radius:12px;border:1px solid var(--line,#333);background:transparent;color:inherit;font-weight:600}
.xn .xacts .xok{background:var(--acc,#ff5a3d);border-color:var(--acc,#ff5a3d);color:#fff}
.xn .xwho{font-size:12px;color:var(--mute,#9a9a9f)}
.xnchip{display:inline-flex;gap:4px;align-items:baseline;border-radius:999px;padding:3px 9px;font-size:12px;background:var(--card2,#242427);margin:2px 4px 0 0;color:var(--ink,inherit)}
.xnchip i{font-style:normal;color:var(--mute,#9a9a9f)}
.xnchip.add{color:var(--acc,#ff5a3d);background:transparent;border:1px dashed var(--acc,#ff5a3d)}`;
  let st=null;
  (function(){const s=document.createElement('style');s.textContent=css;(document.head||document.documentElement).appendChild(s)})();
  function ensure(){if(document.getElementById('xnBack'))return;
    const d=document.createElement('div');d.id='xnBack';d.className='xn-back';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="xn" id="xnBox"></div>';document.body.appendChild(d);
    d.addEventListener('click',e=>{if(e.target===d)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&d.classList.contains('on'))close()})}
  function close(){const d=document.getElementById('xnBack');if(d)d.classList.remove('on')}
  function step(v,dir,kind){const list=VALS[kind];if(list){let i=list.indexOf(v);i=i<0?(dir>0?0:list.length-1):Math.max(0,Math.min(list.length-1,i+dir));return list[i]}
    let n=parseFloat(String(v).replace(',','.'));if(isNaN(n))n=dir>0?0:1;n=Math.max(0,Math.round((n+dir*1)*10)/10);return String(n)}
  function render(){const b=document.getElementById('xnBox');const used=st.settings.map(s=>s.k);
    b.innerHTML=`<h3>${esc(st.name)}</h3><p class="xs">Regolazioni e note di questo esercizio: valgono per tutte le sedute${st.coach?'. Le vede anche il cliente.':' e le vede anche il tuo coach.'}</p>
    <div class="xl">Regolazioni</div>
    ${st.settings.map((s,i)=>`<div class="xrow"><b>${esc(s.k)}</b><div class="xst"><button data-x="dn" data-i="${i}" aria-label="Diminuisci ${esc(s.k)}">−</button><output>${esc(s.v||'–')}</output><button data-x="up" data-i="${i}" aria-label="Aumenta ${esc(s.k)}">+</button></div><button class="xdel" data-x="rm" data-i="${i}" aria-label="Togli ${esc(s.k)}">✕</button></div>`).join('')}
    <div class="xchips">${KINDS.filter(k=>!used.includes(k)).map(k=>`<button data-x="add" data-k="${esc(k)}">+ ${esc(k)}</button>`).join('')}</div>
    <div class="xl">Ripetizioni di riserva (RIR) obiettivo</div>
    <div class="xchips">${['0','1','2','3','4'].map(r=>`<button data-x="rir" data-r="${r}" aria-pressed="${st.rir===r}">${r==='0'?'0 · cedimento':r}</button>`).join('')}</div>
    <div class="xl">Note</div>
    <div class="xchips">${QUICK.map(q=>`<button data-x="q" data-q="${esc(q)}" aria-pressed="${(st.note||'').includes(q)}">${esc(q)}</button>`).join('')}</div>
    <textarea id="xnNote" placeholder="Altro? (facoltativo)">${esc(st.note||'')}</textarea>
    ${st.who?`<div class="xwho">Ultima modifica: ${esc(st.who)}</div>`:''}
    <div class="xacts"><button data-x="no">Annulla</button><button class="xok" data-x="ok">Salva</button></div>`;
    b.querySelector('#xnNote').oninput=e=>{st.note=e.target.value.slice(0,800)}}
  async function save(){const row={client_id:st.cid,exercise_id:st.eid,exercise_name:st.name,settings:st.settings.filter(s=>s.v!==''),rir:st.rir||null,note:(st.note||'').trim()||null,updated_at:new Date().toISOString(),updated_by:st.coach?'coach':'atleta'};
    const r=await st.sb.from('exercise_notes').upsert(row,{onConflict:'client_id,exercise_id'});if(r.error){alert('Non riesco a salvare: '+r.error.message);return}
    close();st.onSave&&st.onSave(row)}
  document.addEventListener('click',e=>{const t=e.target.closest('#xnBox [data-x]');if(!t)return;const x=t.dataset.x,i=+t.dataset.i;
    if(x==='up'||x==='dn'){const s=st.settings[i];s.v=step(s.v,x==='up'?1:-1,s.k);render()}
    else if(x==='rm'){st.settings.splice(i,1);render()}
    else if(x==='add'){const k=t.dataset.k;st.settings.push({k,v:VALS[k]?VALS[k][Math.floor(VALS[k].length/2)]:'1'});render()}
    else if(x==='rir'){st.rir=st.rir===t.dataset.r?'':t.dataset.r;render()}
    else if(x==='q'){const q=t.dataset.q;let n=st.note||'';n=n.includes(q)?n.replace(q,'').replace(/^[\s·]+|[\s·]+$/g,'').replace(/\s*·\s*·\s*/g,' · '):(n.trim()?n.trim()+' · ':'')+q;st.note=n;render()}
    else if(x==='no')close();else if(x==='ok')save()});
  window.XN={
    open(o){ensure();const n=o.current||{};st={sb:o.sb,cid:o.clientId,eid:o.exerciseId,name:o.name,coach:!!o.coach,onSave:o.onSave,settings:(n.settings||[]).map(s=>({k:s.k,v:String(s.v)})),rir:n.rir||'',note:n.note||'',who:n.updated_at?((n.updated_by==='coach'?'coach':'atleta')+' · '+new Date(n.updated_at).toLocaleDateString('it-IT',{day:'numeric',month:'short'})):''};
      render();document.getElementById('xnBack').classList.add('on');setTimeout(()=>{const f=document.querySelector('#xnBox button');f&&f.focus()},30)},
    chips(n){if(!n||(!(n.settings||[]).length&&!n.rir&&!n.note))return '<span class="xnchip add">⚙ Regolazioni e note</span>';
      return (n.settings||[]).map(s=>`<span class="xnchip"><i>${esc(s.k)}</i>${esc(s.v)}</span>`).join('')+(n.rir?`<span class="xnchip"><i>RIR</i>${esc(n.rir)}</span>`:'')+(n.note?`<span class="xnchip">📝 ${esc(n.note.length>60?n.note.slice(0,58)+'…':n.note)}</span>`:'')},
    async load(sb,cid){const r=await sb.from('exercise_notes').select('*').eq('client_id',cid);const m={};(r.data||[]).forEach(x=>m[x.exercise_id]=x);return m}
  };
})();
