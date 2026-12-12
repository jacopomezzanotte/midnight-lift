// Funzioni condivise tra app cliente e pagina coach
window.sb = supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAYS_LONG = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
const DAYS_SHORT = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
// Stima del massimale (Epley): serve per confrontare serie con pesi e ripetizioni diversi
const e1rm = (kg, reps) => (kg > 0 && reps > 0) ? kg * (1 + reps / 30) : 0;
const fmtKg = n => (Math.round(n * 10) / 10).toLocaleString('it-IT');
const fmtDate = d => new Date(d).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtDur = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), r = s % 60; return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}:${String(r).padStart(2, '0')}`; };
// "1'30\"" -> 90 secondi
function parseRest(t) { if (!t) return 90; const m = String(t).match(/(\d+)\s*'/), s = String(t).match(/(\d+)\s*"/); const v = (m ? +m[1] * 60 : 0) + (s ? +s[1] : 0); return v || 90; }
function thumb(fx, big) { return fx != null && fx >= 0 && typeof SLOT !== 'undefined' && SLOT[fx] != null ? `<span class="ph" style="${fxBg(fx, big)}"></span>` : '<span class="ph none"></span>'; }
function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }
function randToken(n = 22) { const a = new Uint8Array(n); crypto.getRandomValues(a); const c = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...a].map(x => c[x % c.length]).join(''); }
function sparkline(vals, w = 120, h = 32) {
  if (vals.length < 2) return '';
  const mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * (w - 4) + 2).toFixed(1)},${(h - 3 - (v - mn) / r * (h - 6)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
