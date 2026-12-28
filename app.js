import { APP } from "./config.js";
import { T } from "./i18n.js";
import { KAT, katId, katIme } from "./kategorije.js";
import { S, demo, open } from "./store.js";

window.__splash?.(50);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem('fsmods-' + k); localStorage.setItem('fsmods-' + k, v); } catch (e) { return null; } };
let L = mem('lang'); if (!T[L]) L = /^de/i.test(navigator.language) ? 'de' : /^en/i.test(navigator.language) ? 'en' : 'hr';
let t = T[L], api = null, kat = '', cur = null, unsub = null, pics = [], gal = [], koms = [], link = null;
let got = {}; try { got = JSON.parse(mem('got')) || {}; } catch (e) {}   // koju verziju je ovaj uređaj preuzeo

const date = ms => new Date(ms).toLocaleDateString(L === 'en' ? 'en-GB' : L);
const okPic = s => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const okLink = s => /^https:\/\/[^\s]+$/i.test(s);
const mayEdit = m => S.admin || (S.upload && S.user && m.uid === S.user.uid);
let tt; const toast = x => { $('toast').textContent = x; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 3000); };
const fail = e => { console.error(e); const c = e?.code || ''; toast(/permission/.test(c) ? t.e_perm : /network|unavailable/.test(c) ? t.e_net : t.err + (c || e?.message || e)); };
const run = f => async (...a) => { try { if (!api) return; await f(...a); } catch (e) { fail(e); } };

/* ---------- Crtež za mod bez slike ---------- */
const W = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#15201a"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="#f4d35e"/>`;
const ART = {
  traktori: ['#7fa650', `<path fill="#c9341a" d="M150 78h74q9 0 11 9l3 25H150zM112 78h40v34h-48q0-22 8-34z"/><path fill="#15201a" d="M108 38h56v6h-56zM202 50h6v28h-6z"/><path fill="none" stroke="#15201a" stroke-width="5" d="M116 42l-4 38M157 42l-4 38"/>${W(122, 112, 30)}${W(222, 122, 20)}`],
  kamioni: ['#e0a13a', `<path fill="#1d5631" d="M70 66h110l-6 44H70z"/><path fill="#c9341a" d="M188 56h38q6 0 9 8l9 24v26h-56z"/><path fill="#fff6d0" d="M200 64h24l8 22h-32z"/><path fill="#15201a" d="M66 110h178v8H66z"/>${W(96, 124, 17)}${W(134, 124, 17)}${W(218, 124, 17)}`],
  kombajni: ['#2f7a45', `<path fill="#f4d35e" d="M86 54h110v54H86z"/><path fill="#fff6d0" d="M198 58h26l10 30h-36z"/><path fill="#c9341a" d="M228 104h42v26h-34z"/><path fill="none" stroke="#15201a" stroke-width="7" d="M100 52 60 36"/>${W(182, 116, 25)}${W(104, 124, 16)}`],
  prikljucci: ['#7fa650', `<path fill="#f4d35e" d="M116 46h84q14 0 14 14v36q0 14-14 14h-84q-14 0-14-14V60q0-14 14-14z"/><path fill="none" stroke="#15201a" stroke-width="6" d="M50 82v34M270 82v34M50 86h220M160 110v20"/><path fill="none" stroke="#fff6d0" stroke-width="4" stroke-dasharray="4 6" d="M50 118l-12 28M50 118l12 28M270 118l-12 28M270 118l12 28"/>${W(158, 128, 18)}`],
  prikolice: ['#e0a13a', `<path fill="#c9341a" d="M82 58h156l-8 48H90z"/><path fill="none" stroke="#7d2413" stroke-width="4" d="M120 60v44M160 60v44M200 60v44"/><path fill="#15201a" d="M40 108h198v7H40z"/>${W(118, 122, 18)}${W(204, 122, 18)}`],
  palete: ['#2f7a45', `<g fill="#fff6d0"><rect x="92" y="78" width="64" height="38" rx="9"/><rect x="164" y="78" width="64" height="38" rx="9"/><rect x="128" y="36" width="64" height="38" rx="9"/></g><path fill="#c9341a" d="M108 92h32v9h-32zM180 92h32v9h-32zM144 50h32v9h-32z"/><path fill="#e0a13a" d="M82 120h156v8H82zM82 136h156v7H82zM86 126h16v12H86zM152 126h16v12h-16zM218 126h16v12h-16z"/>`],
  zgrade: ['#e0a13a', `<path fill="#7d2413" d="M74 80l86-46 86 46z"/><path fill="#c9341a" d="M88 80h144v64H88z"/><path fill="#fff6d0" d="M134 96h52v48h-52z"/><path stroke="#c9341a" stroke-width="4" d="M134 96l52 48M186 96l-52 48"/>`],
  mape: ['#2f7a45', `<path fill="#f4d35e" d="M60 40h84v46H60z"/><path fill="#7fa650" d="M152 40h108v46H152z"/><path fill="#e0a13a" d="M60 94h126v46H60z"/><path fill="#fff6d0" d="M194 94h66v46h-66z"/><path fill="#c9341a" d="M168 112q-20-26-20-38a20 20 0 0 1 40 0q0 12-20 38z"/><circle cx="168" cy="74" r="7" fill="#fff"/>`],
  skripte: ['#16351f', `<path fill="none" stroke="#f4d35e" stroke-width="11" d="M122 58 88 90l34 32M198 58l34 32-34 32M174 48l-28 84"/>`],
  ostalo: ['#7fa650', `<path fill="#e0a13a" d="M100 62h120v72H100z"/><path fill="#c9341a" d="M92 46h136v20H92zM152 66h16v68h-16z"/>`]
};
const art = k => { const [bg, g] = ART[katId(k)]; return `<svg viewBox="0 0 320 180" aria-hidden="true"><path fill="${bg}" d="M0 0h320v180H0z"/><path fill="#1d5631" d="M0 142h320v38H0z"/>${g}</svg>`; };
const picture = (src, k, alt) => okPic(src || '') ? `<img src="${src}" alt="${esc(alt)}">` : art(k);

