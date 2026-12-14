// Resoconto settimanale per la pagina coach: progressi (peso, ripetizioni, serie),
// grafici gruppo per gruppo ed esercizio per esercizio.
(function(){
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const kg=v=>(Math.round(v*10)/10).toLocaleString('it-IT');
  const e1=(w,r)=>w>0&&r>0?w*(1+r/30):0;
  const DAY=864e5;
  const monday=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
  const fmtW=s=>{const e=new Date(+s+6*DAY);const o={day:'numeric',month:'short'};return s.getMonth()===e.getMonth()?`${s.getDate()}–${e.toLocaleDateString('it-IT',o)}`:`${s.toLocaleDateString('it-IT',o)} – ${e.toLocaleDateString('it-IT',o)}`};
  const cap=s=>{s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):'Altro'};
  const pct=(a,b)=>b?Math.round((a-b)/b*100):null;
  const sign=n=>n>0?'+'+n:String(n);

  function stats(logs){if(!logs.length)return null;let maxKg=0;logs.forEach(l=>{if(+l.kg>maxKg)maxKg=+l.kg});
    const atMax=logs.filter(l=>+l.kg===maxKg);return{sets:logs.length,maxKg,repsAtMax:Math.max(...atMax.map(l=>+l.reps||0)),e1:Math.max(...logs.map(l=>e1(+l.kg,+l.reps))),vol:logs.reduce((a,l)=>a+(+l.kg||0)*(+l.reps||0),0),reps:logs.reduce((a,l)=>a+(+l.reps||0),0)}}

  // --- grafici SVG ---
  function bars(vals,cur,label){const W=168,H=62,T=12,n=vals.length,mx=Math.max(1,...vals.map(v=>v.v));const bw=(W-(n-1)*4)/n;
    return `<svg class="rp-bars" viewBox="0 0 ${W} ${H+14}" width="100%" role="img" aria-label="${esc(label)}">${vals.map((v,i)=>{const h=Math.max(v.v?3:1,Math.round((H-T-2)*v.v/mx));const x=i*(bw+4);
      return `<rect x="${x.toFixed(1)}" y="${H-h}" width="${bw.toFixed(1)}" height="${h}" rx="2" class="${i===cur?'on':''}"><title>${esc(v.l)}: ${v.v} serie</title></rect>${i===cur?`<text x="${(x+bw/2).toFixed(1)}" y="${H-h-3}" text-anchor="middle">${v.v}</text>`:''}`}).join('')}
      <line x1="0" x2="${W}" y1="${H+.5}" y2="${H+.5}" class="ax"/><text x="0" y="${H+12}" class="lb">${esc(vals[0].l)}</text><text x="${W}" y="${H+12}" text-anchor="end" class="lb">${esc(vals[n-1].l)}</text></svg>`}
  function line(pts,label,unit){if(!pts.length)return '';const W=300,H=96,P=26;const ys=pts.map(p=>p.y);let lo=Math.min(...ys),hi=Math.max(...ys);if(hi-lo<1){hi+=1;lo-=1}
    const X=i=>pts.length===1?W/2:P+(W-2*P)*i/(pts.length-1),Y=v=>22+(H-38)*(1-(v-lo)/(hi-lo));
    const d=pts.map((p,i)=>`${i?'L':'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
    return `<svg class="rp-line" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(label)}"><path d="${d}" class="ln"/>${pts.map((p,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${p.hl?4.5:3}" class="${p.hl?'on':''}"><title>${esc(p.t)}</title></circle>`).join('')}
      <text x="${X(0).toFixed(1)}" y="${(Y(pts[0].y)-8).toFixed(1)}" text-anchor="${pts.length===1?'middle':'start'}" class="vl">${kg(pts[0].y)}${unit}</text>${pts.length>1?`<text x="${X(pts.length-1).toFixed(1)}" y="${(Y(pts[pts.length-1].y)-8).toFixed(1)}" text-anchor="end" class="vl">${kg(pts[pts.length-1].y)}${unit}</text>`:''}
      <text x="${X(0).toFixed(1)}" y="${H-2}" class="lb">${esc(pts[0].d)}</text>${pts.length>1?`<text x="${X(pts.length-1).toFixed(1)}" y="${H-2}" text-anchor="end" class="lb">${esc(pts[pts.length-1].d)}</text>`:''}</svg>`}

  const CSS=`.rp-weeks{display:flex;gap:6px;overflow:auto;padding-bottom:4px;margin:4px 0 12px}
.rp-weeks button{flex:none;border-radius:999px;padding:7px 12px;min-height:0;font-size:13px}
.rp-weeks button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}
.rp-kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px}
.rp-kpi div{background:var(--card2);border-radius:12px;padding:10px 8px;text-align:center}
.rp-kpi b{display:block;font:700 26px/1 'Barlow Condensed',sans-serif}.rp-kpi small{color:var(--mute);font-size:12px;display:block;margin-top:3px}
.rp-kpi .d{font-size:12px;font-weight:700}.up{color:var(--ok)}.dn{color:var(--acc)}
@media(max-width:560px){.rp-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}}
.rp-h{font:700 19px 'Barlow Condensed',sans-serif;margin:14px 0 6px;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}
.rp-prog{display:grid;gap:6px}
.rp-prog .r{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;background:var(--card2);border-radius:10px;padding:8px 10px}
.rp-prog .ic{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;font-weight:800}
.rp-prog .ic.p{background:#34c75926;color:var(--ok)}.rp-prog .ic.c{background:#ff5a3d26;color:var(--acc)}.rp-prog .ic.s{background:var(--card);color:var(--mute)}
.rp-prog b{display:block;font-size:15px}.rp-prog small{color:var(--mute);font-size:13px}
.rp-prog .tg{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}
.rp-prog .tg span{font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:#34c75926;color:var(--ok);white-space:nowrap}
.rp-prog .tg span.c{background:#ff5a3d26;color:var(--acc)}
.rp-groups{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.rp-g{background:var(--card2);border:1px solid transparent;border-radius:12px;padding:10px;text-align:left;min-height:0;font-weight:400;color:inherit;display:block;width:100%}
.rp-g[aria-expanded=true]{border-color:var(--acc)}
.rp-g .t{display:flex;justify-content:space-between;align-items:baseline;gap:6px}.rp-g .t b{font-size:15px}.rp-g .t span{font-size:12px;font-weight:700}
.rp-g small{color:var(--mute);font-size:12px;display:block;margin-bottom:4px}
.rp-bars rect{fill:var(--line)}.rp-bars rect.on{fill:var(--acc)}.rp-bars text{font-size:10px;fill:var(--ink,#f2f0eb);font-weight:700}
.rp-bars .lb,.rp-line .lb{fill:var(--mute);font-size:9px;font-weight:400}.rp-bars .ax{stroke:var(--line)}
.rp-line{max-width:440px;display:block}
.rp-line .ln{fill:none;stroke:var(--acc);stroke-width:2.2;stroke-linejoin:round}.rp-line circle{fill:var(--card);stroke:var(--acc);stroke-width:2}.rp-line circle.on{fill:var(--acc)}
.rp-line .vl{fill:var(--ink,#f2f0eb);font-size:11px;font-weight:700}
.rp-exs{grid-column:1/-1;display:grid;gap:8px;margin:2px 0 6px}
.rp-ex{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px}
.rp-ex b{font-size:15px}.rp-ex .m{color:var(--mute);font-size:12px}
.rp-ex .sets{font-size:13px;color:var(--mute);margin-top:4px}
.rp-ex .xnb{border:0;background:none;padding:0;min-height:0;text-align:left;font-weight:400;margin-top:4px}
.rp-notes{display:grid;gap:6px}.rp-notes div{background:var(--card2);border-radius:10px;padding:8px 10px;font-size:14px}.rp-notes small{color:var(--mute);display:block;font-size:12px}
.rp-empty{color:var(--mute);font-size:14px}`;
  let styled=false,state={};

  window.renderReport=function(el,o){
    if(!styled){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);styled=true}
    const plan=o.plan||{},sessions=(o.sessions||[]).slice(),logs=o.logs||[],notes=o.notes||{};
    const gOf={},fxOf={},nameOf={};(plan.days||[]).forEach(d=>(d.items||[]).forEach(i=>{gOf[i.id]=cap(i.group);fxOf[i.id]=i.fx;nameOf[i.id]=i.name}));
    const planned=(plan.days||[]).filter(d=>d.items&&d.items.length).length;const plannedSets=(plan.days||[]).reduce((a,d)=>a+(d.items||[]).reduce((b,i)=>b+(+i.sets||0),0),0);
    const sesOf={};sessions.forEach(s=>sesOf[s.id]=s);
    const L=logs.filter(l=>sesOf[l.session_id]).map(l=>({...l,t:new Date(sesOf[l.session_id].started_at)}));
    const now=monday(new Date());const weeks=[];for(let k=7;k>=0;k--)weeks.push(new Date(+now-k*7*DAY));
    const wi=t=>{const m=+monday(t);return weeks.findIndex(w=>+w===m)};
    if(!L.length&&!sessions.length){el.innerHTML='<p class="rp-empty">Il resoconto compare dopo la prima settimana di allenamenti registrati.</p>';return}
    // settimana scelta: l'ultima conclusa, se ha allenamenti; altrimenti quella in corso
    const lastDone=weeks.length-2;if(state.cid!==o.cid){state={cid:o.cid,w:sessions.some(s=>wi(new Date(s.started_at))===lastDone)?lastDone:weeks.length-1,open:null}}
    const W=state.w;
    const inW=(k)=>L.filter(l=>wi(l.t)===k);
    const exIds=[...new Set(L.map(l=>l.exercise_id))];
    const clean=(n,id)=>String(n||'').replace(new RegExp('\\s*\\('+String(grp(id)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*\\)$','i'),'').trim();
    const exName=id=>clean(nameOf[id]||(L.find(l=>l.exercise_id===id)||{}).exercise_name||'Esercizio',id);
    const grp=id=>gOf[id]||'Altro';
    // statistiche per esercizio e settimana
    const S={};exIds.forEach(id=>{S[id]=weeks.map((_,k)=>stats(inW(k).filter(l=>l.exercise_id===id)))});
    const prevOf=(id,k)=>{for(let j=k-1;j>=0;j--)if(S[id][j])return{j,s:S[id][j]};return null};
    // confronto
    const prog=[];exIds.forEach(id=>{const c=S[id][W];if(!c)return;const p=prevOf(id,W);const tags=[];let kind='s';
      if(p){let up=false,down=false,more=false;
        if(c.maxKg>p.s.maxKg){tags.push(['+'+kg(c.maxKg-p.s.maxKg)+' kg','']);up=true}else if(c.maxKg===p.s.maxKg&&c.repsAtMax>p.s.repsAtMax){tags.push([sign(c.repsAtMax-p.s.repsAtMax)+' rip','']);up=true}
        if(c.e1<p.s.e1*0.97){tags.push(['in calo','c']);down=true}
        kind=up?'p':down?'c':'s'}
      else tags.push(['prima volta','']);
      prog.push({id,c,p,tags,kind})});
    const order={p:0,c:1,s:2};prog.sort((a,b)=>order[a.kind]-order[b.kind]||grp(a.id).localeCompare(grp(b.id)));
    // KPI
    const sesW=k=>sessions.filter(s=>wi(new Date(s.started_at))===k).length;
    const setsW=k=>inW(k).length,volW=k=>inW(k).reduce((a,l)=>a+(+l.kg||0)*(+l.reps||0),0);
    const pW=W-1;const d=(a,b,u='%')=>{const v=pct(a,b);return v==null||!isFinite(v)?'':`<span class="d ${v>=0?'up':'dn'}">${sign(v)}${u}</span>`};
    const nImp=prog.filter(x=>x.kind==='p').length;
    // gruppi
    const groups=[...new Set(exIds.map(grp))].sort();
    const gStats=g=>weeks.map((w,k)=>({l:w.toLocaleDateString('it-IT',{day:'numeric',month:'short'}),v:inW(k).filter(l=>grp(l.exercise_id)===g).length}));
    // note della settimana
    const ws=+weeks[W],we=ws+7*DAY;const wn=Object.values(notes).filter(n=>n.updated_by==='atleta'&&+new Date(n.updated_at)>=ws&&+new Date(n.updated_at)<we);
    const sessNotes=sessions.filter(s=>s.note&&wi(new Date(s.started_at))===W);

    let h=`<div class="rp-weeks" role="group" aria-label="Settimana">${weeks.map((w,k)=>`<button data-rw="${k}" aria-pressed="${k===W}">${k===weeks.length-1?'Questa settimana':fmtW(w)}</button>`).join('')}</div>`;
    h+=`<div class="rp-kpi"><div><b>${sesW(W)}${planned?'/'+planned:''}</b><small>allenamenti</small>${planned?`<small class="d ${sesW(W)>=planned?'up':'dn'}">${sesW(W)>=planned?'tutti fatti':'ne mancano '+(planned-sesW(W))}</small>`:''}</div>
      <div><b>${setsW(W)}${plannedSets?'/'+plannedSets:''}</b><small>serie fatte</small>${plannedSets?`<small class="d ${setsW(W)>=plannedSets?'up':'dn'}">${Math.round(100*setsW(W)/plannedSets)}% della scheda</small>`:''}</div><div><b>${kg(volW(W)/1000)} t</b><small>volume</small>${d(volW(W),volW(pW))}</div><div><b>${nImp}</b><small>esercizi migliorati</small></div></div>`;
    h+=`<div class="rp-h">Progressi</div>`;
    h+=prog.length?`<div class="rp-prog">${prog.map(x=>`<div class="r"><span class="ic ${x.kind}" aria-hidden="true">${x.kind==='p'?'↑':x.kind==='c'?'↓':'='}</span><div><b>${esc(exName(x.id))}</b><small>${x.p?`${kg(x.p.s.maxKg)} kg × ${x.p.s.repsAtMax} → `:''}${kg(x.c.maxKg)} kg × ${x.c.repsAtMax}</small></div><div class="tg">${x.tags.map(t=>`<span class="${t[1]}">${esc(t[0])}</span>`).join('')||'<span style="background:var(--card);color:var(--mute)">stabile</span>'}</div></div>`).join('')}</div>`:'<p class="rp-empty">Nessun allenamento in questa settimana.</p>';
    h+=`<div class="rp-h">Gruppo per gruppo</div><p class="hint" style="margin:-2px 0 8px;font-size:13px">Serie fatte ogni settimana (se sono meno del solito, ha saltato una seduta). Tocca un gruppo per vedere i suoi esercizi uno per uno.</p><div class="rp-groups">`;
    groups.forEach(g=>{const v=gStats(g);const cur=v[W].v,prv=v[pW]?v[pW].v:0;const open=state.open===g;
      h+=`<button class="rp-g" data-rg="${esc(g)}" aria-expanded="${open}"><div class="t"><b>${esc(g)}</b>${cur?`<span style="color:var(--mute)">${cur} serie</span>`:''}</div><small>${(()=>{const vv=inW(W).filter(l=>grp(l.exercise_id)===g);const vp=inW(pW).filter(l=>grp(l.exercise_id)===g);const a=vv.reduce((x,l)=>x+l.kg*l.reps,0),b=vp.reduce((x,l)=>x+l.kg*l.reps,0);const p=pct(a,b);return a?`Volume ${kg(a)} kg${p!=null&&isFinite(p)?' · '+sign(p)+'%':''}`:'Non allenato questa settimana'})()}</small>${bars(v,W,'Serie per settimana di '+g)}</button>`;
      if(open){h+=`<div class="rp-exs">${exIds.filter(id=>grp(id)===g).map(id=>{const pts=[];sessions.slice().sort((a,b)=>new Date(a.started_at)-new Date(b.started_at)).forEach(s=>{const ls=L.filter(l=>l.session_id===s.id&&l.exercise_id===id);if(!ls.length)return;const best=ls.slice().sort((a,b)=>e1(+b.kg,+b.reps)-e1(+a.kg,+a.reps))[0];pts.push({y:Math.round(e1(+best.kg,+best.reps)*2)/2,t:`${new Date(s.started_at).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}: serie migliore ${kg(+best.kg)} kg × ${best.reps}`,d:new Date(s.started_at).toLocaleDateString('it-IT',{day:'numeric',month:'short'}),hl:wi(new Date(s.started_at))===W})});
          const c=S[id][W];const wl=inW(W).filter(l=>l.exercise_id===id).sort((a,b)=>a.t-b.t||a.set_index-b.set_index);
          return `<div class="rp-ex">${typeof thumb==='function'?thumb(fxOf[id]):''}<div><b>${esc(exName(id))}</b><div class="m">Massimale stimato per seduta (unisce peso e ripetizioni)</div>${line(pts.slice(-12),'Massimale stimato di '+exName(id),' kg')}<div class="sets">${c?'Questa settimana: '+wl.map(l=>kg(l.kg)+'×'+l.reps).join(' · '):'Non fatto questa settimana'}</div>${typeof XN!=='undefined'?`<button class="xnb" data-rxn="${esc(id)}">${XN.chips(notes[id])}</button>`:''}</div></div>`}).join('')}</div>`}});
    h+=`</div>`;
    if(wn.length||sessNotes.length){h+=`<div class="rp-h">Note dell'atleta</div><div class="rp-notes">${wn.map(n=>`<div><small>${esc(n.exercise_name||exName(n.exercise_id))}</small>${XN.chips(n)}</div>`).join('')}${sessNotes.map(s=>`<div><small>${esc(s.day_label||'Allenamento')} · ${new Date(s.started_at).toLocaleDateString('it-IT',{weekday:'short',day:'numeric'})}</small>${esc(s.note)}</div>`).join('')}</div>`}
    el.innerHTML=h;
    el.onclick=e=>{const w=e.target.closest('[data-rw]');if(w){state.w=+w.dataset.rw;window.renderReport(el,o);return}
      const g=e.target.closest('[data-rg]');if(g){state.open=state.open===g.dataset.rg?null:g.dataset.rg;window.renderReport(el,o);return}
      const x=e.target.closest('[data-rxn]');if(x&&o.onNote){o.onNote(x.dataset.rxn,exName(x.dataset.rxn))}};
  };
})();