/* ---------- Popis ---------- */
function badge(m) {
  if (got[m.id] && got[m.id] !== m.ver) return t.b_upd;
  return !got[m.id] && Date.now() - m.upd < 7 * 864e5 ? t.b_new : '';
}
let view = 'home';
const katName = k => katIme(k, L);
function renderList() {
  const chips = ['', ...KAT.filter(k => k === kat || S.mods?.some(m => katId(m.kat) === k))].map(k => `<button data-k="${k}" aria-pressed="${k === kat}">${k ? katName(k) : t.all}</button>`).join('');
  if ($('kats').dataset.h !== chips) { const x = $('kats').scrollLeft; $('kats').innerHTML = $('kats').dataset.h = chips; $('kats').scrollLeft = x; }
  $('add').hidden = !(S.upload && !$('v-list').hidden);
  const q = $('q').value.trim().toLowerCase(), by = $('sort').value;
  const all = S.mods || [];
  const list = all.filter(m => (!kat || katId(m.kat) === kat) && (!q || `${m.naziv} ${m.autor} ${m.opis} ${katName(m.kat)}`.toLowerCase().includes(q)))
    .sort((a, b) => by === 'dl' ? b.dl - a.dl : by === 'like' ? b.likes.length - a.likes.length : by === 'az' ? a.naziv.localeCompare(b.naziv, 'hr') : b.upd - a.upd);
  $('count').textContent = S.mods ? t.mods(list.length) : '';
  $('grid').innerHTML = list.map(m => { const b = badge(m); return `<a class="mod" href="#m-${esc(m.id)}"><div class="pic">${picture(m.cover, m.kat, m.naziv)}${b ? `<span class="tag">${b}</span>` : ''}</div><h3>${esc(m.naziv)}</h3><div class="mute">${esc(katName(m.kat))}, v${esc(m.ver)}${m.mb ? `, ${esc(m.mb)} MB` : ''}</div><div class="mute">${t.dls}: ${+m.dl || 0} &nbsp; ♥ ${m.likes.length}</div></a>`; }).join('');
  $('none').hidden = list.length > 0; $('none').textContent = !S.mods ? t.load : !all.length ? t.nomods : q ? t.none : t.nokat;
}

/* ---------- Obavještenja i ideje ---------- */
let rub = 'obavijesti';   // koja je rubrika otvorena: obavijesti | izrada | ideje
const seen = () => +mem('vidio') || 0;
// ikone: Phosphor Icons, duotone (MIT licenca, © 2023 Phosphor Icons)
const RUB = {
  obavijesti: '<path d="M240,120a40,40,0,0,1-40,40H160V80h40A40,40,0,0,1,240,120Z" opacity=".28"/><path d="M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z"/>',
  modovi: '<path d="M240,188a28,28,0,1,1-28-28A28,28,0,0,1,240,188ZM68,128a44,44,0,1,0,44,44A44,44,0,0,0,68,128Z" opacity=".28"/><path d="M240,165.41V134a15.89,15.89,0,0,0-11.4-15.32l-.21-.06L192,108.71V72a8,8,0,0,0-16,0v32.38l-24-6.5V56h8a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16h8V88H40a8,8,0,0,0,0,16H68a68.07,68.07,0,0,1,68,68v12a8,8,0,0,0,8,8h32.23A36,36,0,1,0,240,165.41ZM68,88H64V56h72v66.77A83.92,83.92,0,0,0,68,88Zm84,26.45L224,134v20.1A36,36,0,0,0,178.06,176H152ZM212,208a20,20,0,1,1,20-20A20,20,0,0,1,212,208ZM68,120a52,52,0,1,0,52,52A52.06,52.06,0,0,0,68,120Zm0,88a36,36,0,1,1,36-36A36,36,0,0,1,68,208Zm12-36a12,12,0,1,1-12-12A12,12,0,0,1,80,172Z"/>',
  izrada: '<path d="M224,96a64,64,0,0,1-94.94,56L73,217A24,24,0,0,1,39,183L104,126.94a64,64,0,0,1,80-90.29L144,80l5.66,26.34L176,112l43.35-40A63.8,63.8,0,0,1,224,96Z" opacity=".28"/><path d="M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z"/>',
  ideje: '<path d="M208,104a79.86,79.86,0,0,1-30.59,62.92A24.29,24.29,0,0,0,168,186v6a8,8,0,0,1-8,8H96a8,8,0,0,1-8-8v-6a24.11,24.11,0,0,0-9.3-19A79.87,79.87,0,0,1,48,104.45C47.76,61.09,82.72,25,126.07,24A80,80,0,0,1,208,104Z" opacity=".28"/><path d="M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.5C39.74,56.83,78.26,17.15,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.64,71.64,0,0,0,27.64,56.3h0A32,32,0,0,1,96,186v6h24V147.31L90.34,117.66a8,8,0,0,1,11.32-11.32L128,132.69l26.34-26.35a8,8,0,0,1,11.32,11.32L136,147.31V192h24v-6a32.12,32.12,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Z"/>',
  donacije: '<path d="M16,152H48v56H16a8,8,0,0,1-8-8V160A8,8,0,0,1,16,152ZM192.54,40A39.12,39.12,0,0,0,156,64a39.12,39.12,0,0,0-36.54-24C97.67,40,80,58.31,80,80c0,14.56,7,27.71,16.73,40H140a20,20,0,0,1,0,40h4l37.78-8.68C203.82,135.07,232,109.23,232,80,232,58.31,214.33,40,192.54,40Z" opacity=".28"/><path d="M230.33,141.06a24.34,24.34,0,0,0-18.61-4.77C230.5,117.33,240,98.48,240,80c0-26.47-21.29-48-47.46-48A47.58,47.58,0,0,0,156,48.75,47.58,47.58,0,0,0,119.46,32C93.29,32,72,53.53,72,80c0,11,3.24,21.69,10.06,33a31.87,31.87,0,0,0-14.75,8.4L44.69,144H16A16,16,0,0,0,0,160v40a16,16,0,0,0,16,16H120a7.93,7.93,0,0,0,1.94-.24l64-16a6.94,6.94,0,0,0,1.19-.4L226,182.82l.44-.2a24.6,24.6,0,0,0,3.93-41.56ZM119.46,48A31.15,31.15,0,0,1,148.6,67a8,8,0,0,0,14.8,0,31.15,31.15,0,0,1,29.14-19C209.59,48,224,62.65,224,80c0,19.51-15.79,41.58-45.66,63.9l-11.09,2.55A28,28,0,0,0,140,112H100.68C92.05,100.36,88,90.12,88,80,88,62.65,102.41,48,119.46,48ZM16,160H40v40H16Zm203.43,8.21-38,16.18L119,200H56V155.31l22.63-22.62A15.86,15.86,0,0,1,89.94,128H140a12,12,0,0,1,0,24H112a8,8,0,0,0,0,16h32a8.32,8.32,0,0,0,1.79-.2l67-15.41.31-.08a8.6,8.6,0,0,1,6.3,15.9Z"/>'
};
function renderHome() {
  const o = S.obavijesti, novo = (o || []).filter(x => x.ts > seen() && x.uid !== S.user?.uid).length, zadnje = o?.length ? o.reduce((a, b) => a.ts > b.ts ? a : b) : null;
  const red = (h, n, sub, br) => `<a data-r href="#${h}"><span class="ri"><svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${RUB[h]}</svg></span><span><b>${n}${br ? `<small>${br}</small>` : ''}</b><span class="mute">${sub}</span></span><svg class="rs" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
  $('rubs').innerHTML = red('obavijesti', t.r_obav, !o ? t.load1 : zadnje ? esc(zadnje.naslov) : t.noobav, novo) + red('modovi', t.r_mod, S.mods ? t.mods(S.mods.length) : t.load1) + red('izrada', t.r_izr, !S.izrada ? t.load1 : S.izrada.length ? S.izrada.map(x => esc(x.naslov) + (x.posto ? ` (${+x.posto} %)` : '')).slice(0, 3).join(', ') : t.noizr) + red('ideje', t.r_ide, !S.ideje ? t.load1 : S.ideje.length ? t.nideja(S.ideje.length) : t.noide) + red('donacije', t.r_don, t.donsub);
}
// jedna slika se vidi cijela; više njih se lista prstom ili strelicama
function slikeObjave(o) {
  const l = S.pic[o.id], id = esc(o.id); if (!l) return `<div class="pp" data-p="${id}"></div>`; if (!l.length) return '';
  const im = l.map((p, i) => `<img src="${p}" alt="${esc(o.naslov)}${l.length > 1 ? ` ${i + 1}/${l.length}` : ''}">`).join('');
  return l.length === 1 ? `<div class="pp" data-p="${id}">${im}</div>` : `<div class="pp pm" data-p="${id}"><div class="ps" tabindex="0">${im}</div><button type="button" data-go="-1" aria-label="${t.prev}">‹</button><button type="button" data-go="1" aria-label="${t.next}">›</button><span class="pn">1 / ${l.length}</span></div>`;
}
const listaj = e => { const w = e.parentElement, n = e.children.length, i = Math.round(e.scrollLeft / e.clientWidth); w.querySelector('.pn').textContent = `${i + 1} / ${n}`; w.querySelector('[data-go="-1"]').disabled = !i; w.querySelector('[data-go="1"]').disabled = i === n - 1; };
function renderFeed() {
  const gdje = Object.fromEntries([...$('fd-list').querySelectorAll('.ps')].map(e => [e.parentElement.dataset.p, e.scrollLeft]));
  const ide = rub === 'ideje', izr = rub === 'izrada', all = S[rub];
  if (rub === 'obavijesti' && all?.length) mem('vidio', Math.max(seen(), ...all.map(o => o.ts)));
  $('fd-t').textContent = ide ? t.r_ide : izr ? t.r_izr : t.r_obav; $('fd-h').textContent = ide ? t.ideh : ''; $('fd-h').hidden = !ide;
  $('fd-new').hidden = !(ide ? S.member : S.admin || (izr && S.upload)); $('fd-sum').textContent = fdEdit ? t.edit : '+ ' + (ide ? t.idenew : izr ? t.izrnew : t.obavnew);
  $('fd-b').textContent = fdEdit ? t.saveed : t.save; $('fd-c').hidden = !fdEdit; $('fd-pr').hidden = !izr; showPosto(); fdAdd();
  $('fd-list').innerHTML = !all ? `<p class="mute">${t.load1}</p>` : !all.length ? `<p class="mute">${ide ? t.noide : izr ? t.noizr : t.noobav}</p>` : [...all].sort((a, b) => (ide ? b.likes.length - a.likes.length : 0) || b.ts - a.ts).map(o => {
    const on = ide && o.likes.includes(S.user?.uid), pr = Math.max(0, Math.min(100, +o.posto || 0)), moze = S.admin || ((ide || (izr && S.upload)) && o.uid === S.user?.uid);
    return `<article class="post"><h3>${esc(o.naslov)}</h3><div class="mute">${esc(o.ime)}, ${date(o.ts)}${o.izm ? `, ${t.edited}` : ''}</div>${izr && o.posto !== undefined ? `<div class="posto"><div role="progressbar" aria-valuenow="${pr}" aria-valuemin="0" aria-valuemax="100" aria-label="${t.done}"><i style="width:${pr}%"></i></div><b>${pr} %</b></div>` : ''}${o.text ? `<p class="text">${esc(o.text)}</p>` : ''}${o.slika ? slikeObjave(o) : ''}<div class="pa">${ide ? `<button class="btn line" data-like="${esc(o.id)}" aria-pressed="${on}" aria-label="${t.like}">${on ? '♥' : '♡'} ${o.likes.length}</button>` : ''}${moze ? `<button class="btn line" data-ed="${esc(o.id)}">${t.edit}</button><button class="btn line" data-rm="${esc(o.id)}">${t.del}</button>` : ''}</div></article>`;
  }).join('');
  $('fd-list').querySelectorAll('.ps').forEach(e => { e.scrollLeft = gdje[e.parentElement.dataset.p] || 0; e.onscroll = () => listaj(e); listaj(e); });
  ppo.disconnect(); $('fd-list').querySelectorAll('.pp:empty').forEach(e => ppo.observe(e));
}
const ppo = new IntersectionObserver(es => es.filter(x => x.isIntersecting).forEach(async x => {
  const e = x.target, id = e.dataset.p; ppo.unobserve(e); if (!api) return;
  try { S.pic[id] = (await api.postPic(id)).filter(okPic); if (view === 'feed') renderFeed(); } catch (err) { console.error(err); e.remove(); }
}), { rootMargin: '400px' });
$('fd-list').onclick = run(async e => {
  const go = e.target.closest('[data-go]'); if (go) { const p = go.parentElement.querySelector('.ps'); return p.scrollBy({ left: go.dataset.go * p.clientWidth, behavior: 'smooth' }); }
  const l = e.target.closest('[data-like]'), d = e.target.closest('[data-rm]'), u = e.target.closest('[data-ed]'), o = S[rub]?.find(x => x.id === (l?.dataset.like || d?.dataset.rm || u?.dataset.ed)), r = rub; if (!o) return;
  if (u) return editPost(o);
  if (l) await api.likeIdea(o.id, !o.likes.includes(S.user.uid));
  if (d && await ask(t.delq(o.naslov))) { await api.delPost(r, o.id); if (fdEdit?.id === o.id) clearFd(); toast(t.pdel); }
});
// uređivanje objave: ista forma, popunjena onim što je već objavljeno
let fdPic = [], fdEdit = null;
const fdMax = () => rub === 'izrada' ? 6 : 1;
const showPosto = () => $('fd-pl').textContent = `${t.done}: ${$('fd-pv').value} %`;
$('fd-pv').oninput = showPosto;
async function editPost(o) {
  clearFd(); const my = fdEdit = { id: o.id, pic: [] };
  $('fd-n').value = o.naslov; $('fd-x').value = o.text; $('fd-pv').value = o.posto ?? 0; $('fd-new').open = true; renderFeed();
  $('fd-new').scrollIntoView({ block: 'start', behavior: 'smooth' }); $('fd-n').focus({ preventScroll: true });
  if (!o.slika) return;
  $('fd-b').disabled = true;
  try { const p = (S.pic[o.id] || await api.postPic(o.id)).filter(okPic); if (fdEdit === my) { my.pic = p; setFdPic(p); } }
  catch (x) { if (fdEdit === my) clearFd(); throw x; } finally { $('fd-b').disabled = false; }
}
const setFdPic = p => {
  fdPic = p; $('fd-prev').className = p.length > 1 ? 'vise' : '';
  $('fd-prev').innerHTML = p.map((x, i) => `<div class="pic"><img src="${x}" alt=""><button type="button" data-i="${i}" aria-label="${t.rm}">×</button></div>`).join('');
  $('fd-p').value = ''; fdAdd();
};
function fdAdd() { const n = fdPic.length, max = fdMax(); $('fd-add').hidden = n >= max; $('fd-add').textContent = max > 1 ? `${t.p_pics} (${n}/${max})` : t.p_pic; $('fd-p').multiple = max > 1; }
const clearFd = () => { fdEdit = null; $('fd-f').reset(); $('fd-new').open = false; setFdPic([]); if (view === 'feed') renderFeed(); };
$('fd-c').onclick = clearFd;
$('fd-new').ontoggle = () => { if (!$('fd-new').open && fdEdit) clearFd(); };
$('fd-prev').onclick = e => { const b = e.target.closest('[data-i]'); if (b) setFdPic(fdPic.filter((_, i) => i !== +b.dataset.i)); };
$('fd-p').onchange = async e => {
  const max = fdMax(), f = [...e.target.files], my = fdEdit, r = rub; if (!f.length) return;
  if (f.length > max - fdPic.length) toast(t.maxpic(max));
  $('fd-b').disabled = true;
  for (const x of f.slice(0, max - fdPic.length)) {
    const u = URL.createObjectURL(x);
    try { const p = await shrink(u, 1280, max > 1 ? 150000 : 220000); if (fdEdit !== my || rub !== r) break; setFdPic([...fdPic, p]); } catch (err) { toast(t.badpic); } finally { URL.revokeObjectURL(u); }
  }
  $('fd-p').value = ''; $('fd-b').disabled = false;
};
$('fd-f').onsubmit = async e => {
  e.preventDefault(); const naslov = $('fd-n').value.trim(), text = $('fd-x').value.trim(), b = $('fd-b'); if (!naslov || !api) return;
  b.disabled = true;
  const d = { naslov, text, ...(rub === 'izrada' ? { posto: +$('fd-pv').value } : {}) }, ed = fdEdit;
  try { if (ed) await api.editPost(rub, ed.id, d, fdPic === ed.pic ? undefined : fdPic); else await api.addPost(rub, d, fdPic); clearFd(); toast(ed ? t.edok : t.pok); } catch (x) { fail(x); } finally { b.disabled = false; }
};

/* ---------- Stranica moda ---------- */
function renderMod() {
  const m = S.mods?.find(x => x.id === cur);
  $('kf').hidden = !S.user || !m; $('klog').hidden = !!S.user || !m;
  if (!m) { $('gal').innerHTML = ''; $('d-side').innerHTML = $('d-main').innerHTML = ''; $('d-head').innerHTML = `<p>${S.mods ? t.gone : t.load}</p>`; return; }
  const list = gal.length ? gal : [m.cover], liked = S.user && m.likes.includes(S.user.uid);
  const key = m.id + list.length + list[0]?.length + m.kat;
  if ($('gal').dataset.key !== key) { $('gal').dataset.key = key; $('gal').innerHTML = list.map(p => `<div class="pic ${list.length > 1 ? 'many' : ''}">${picture(p, m.kat, m.naziv)}</div>`).join(''); }
  $('d-head').innerHTML = `<h1 id="d-name">${esc(m.naziv)}</h1><div class="mute">${esc(katName(m.kat))}</div>`;
  $('d-main').innerHTML = `${m.opis ? `<h2>${t.desc}</h2><p class="text">${esc(m.opis)}</p>` : ''}${m.novo ? `<h2>${t.news} (${esc(m.ver)})</h2><p class="text">${esc(m.novo)}</p>` : ''}
    <h2>${t.inst}</h2><ol><li>${t.i1}</li><li>${t.i2}</li><li>${t.i3}</li></ol>`;
  $('d-side').innerHTML = `<div class="acts">${S.member && okLink(link || '') ? `<a class="btn get" id="dl" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${t.dl}${m.mb ? ` (${esc(m.mb)} MB)` : ''}</a>` : S.user ? `<button class="btn get" disabled>${t.dl}</button>` : `<button class="btn get" id="dlin">${t.dllogin}</button>`}
    <button class="btn line" id="like" aria-pressed="${!!liked}" aria-label="${t.like}">${liked ? '♥' : '♡'} ${m.likes.length}</button><button class="btn line" id="share">${t.share}</button>
    ${mayEdit(m) ? `<a class="btn line" href="#uredi-${esc(m.id)}">${t.edit}</a><button class="btn line" id="del">${t.del}</button>` : ''}</div>
    ${S.user ? '' : `<p class="mute">${t.dlhint}</p>`}${got[m.id] ? `<p class="mute">${esc(t.have(got[m.id]))}</p>` : ''}
    <dl>${[[t.ver, m.ver], [t.date, date(m.upd)], [t.author, m.autor || '–'], [t.mp, m.mp ? t.yes : t.no], [t.dls, +m.dl || 0]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  renderKoms();
}
function renderKoms() {
  const m = S.mods?.find(x => x.id === cur);
  $('koms').innerHTML = koms.length ? [...koms].sort((a, b) => b.ts - a.ts).map(k => k.id === ked?.id ? `<div class="kom"><div><textarea id="ked" rows="3" maxlength="1000" aria-label="${t.edit}">${esc(ked.text)}</textarea><div class="pa"><button class="btn" data-ks>${t.saveed}</button><button class="btn line" data-kc>${t.cancel}</button></div></div></div>` : `<div class="kom"><div><b>${esc(k.ime)}</b> <span class="mute">${date(k.ts)}${k.izm ? `, ${t.edited}` : ''}</span><p>${esc(k.text)}</p></div>${S.user && k.uid === S.user.uid ? `<button class="x" data-ke="${esc(k.id)}" aria-label="${t.edit}">✎</button>` : ''}${S.user && (k.uid === S.user.uid || (m && mayEdit(m))) ? `<button class="x" data-kd="${esc(k.id)}" aria-label="${t.del}">×</button>` : ''}</div>`).join('') : `<p class="mute">${t.nocom}</p>`;
}
$('d-side').onclick = run(async e => {
  const b = e.target.closest('#dl,#dlin,#like,#share,#del'), m = S.mods.find(x => x.id === cur); if (!b || !m) return;
  if (b.id === 'dl') { const first = got[m.id] !== m.ver; got[m.id] = m.ver; mem('got', JSON.stringify(got)); if (first) await api.dl(m.id); }
  if (b.id === 'dlin') return api.login();
  if (b.id === 'like') { if (!S.user) return api.login(); await api.like(m.id, !m.likes.includes(S.user.uid)); }
  if (b.id === 'share') {
    const url = location.href;
    if (navigator.share && !demo) return navigator.share({ title: m.naziv, url }).catch(() => {});
    try { await navigator.clipboard.writeText(url); toast(t.copied); } catch (x) { toast(t.copyfail); }
  }
  if (b.id === 'del' && await ask(t.delq(m.naziv))) { await api.del(m.id); location.hash = 'modovi'; toast(t.deleted); }
});
let ked = null;   // komentar koji se upravo ispravlja
$('koms').oninput = e => { if (ked && e.target.id === 'ked') ked.text = e.target.value; };
$('koms').onclick = run(async e => {
  const k = e.target.closest('[data-kd]'), u = e.target.closest('[data-ke]');
  if (k) await api.delComment(cur, k.dataset.kd);
  if (u) { ked = { id: u.dataset.ke, text: koms.find(x => x.id === u.dataset.ke).text }; renderKoms(); $('ked').focus(); }
  if (e.target.closest('[data-kc]')) { ked = null; renderKoms(); }
  if (e.target.closest('[data-ks]') && ked.text.trim()) { const x = ked; await api.editComment(cur, x.id, x.text.trim()); ked = null; renderKoms(); toast(t.edok); }
});
$('kf').onsubmit = e => { e.preventDefault(); run(async () => { const x = $('ktext').value.trim(); if (!x) return; await api.comment(cur, x); $('ktext').value = ''; })(); };
const ask = (txt, yes = t.del) => new Promise(r => { const d = $('ask'); $('askt').textContent = txt; $('askY').textContent = yes; const end = v => { d.close(); r(v); }; $('askY').onclick = () => end(true); $('askN').onclick = () => end(false); d.oncancel = () => r(false); d.showModal(); });

/* ---------- Obrazac ---------- */
let editId = null, formReady = '';
async function openForm(id) {
  const m = id && S.mods?.find(x => x.id === id);
  if (formReady === (id || 'novi') || (id && !m)) return;   // ne diraj ono što se već upisuje
  formReady = id || 'novi'; editId = id; const v = m || { ver: '1.0.0.0', mp: true, kat: '', autor: S.user?.ime };
  for (const [k, f] of Object.entries({ name: 'naziv', link: 'link', kat: 'kat', ver: 'ver', mb: 'mb', autor: 'autor', desc: 'opis', news: 'novo' })) $('f-' + k).value = (k === 'kat' && v.kat ? katId(v.kat) : v[f]) ?? '';
  $('f-mp').checked = !!v.mp; $('f-pics').value = ''; pics = []; thumbs();
  if (m) { $('f-save').disabled = true; try { const [p, l] = await Promise.all([api.images(id), api.link(id)]); if (editId === id) { $('f-link').value = l; pics = p.filter(okPic); thumbs(); $('f-save').disabled = false; } } catch (e) { fail(e); } }
  else $('f-save').disabled = false;
}
const thumbs = () => $('thumbs').innerHTML = pics.map((p, i) => `<div class="pic"><img src="${p}" alt=""><button type="button" data-i="${i}" aria-label="${t.rm}">×</button></div>`).join('');
$('thumbs').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { pics.splice(+b.dataset.i, 1); thumbs(); } };
// Slike se smanjuju u pregledniku i spremaju u bazu (jedan dokument smije imati najviše 1 MB)
async function shrink(src, w, max) {
  const im = new Image(); im.src = src; await im.decode();
  const c = document.createElement('canvas');
  for (let k = Math.min(1, w / im.naturalWidth, w / im.naturalHeight); ; k *= .8) {
    c.width = Math.max(1, im.naturalWidth * k); c.height = Math.max(1, im.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    for (const q of [.82, .7, .55]) { const d = c.toDataURL('image/jpeg', q); if (d.length <= max) return d; }
  }
}
$('f-pics').onchange = async e => {
  for (const f of [...e.target.files].slice(0, 5 - pics.length)) {
    const u = URL.createObjectURL(f);
    try { pics.push(await shrink(u, 1280, 180000)); thumbs(); } catch (x) { toast(t.badpic); }
    URL.revokeObjectURL(u);
  }
  e.target.value = '';
};
$('mf').onsubmit = async e => {
  e.preventDefault(); if (!api) return;
  const val = k => $('f-' + k).value.trim(), link = val('link');
  if (!okLink(link)) { toast(t.badlink); return $('f-link').focus(); }
  const old = editId && S.mods.find(x => x.id === editId), b = $('f-save'); b.disabled = true; b.textContent = t.saving;
  try {
    const cover = pics[0] ? await shrink(pics[0], 560, 60000) : '';
    const id = await api.save(editId, { naziv: val('name'), link, kat: val('kat'), ver: val('ver'), mb: +val('mb') || 0, autor: val('autor'), mp: $('f-mp').checked, opis: val('desc'), novo: val('news'), cover, upd: old && old.ver === val('ver') ? old.upd : Date.now() }, pics);
    formReady = ''; toast(t.saved); location.hash = 'm-' + id;
  } catch (x) { fail(x); } finally { b.disabled = false; b.textContent = t.save; }
};

/* ---------- Račun ---------- */
function renderMe() {
  $('me').textContent = S.user ? S.user.ime.trim()[0]?.toUpperCase() || '?' : '☰'; $('me').setAttribute('aria-label', t.profile);
  $('p-name').textContent = S.user ? S.user.ime : t.profile; $('p-role').textContent = S.user && S.adminUid === S.user.uid ? t.admin : S.owner ? t.owner : S.upload ? t.upl : S.user ? t.member : '';
  $('p-in').hidden = !!S.user; $('p-out').hidden = !S.user; $('p-users').hidden = !S.admin;
  $('p-lang').innerHTML = [['hr', 'Izvorno'], ['de', 'Deutsch'], ['en', 'English']].map(([k, n]) => `<button data-l="${k}" aria-pressed="${k === L}">${n}</button>`).join('');
  $('p-th').innerHTML = ['', 'light', 'dark'].map((k, i) => `<button data-h="${k}" aria-pressed="${k === (mem('theme') ?? 'dark')}">${t.th[i]}</button>`).join('');
  const role = u => u.vlasnik ? 'vlasnik' : u.upload ? 'objava' : 'korisnik', others = S.users.filter(u => u.id !== S.user?.uid).sort((a, b) => a.ime.localeCompare(b.ime, 'hr'));
  $('ulist').innerHTML = others.map(u => `<div class="usr"><b>${esc(u.ime)}</b>${u.id === S.adminUid ? `<span>${t.admin}</span>` : `<select data-u="${esc(u.id)}" aria-label="${esc(u.ime)}">${[['korisnik', t.member], ['objava', t.upl], ['vlasnik', t.owner]].map(([k, n]) => `<option value="${k}" ${k === role(u) ? 'selected' : ''}>${n}</option>`).join('')}</select>`}</div>`).join('') || `<p class="mute">${t.nousers}</p>`;
}
$('me').onclick = () => location.hash = 'racun';
$('p-out').onclick = run(() => api.logout());
document.querySelectorAll('[data-login]').forEach(b => b.onclick = run(() => api.login()));
$('ulist').onchange = async e => {
  const uid = e.target.dataset.u, role = e.target.value, u = S.users.find(x => x.id === uid);
  try { if (role !== 'vlasnik' || await ask(t.ownq(u.ime), t.ok)) { await api.setRole(uid, role); toast(t.rolesaved); } } catch (x) { fail(x); }
  renderMe();
};
$('p-lang').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { L = b.dataset.l; mem('lang', L); texts(); render(); } };
// zadano je tamno, da na računalu izgleda isto kao na telefonu
const theme = h => { if (h) document.documentElement.dataset.theme = h; else delete document.documentElement.dataset.theme; };
theme(mem('theme') ?? 'dark');
$('p-th').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; mem('theme', b.dataset.h); if (b.dataset.h) theme(b.dataset.h); else delete document.documentElement.dataset.theme; renderMe(); };

/* ---------- Obavijesti na uređaj ---------- */
const mozePush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const jeIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pushOn = () => mem('push') === '1' && mozePush && Notification.permission === 'granted';
let pushSync = null, pushRadi = false;
function renderPush() {
  const ima = !!api?.push.ok && S.member, on = pushOn(), zab = mozePush && Notification.permission === 'denied', ios = !mozePush && jeIos;
  $('p-push').hidden = !ima;
  $('push-t').textContent = on ? t.pu_on : zab ? t.pu_zab : ios ? t.pu_ios : !mozePush ? t.pu_ne : t.pu_h;
  $('push-b').textContent = on ? t.pu_off : t.pu_uk; $('push-b').hidden = !mozePush || zab; $('push-p').hidden = !on;
  $('push-b').disabled = $('push-p').disabled = $('pu-da').disabled = pushRadi;
  $('pushbar').hidden = !ima || on || zab || !mozePush || mem('push') !== null;
  // kod svakog otvaranja potvrdi uređaj (adresa uređaja ili jezik su se mogli promijeniti)
  const k = S.user?.uid + L; if (!S.member) pushSync = null;
  if (ima && on && !pushRadi && pushSync !== k) { pushSync = k; api.push.on(L).catch(console.error); }
}
const pushUkljuci = async () => {
  if (!api || pushRadi) return; pushRadi = true; renderPush();
  try {
    const p = await Notification.requestPermission();
    if (p === 'granted') { await api.push.on(L); pushSync = S.user.uid + L; mem('push', '1'); toast(t.pu_ok); }
  } catch (e) { fail(e); } finally { pushRadi = false; renderPush(); }
};
$('pu-da').onclick = pushUkljuci;
$('pu-ne').onclick = () => { mem('push', '0'); renderPush(); };
$('push-b').onclick = async () => {
  if (!pushOn()) return pushUkljuci();
  pushRadi = true; mem('push', '0'); renderPush();
  try { await api.push.off(); toast(t.pu_isk); } catch (e) { console.error(e); } finally { pushRadi = false; renderPush(); }
};
$('push-p').onclick = run(async () => { await api.push.test(); toast(t.pu_posl); });
if (mozePush) navigator.serviceWorker.addEventListener('message', e => { if (typeof e.data?.h === 'string') location.hash = e.data.h; });

/* ---------- Preuzimanje i dijeljenje aplikacije ---------- */
const APPURL = 'https://gbband19.github.io/agro-vojvodina/#app', instalirana = () => matchMedia('(display-mode:standalone)').matches || !!navigator.standalone;
function renderApp() {
  const ima = instalirana(), ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1), k = ios ? 1 : /Android/.test(ua) ? 0 : 2;
  $('a-state').textContent = ima ? t.hasapp : t.apph; $('a-inst').hidden = ima || !window.__bip;
  const steps = i => `<h3>${t.how[i][0]}</h3><ol>${t.how[i].slice(1).map(x => `<li>${x}</li>`).join('')}</ol>`;
  $('a-how').innerHTML = ima ? '' : [k, ...[0, 1, 2].filter(i => i !== k)].map(steps).join('');
  $('a-url').textContent = APPURL.replace('https://', ''); $('a-url').href = APPURL;
}
addEventListener('bip', () => { if (view === 'app') renderApp(); });
addEventListener('appinstalled', () => { window.__bip = null; toast(t.hasapp); render(); });
$('a-inst').onclick = async () => { const e = window.__bip; if (!e) return; window.__bip = null; e.prompt(); await e.userChoice; renderApp(); };
const PAYPAL = 'https://www.paypal.com/paypalme/agrovojvodina';
$('dn-pp').href = $('dn-u').href = PAYPAL; $('dn-u').textContent = PAYPAL.replace('https://www.', '');
$('dn-c').onclick = async () => { try { await navigator.clipboard.writeText(PAYPAL); toast(t.copied); } catch (x) { toast(t.copyfail); } };
const copyApp = async () => { try { await navigator.clipboard.writeText(APPURL); toast(t.copied); } catch (x) { toast(t.copyfail); } };
$('a-copy').onclick = copyApp;
$('a-share').onclick = () => navigator.share ? navigator.share({ title: APP.ime, text: t.sharetxt, url: APPURL }).catch(x => { if (x.name !== 'AbortError') copyApp(); }) : copyApp();

/* ---------- Prikaz i navigacija ---------- */
function texts() {
  t = T[L]; document.documentElement.lang = L;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  $('ime').textContent = APP.ime; $('pod').textContent = APP.podnaslov; if (!demo) document.title = APP.ime;
  $('demo').hidden = !demo; $('demo').textContent = t.demo; $('add').textContent = '+ ' + t.add;
  $('q').placeholder = t.search; $('q').setAttribute('aria-label', t.search); $('ktext').placeholder = t.comph; $('ktext').setAttribute('aria-label', t.comph); $('sort').setAttribute('aria-label', t.sort);
  const s = $('sort').value || 'new', k = $('f-kat').value;
  $('sort').innerHTML = ['new', 'dl', 'like', 'az'].map(x => `<option value="${x}">${t['s_' + x]}</option>`).join(''); $('sort').value = s;
  $('f-kat').innerHTML = `<option value="">${t.pickkat}</option>` + KAT.map(x => `<option value="${x}">${katName(x)}</option>`).join(''); if (k) $('f-kat').value = k;
}
const moved = new Set();
function route() {
  const h = location.hash.slice(1), edit = h.startsWith('uredi-') ? h.slice(6) : null, was = view;
  view = h.startsWith('m-') ? 'mod' : h === 'novi' || edit ? 'form' : h === 'racun' ? 'me' : ['obavijesti', 'izrada', 'ideje'].includes(h) ? 'feed' : h === 'app' ? 'app' : h === 'modovi' ? 'list' : h === 'donacije' ? 'don' : 'home';
  if (view === 'feed' && rub !== h) { rub = h; clearFd(); }
  if (view !== 'form') formReady = '';
  const id = view === 'mod' ? h.slice(2) : null;
  if (id !== cur) { unsub?.(); unsub = null; cur = id; gal = []; koms = []; link = null; ked = null; $('ktext').value = ''; }
  for (const v of ['home', 'list', 'mod', 'form', 'me', 'feed', 'app', 'don']) $('v-' + v).hidden = v !== view;
  if (was !== view || id) scrollTo(0, 0);
  render();
}
function render() {
  $('getapp').hidden = instalirana();
  // bez prijave se vide samo ulaz, račun i stranica za preuzimanje aplikacije
  const locked = S.ready && !S.user && !['app', 'me'].includes(view);
  for (const v of ['home', 'list', 'mod', 'form', 'me', 'feed', 'app', 'don']) $('v-' + v).hidden = v !== view || locked;
  $('v-gate').hidden = !locked;
  const ed = location.hash.startsWith('#uredi-') ? 'm-' + location.hash.slice(7) : 'modovi';
  $('bk').hidden = locked || view === 'home'; $('bk').href = '#' + (view === 'form' ? ed : view === 'mod' ? 'modovi' : ''); $('bk').setAttribute('aria-label', t.nazad);
  if (!S.member) { unsub?.(); unsub = null; gal = []; koms = []; }
  if (S.mods || (S.ready && !S.user) || view === 'app') window.__splashDone?.();
  if (api && S.admin && !demo) S.mods?.filter(m => m.link && !moved.has(m.id)).forEach(m => { moved.add(m.id); api.hideLink(m).catch(console.error); });
  renderMe(); renderPush(); renderList(); if (view === 'feed') renderFeed(); renderHome(); if (view === 'app') renderApp();
  if (view === 'mod') {
    if (api && S.member && cur && !unsub) {
      const id = cur; unsub = api.comments(id, k => { if (cur === id) { koms = k; renderKoms(); } });
      api.images(id).then(p => { if (cur === id) { gal = p.filter(okPic); renderMod(); } }).catch(fail);
    }
    if (!S.member) link = null;
    else if (api && cur && link === null) { const id = cur; link = ''; api.link(id).then(l => { if (cur === id && S.member) { link = l; renderMod(); } }).catch(e => { if (cur === id) fail(e); }); }
    renderMod();
  }
  if (view === 'form') {
    const h = location.hash.slice(1), id = h.startsWith('uredi-') ? h.slice(6) : null, m = S.mods?.find(x => x.id === id);
    $('mf').hidden = !(S.upload && (!id || (m && mayEdit(m)))); $('f-title').textContent = id ? t.f_edit : t.f_new;
    if (api && !$('mf').hidden) openForm(id);
  }
}
$('kats').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { kat = b.dataset.k; renderList(); } };
$('q').oninput = $('sort').onchange = renderList;
addEventListener('hashchange', route);
texts(); route();
open(render, fail).then(a => { window.__splash?.(80); api = a; render(); }).catch(e => { S.mods ??= []; fail(e); render(); });
if (!demo && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
