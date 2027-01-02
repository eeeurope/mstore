{
const $ = s => document.querySelector(s), KEY = 'tnzndr1', W = 24, now = () => Date.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const today = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const fmt = n => { n = Math.floor(n); return n < 1e4 ? String(n) : n < 1e6 ? (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace('.0', '').replace('.', ',') + ' тис' : n < 1e9 ? (n / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + ' млн' : (n / 1e9).toFixed(1).replace('.', ',') + ' млрд'; };
const dur = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} год ${m} хв` : m ? `${m} хв ${s % 60 ? s % 60 + ' с' : ''}`.trim() : `${s} с`; };
const img = (id, a = '') => `<img src="${ART.icon(id)}" alt="${a}">`, money = n => `<span class="c">${img('coin', 'монет')}${fmt(n)}</span>`, stars = n => `<span class="c">${img('know', 'зірок')}${fmt(n)}</span>`;

// ---------- стан ----------
const fresh = () => ({ v: 1, born: now(), coins: 40, know: 0, seeds: 0, xp: 0, lvl: 1, size: 6, cap: 0, tiles: {}, inv: {}, n: {}, ach: {}, res: {}, mast: {}, box: {}, orders: [], q: null, gift: { d: 0, s: 0 }, fish: { e: 10, t: now() }, snd: 1, mus: 0, seed: 'shchavel', boost: 0, help: 0, sold: 0 });
let S = fresh(), occ = {}, objs = [], tool = 'hand', placing = null, sheet = null, ready4 = false;
const off = () => (W - S.size) / 2, own = (x, y) => x >= off() && y >= off() && x < W - off() && y < W - off(), k = (x, y) => x + ',' + y;
const R = id => S.res[id] || 0, cnt = (c, v = 1) => { S.n[c] = (S.n[c] || 0) + v; }, mx = (c, v) => { S.n[c] = Math.max(S.n[c] || 0, v); };
function starter() {
  const o = off(), t = now();
  for (const [x, y, c, late] of [[1, 2, 'shchavel', 1], [2, 2, 'shchavel', 1], [3, 2, 'shchavel', 1], [1, 3, 'redyska', 1], [2, 3, 'redyska', 1], [3, 3, null, 0]]) S.tiles[k(o + x, o + y)] = { k: 'p', c, t: t - (late ? 1e6 : 0), d: 1000, last: c, w: 0 };
  S.tiles[k(o + 1, o)] = { k: 't', c: 'slyva', t: t - 24e4, d: 3e5, w: 0 }; S.tiles[k(o + 4, o + 1)] = { k: 'd', c: 'lampa' }; S.tiles[k(o + 4, o + 4)] = { k: 'd', c: 'kvity' };
}
const snap = () => placing && placing.moved ? { ...S, tiles: { ...S.tiles, [placing.from]: placing.moved } } : S;
const save = () => { if (!ready4) return; try { localStorage.setItem(KEY, JSON.stringify(snap())); } catch (e) {} };
const load = d => { S = Object.assign(fresh(), d); };
function rebuild() {
  occ = {}; objs = [];
  for (const key in S.tiles) { const o = S.tiles[key], [x, y] = key.split(',').map(Number), s = o.k === 'b' ? 2 : 1; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) occ[k(x + i, y + j)] = key; objs.push({ x, y, s, o, z: x + y + (s - 1) + (o.k === 'p' || o.c === 'dorizhka' ? -.5 : 0) }); }
  for (let x = -7; x < W + 7; x++) for (let y = -7; y < W + 7; y++) if (!own(x, y)) { const h = hash(x + 'p' + y), far = Math.max(off() - x, off() - y, x - (W - off() - 1), y - (W - off() - 1)); if (h < (far > 2 ? .34 : .1) && far > 1) objs.push({ x, y, s: 1, pine: Math.floor(h * 1000) % 3, z: x + y }); else if (h > .86) objs.push({ x, y, s: 1, tuft: Math.floor(h * 1000) % 4, z: x + y - .6 }); }
  objs.sort((a, b) => a.z - b.z || a.x - b.x);
}
// ---------- час, погода, сезони ----------
const DAY = 720e3, phase = () => ((now() - S.born) / DAY + .58) % 1, night = () => phase() > .5, dayN = () => Math.floor((now() - S.born) / DAY + .58), season = () => Math.floor(dayN() / 6) % 4;
const weather = () => { const h = hash('w' + Math.floor(now() / 3e5)); return h < .24 ? (season() === 3 ? 'snow' : 'rain') : h < .36 ? 'mist' : 'clear'; };
const comfort = () => { let s = 0; for (const q in S.tiles) if (S.tiles[q].k === 'd') s += DECO[S.tiles[q].c][3]; return s; };
const cBonus = () => Math.min(.25, comfort() * .0008), mult = () => (1 + .03 * R('price')) * (1 + .06 * S.seeds) * (1 + cBonus());
const trend = id => .8 + .5 * hash(id + 'm' + dayN()), price = id => Math.max(1, Math.round(item(id).p * trend(id) * mult()));
const capMax = () => 120 + 60 * S.cap + 50 * R('store'), stock = () => Object.values(S.inv).reduce((a, b) => a + b, 0), capCost = () => Math.round(200 * 1.6 ** S.cap);
const need = l => Math.round(18 * l ** 1.85 + 12), landCost = () => Math.round(150 * 3.4 ** ((S.size - 6) / 2)), landLvl = () => [2, 5, 9, 13, 18, 23, 28, 34, 40][(S.size - 6) / 2];
const mastLvl = id => Math.min(10, Math.floor(Math.sqrt((S.mast[id] || 0) / 8)));

// ---------- звук ----------
let ac; const NOTE = { tap: [520], get: [660, 880], plant: [300, 380], water: [700, 560], coin: [880, 1175], no: [200, 160], lvl: [523, 659, 784, 1046], good: [659, 988], build: [220, 330, 440] };
function tone(f, at, len, vol, type) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
const snd = n => { if (S.snd && ac) NOTE[n].forEach((f, i) => tone(f, i * .07, .16, .07, 'triangle')); };
setInterval(() => { if (S.mus && ac && !document.hidden && Math.random() < .8) { const s = [220, 261.6, 293.7, 329.6, 392, 440, 523.3]; const f = s[Math.floor(Math.random() * 7)]; tone(f, 0, 2.6, .028, 'sine'); if (Math.random() < .35) tone(f / 2, .1, 3, .025, 'sine'); } }, 850);
const toast = m => { const L = $('#toast').lastChild; if (L && L.innerHTML === m) return; $('#toast').className = sheet ? 'up' : ''; const d = document.createElement('div'); d.innerHTML = m; $('#toast').append(d); while ($('#toast').children.length > 3) $('#toast').firstChild.remove(); setTimeout(() => d.remove(), 2600); };
const no = m => { snd('no'); toast(m); return false; };

// ---------- дохід, досвід ----------
const floats = [], fl = (x, y, id, n) => { if (floats.length < 40) floats.push({ x, y, id, n, t: now() }); };
function earn(n) { S.coins += n; cnt('earned', n); }
function xp(n) {
  S.xp += n * (1 + .04 * R('xp')) * (1 + .06 * S.seeds) * (now() < S.boost ? 2 : 1); let up = 0;
  while (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; up = 1; S.coins += 20 * S.lvl; S.know += 1; }
  if (up) { mx('level', S.lvl); snd('lvl'); const nw = [...Object.values(CROPS).filter(c => c[5] === S.lvl), ...Object.values(TREES).filter(c => c[5] === S.lvl), ...Object.values(PENS).filter(c => c[2] === S.lvl), ...Object.values(FACT).filter(c => c[2] === S.lvl)].map(c => c[0]); toast(`Рівень ${S.lvl}! ${nw.length ? 'Нове: ' + nw.join(', ') : '+' + 20 * S.lvl + ' монет'}`); while (S.orders.length < orderSlots()) S.orders.push(mkOrder()); }
}
const put = (id, n) => { S.inv[id] = (S.inv[id] || 0) + n; };
const take = (id, n) => { S.inv[id] -= n; if (S.inv[id] <= 0) delete S.inv[id]; };

// ---------- дії на полі ----------
const isReady = o => o.c && now() >= o.t + o.d, plantDef = o => o.k === 'p' ? CROPS[o.c] : TREES[o.c];
const growMs = (def) => def[1] * 1000 * (1 - .02 * R('grow')) * (def[6] === season() ? .8 : 1) * (def[6] === 4 ? (night() ? .5 : 1) : 1);
const wet = o => { if (o.w || !o.c || isReady(o)) return false; o.w = 1; o.d *= 1 - (.25 + .02 * R('water')); return true; };
function harvest(x, y, quiet) {
  const o = S.tiles[k(x, y)]; if (!o || !o.c || (o.k !== 'p' && o.k !== 't') || !isReady(o)) return false;
  if (stock() >= capMax()) { if (!quiet) no('Склад повний. Продай щось або розшир його.'); return false; }
  const id = o.c, def = plantDef(o), m = mastLvl(id); let n = o.k === 't' ? 4 : 2;
  if (o.f) n++; if (o.rot === 1) n++; if (o.rot === -1 && n > 1) n--;
  if (Math.random() < .04 * R('yield') + .04 * m) n++;
  if (night()) { cnt('night'); if (Math.random() < .06 + .01 * R('moon')) { n *= 3; cnt('moon'); S.know++; toast(`Місячний урожай! ${item(id).n} ×${n} і зірка знань`); } }
  put(id, n); fl(x, y, id, n); cnt('harvest'); if (id === 'shchavel' || id === 'slyva') cnt('h_' + id, n);
  S.mast[id] = (S.mast[id] || 0) + 1; if (mastLvl(id) > m) { cnt('mastery'); toast(`Майстерність: ${def[0]}, рівень ${m + 1}`); }
  xp(def[4] * (o.k === 't' ? 1.2 : 1));
  if (o.k === 'p') { o.last = id; o.c = null; o.w = o.f = 0; o.rot = 0; } else { o.t = now(); o.d = growMs(def); o.w = o.f = 0; }
  if (!quiet) snd('get'); return true;
}
function plow(x, y) { if (!own(x, y)) return outside(x, y); if (occ[k(x, y)]) return false; if (S.coins < 2) return no('Грядка коштує 2 монети'); S.coins -= 2; S.tiles[k(x, y)] = { k: 'p', c: null, t: 0, d: 0, w: 0 }; cnt('plow'); rebuild(); snd('plant'); return true; }
function plant(x, y) {
  const o = S.tiles[k(x, y)]; if (!o || o.k !== 'p' || o.c) return false; const def = CROPS[S.seed]; if (S.lvl < def[5]) return no('Ця рослина ще закрита');
  if (S.coins < def[2]) return no('Не вистачає монет на насіння. Продай урожай на складі.');
  S.coins -= def[2]; o.rot = o.last ? (o.last === S.seed ? ((o.same = (o.same || 0) + 1) >= 3 ? -1 : 0) : (o.same = 0, 1)) : 0; if (o.rot === 1) cnt('rot');
  o.c = S.seed; o.t = now(); o.d = growMs(def); o.w = 0; if (Math.random() < .1 * R('auto')) wet(o); cnt('plant'); snd('plant'); return true;
}
function water(x, y) { const o = S.tiles[k(x, y)]; if (!o || (o.k !== 'p' && o.k !== 't') || !wet(o)) return false; cnt('water'); xp(.3); snd('water'); return true; }
function fert(x, y) { const o = S.tiles[k(x, y)]; if (!o || (o.k !== 'p' && o.k !== 't') || !o.c || o.f || isReady(o)) return false; if (!S.inv.kompostik) return no('Немає компосту. Його роблять у Компостній ямі.'); take('kompostik', 1); o.f = 1; o.d *= .75; cnt('fert'); xp(1); snd('plant'); return true; }
function raze(x, y) { const key = occ[k(x, y)], o = S.tiles[key]; if (!o) return false; if (o.k === 'b') { openTile(key); return false; } if (o.k === 't') earn0(TREES[o.c][2] * .4); if (o.k === 'd') earn0(DECO[o.c][1] * .5); delete S.tiles[key]; rebuild(); snd('tap'); return true; }
const earn0 = n => { S.coins += Math.floor(n); };
const outside = () => { if (sheet) return false; open('land'); return false; };
const fits = (x, y, s) => { for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if (!own(x + i, y + j) || occ[k(x + i, y + j)]) return false; return true; };
const costOf = (kind, id) => kind === 't' ? TREES[id][2] : kind === 'd' ? DECO[id][1] : id === 'stavok' ? 800 : (PENS[id] || FACT[id])[1] * (1 + 2 * Object.values(S.tiles).filter(o => o.k === 'b' && o.c === id).length);
const nameOf = (kind, id) => kind === 't' ? TREES[id][0] : kind === 'd' ? DECO[id][0] : id === 'stavok' ? 'Ставок' : (PENS[id] || FACT[id])[0];
function place(x, y) {
  const { kind, id, moved } = placing, s = kind === 'b' ? 2 : 1; if (s === 2 && !fits(x, y, 2)) { const f = [[-1, 0], [0, -1], [-1, -1]].find(d => fits(x + d[0], y + d[1], 2)); if (f) { x += f[0]; y += f[1]; } }
  if (!fits(x, y, s)) return no(s === 2 ? 'Потрібне вільне місце 2 × 2' : 'Тут зайнято');
  if (moved) { S.tiles[k(x, y)] = moved; placing = null; rebuild(); hud(); snd('build'); return true; }
  const c = costOf(kind, id); if (S.coins < c) { placing = null; hud(); return no('Не вистачає монет'); } S.coins -= c;
  const o = { k: kind, c: id }; if (kind === 't') { o.t = now(); o.d = growMs(TREES[id]); o.w = 0; cnt('trees'); } if (kind === 'b') { cnt('build'); if (PENS[id]) o.a = 1; if (FACT[id]) o.q = []; if (id === 'pasika') { o.t = now(); } } if (kind === 'd') cnt('deco');
  S.tiles[k(x, y)] = o; xp(kind === 'b' ? 15 : kind === 't' ? 5 : 1); rebuild(); snd('build'); if (kind === 'b') placing = null; hud(); return true;
}
// тварини й майстерні
const penMs = id => PENS[id][6] * 1000 * (1 - .03 * R('anim')), penReady = o => o.t && now() >= o.t + penMs(o.c);
function collect(key) {
  const o = S.tiles[key], [x, y] = key.split(',').map(Number); let got = 0;
  if (PENS[o.c] && penReady(o)) { if (stock() >= capMax()) return no('Склад повний'); const n = o.a, id = PENS[o.c][5]; put(id, n); fl(x + .5, y + .5, id, n); cnt('animal', n); xp(3 * n + PENS[o.c][2]); o.t = o.c === 'pasika' ? now() : 0; got = 1; }
  if (o.q) { const dn = o.q.filter(q => q.e <= now()); for (const q of dn) { if (stock() >= capMax()) { no('Склад повний'); break; } const r = RECIPES.find(r => r.o === q.o); o.q.splice(o.q.indexOf(q), 1); put(r.o, 1); fl(x + .5, y + .5, r.o, 1); cnt('made'); if (r.o === 'zelborshch' || r.o === 'varslyva') cnt('m_' + r.o); xp(2 + item(r.o).p / 12); got = 1; } }
  if (got) snd('get'); return got;
}
const hasDone = o => o.k === 'b' && (PENS[o.c] ? penReady(o) : o.q && o.q.some(q => q.e <= now()));
const slots = () => 3 + R('queue'), rLvl = r => Math.max(FACT[r.b][2], ...Object.keys(r.need).map(i => CROPS[i] ? CROPS[i][5] : TREES[i] ? TREES[i][5] : 0));
// ---------- замовлення ----------
const orderSlots = () => clamp(3 + Math.floor(S.lvl / 6), 3, 6);
function mkOrder() {
  const b = {}; for (const q in S.tiles) { const o = S.tiles[q]; b[o.c] = 1; }
  let pool = Object.keys(CROPS).filter(c => CROPS[c][5] <= S.lvl && CROPS[c][5] > S.lvl - 14).concat(Object.keys(TREES).filter(t => b[t])); const g = Object.keys(PENS).filter(p => b[p]).map(p => PENS[p][5]).concat(RECIPES.filter(r => b[r.b] && rLvl(r) <= S.lvl).map(r => r.o)); pool = pool.concat(g, g);
  const n = Math.min(pool.length, 1 + NMT.R(S.lvl < 4 ? 2 : 3)), ids = NMT.shuf([...new Set(pool)]).slice(0, n), target = (22 + 16 * S.lvl ** 1.35) * (.7 + Math.random() * .8), items = {}; let val = 0;
  for (const id of ids) { const q = clamp(Math.round(target / n / item(id).p), 1, 24); items[id] = q; val += q * item(id).p; }
  return { w: CLIENTS[NMT.R(CLIENTS.length)], items, c: Math.round(val * 1.6 + 6), x: Math.round(val / 8 + 5), s: Math.random() < .25 ? 1 : 0, at: 0 };
}
const orderPay = o => Math.round(o.c * mult() * (1 + .04 * R('order'))), canOrder = o => o.at <= now() && Object.entries(o.items).every(([i, n]) => (S.inv[i] || 0) >= n);
// ---------- щоденне ----------
function daily() {
  const d = today(); if (S.q && S.q.d === d) return; cnt('days');
  S.q = { d, l: NMT.shuf(QUESTS.filter(q => q[3] <= S.lvl)).slice(0, 5).map(q => ({ c: q[0], n: q[1], g: Math.round(q[2] * (['earned'].includes(q[0]) ? S.lvl ** 1.5 : ['right', 'exams', 'orders'].includes(q[0]) ? 1 : 1 + S.lvl * .06)), b: S.n[q[0]] || 0, ok: 0 })), chest: 0 };
}
const giftReady = () => S.gift.d !== today(), qDone = q => (S.n[q.c] || 0) - q.b >= q.g;
const achTier = a => a[3].filter(v => (S.n[a[0]] || 0) >= v).length, achNew = () => ACH.some(a => achTier(a) > (S.ach[a[0]] || 0));
const topicsDone = () => { mx('topics', TOPICS.filter(t => NMT.prog(t, S.box) >= .8).length); };

// ---------- вікна ----------
const V = {}, open = (name, arg) => { sheet = { name, arg }; $('#back').hidden = false; draw2(); $('#body').scrollTop = 0; }, close = () => { sheet = null; $('#back').hidden = true; hud(); };
function draw2() { if (!sheet) return; const [h, b] = V[sheet.name](sheet.arg); $('#h').textContent = h; const s = $('#body').scrollTop; $('#body').innerHTML = b; $('#body').scrollTop = s; const on = $('#body .tabs .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60; hud(); }
const tabs = (l, cur, a) => `<div class="tabs">${l.map(([i, n]) => `<button class="${i === cur ? 'on' : ''}" data-a="${a}" data-v="${i}">${n}</button>`).join('')}</div>`;
const btn = (a, v, t, dis, cls = '') => `<button class="btn sm ${cls}" data-a="${a}" data-v="${v}" ${dis ? 'disabled' : ''}>${t}</button>`;
const bar = p => `<div class="bar"><i style="width:${clamp(p * 100, 0, 100)}%"></i></div>`;
const left = e => `<span data-end="${e}">${dur((e - now()) / 1000)}</span>`;
const SN = i => i === 4 ? 'нічна' : SEASONS[i].n.toLowerCase();
V.seeds = key => ['Що посіяти?', `<div class="grid">${Object.entries(CROPS).map(([id, c]) => { const l = S.lvl < c[5]; return `<button class="it ${l ? 'off' : ''} ${S.seed === id ? 'on' : ''}" data-a="seed" data-v="${id}" ${l ? 'disabled' : ''}>${img(id)}<b>${c[0]}</b>${l ? `<small>з ${c[5]} рівня</small>` : `${money(c[2])}<small>${dur(growMs(c) / 1000)}</small><small>${SN(c[6])}</small>`}</button>`; }).join('')}</div><p class="note">У своєму сезоні рослина росте на 20% швидше. Після іншої культури грядка дає на 1 більше, а та сама культура три рази поспіль виснажує ґрунт.</p>`];
V.shop = t => { t = t || 'b'; const L = { b: Object.keys(PENS).concat(Object.keys(FACT), 'stavok'), t: Object.keys(TREES), d: Object.keys(DECO) }[t], lv = id => t === 't' ? TREES[id][5] : t === 'd' ? DECO[id][2] : id === 'stavok' ? 5 : (PENS[id] || FACT[id])[2]; L.sort((a, b) => lv(a) - lv(b));
  return ['Магазин', tabs([['b', 'Будівлі'], ['t', 'Дерева'], ['d', 'Прикраси']], t, 'tabShop') + (t === 'd' ? `<p class="note">Затишок: ${comfort()}. Він додає ${(cBonus() * 100).toFixed(1).replace('.', ',')}% до цін (найбільше 25%).</p>` : t === 't' ? '<p class="note">Дерево саджаєш один раз, а плоди збираєш постійно.</p>' : '') + `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(104px,1fr))">${L.map(id => { const l = S.lvl < lv(id), c = costOf(t, id); return `<button class="it big ${l ? 'off' : ''}" data-a="buy" data-v="${t}:${id}" ${l ? 'disabled' : ''}><img src="${ART.thumb(t, id)}" alt=""><b>${nameOf(t, id)}</b>${l ? `<small>з ${lv(id)} рівня</small>` : money(c)}${t === 't' && !l ? `<small>${dur(growMs(TREES[id]) / 1000)}</small>` : ''}</button>`; }).join('')}</div>`]; };
V.store = () => { const l = Object.entries(S.inv).sort((a, b) => price(b[0]) * b[1] - price(a[0]) * a[1]); return ['Склад', `<div class="row"><div><b>${stock()} / ${capMax()} місць</b>${bar(stock() / capMax())}</div>${btn('cap', '', '+60 за ' + money(capCost()), S.coins < capCost())}</div>` + (l.length ? `<p class="note">Ціни змінюються щодня на фермі (раз на 12 хвилин). Стрілка вгору: зараз вигідно.</p>` + l.map(([id, n]) => { const t = trend(id); return `<div class="row">${img(id)}<div><b>${item(id).n} ×${n}</b><small>${price(id)} за штуку ${t > 1.12 ? '<span style="color:var(--sorrel)">▲ дорого</span>' : t < .92 ? '<span class="no">▼ дешево</span>' : ''}</small></div>${n > 1 ? btn('sell', id + ':1', '1', 0, 'alt') : ''}${btn('sell', id + ':' + n, 'Усе ' + money(price(id) * n))}</div>`; }).join('') + btn('sellAll', '', 'Продати все, що зараз дорого', !l.some(([id]) => trend(id) > 1.12), 'alt') : '<p class="note">Поки порожньо. Збери стиглий урожай, і він з’явиться тут.</p>')]; };
V.orders = () => ['Замовлення', '<p class="note">За замовлення платять більше, ніж на складі.</p>' + S.orders.map((o, i) => o.at > now() ? `<div class="row"><div><b>Новий покупець уже в дорозі</b><small>${left(o.at)}</small></div></div>` : `<div class="row"><div><b>${o.w}</b><div class="need">${Object.entries(o.items).map(([id, n]) => `<span class="c ${(S.inv[id] || 0) < n ? 'no' : ''}">${img(id)}${item(id).n} ${Math.min(S.inv[id] || 0, n)}/${n}</span>`).join('')}</div><div class="need">${money(orderPay(o))}<small>+${o.x} досвіду</small>${o.s ? stars(1) : ''}</div></div><div style="flex:none;display:grid;gap:6px">${btn('give', i, 'Віддати', !canOrder(o))}${btn('skip', i, 'Замінити', 0, 'alt')}</div></div>`).join('')];
const MORE = [['science', 'Наука', () => Object.keys(RES).some(r => S.know >= resCost(r) && R(r) < RES[r][2])], ['quest', 'Завдання дня', () => giftReady() || S.q.l.some(q => !q.ok && qDone(q)) || (!S.q.chest && S.q.l.every(q => q.ok))], ['ach', 'Досягнення', achNew], ['book', 'Книга рослин'], ['pond', 'Риболовля'], ['land', 'Земля'], ['moon', 'Новий місяць', () => S.lvl >= 20], ['eye', 'Без кнопок'], ['gear', 'Налаштування']];
V.more = () => ['Ще', `<div class="menu">${MORE.map(([i, n, d]) => `<button data-a="more" data-v="${i}" class="${d && d() ? 'dot' : ''}">${img(i)}${n}</button>`).join('')}</div>`];
const resCost = r => Math.round(RES[r][3] * (1 + R(r) * .7));
V.science = () => ['Наука', `<div class="row">${img('know')}<div><b>${S.know} зірок знань</b><small>Їх дають правильні відповіді, рівні й місячні врожаї</small></div></div>` + Object.entries(RES).map(([id, r]) => `<div class="row"><div><b>${r[0]}</b><small>${r[1]}</small>${bar(R(id) / r[2])}<small>${R(id)} з ${r[2]}</small></div>${R(id) < r[2] ? btn('learn', id, stars(resCost(id)), S.know < resCost(id)) : '<b>Готово</b>'}</div>`).join('')];
V.quest = () => ['Завдання дня', `<div class="row">${img('quest')}<div><b>Подарунок дня</b><small>Днів поспіль: ${S.gift.s}</small></div>${btn('gift', '', giftReady() ? 'Забрати' : 'Завтра', !giftReady())}</div>` + S.q.l.map((q, i) => { const v = Math.min(q.g, (S.n[q.c] || 0) - q.b); return `<div class="row"><div><b>${q.n}</b>${bar(v / q.g)}<small>${fmt(v)} / ${fmt(q.g)}</small></div>${q.ok ? '<b>Готово</b>' : btn('quest', i, `${money(40 + 25 * S.lvl)}`, !qDone(q))}</div>`; }).join('') + `<div class="row">${img('ach')}<div><b>Скриня за всі п’ять</b><small>10 зірок знань і 10 хвилин подвійного досвіду</small></div>${btn('chest', '', S.q.chest ? 'Взято' : 'Відкрити', S.q.chest || !S.q.l.every(q => q.ok))}</div>`];
V.ach = () => { const tot = ACH.reduce((s, a) => s + a[3].length, 0), got = ACH.reduce((s, a) => s + (S.ach[a[0]] || 0), 0); return ['Досягнення', `<div class="row"><div><b>${got} з ${tot}</b>${bar(got / tot)}</div>${btn('achAll', '', 'Забрати все', !achNew())}</div>` + ACH.map(a => { const c = S.ach[a[0]] || 0, t = achTier(a), v = S.n[a[0]] || 0, g = a[3][Math.min(c, a[3].length - 1)]; return `<div class="row"><div><b>${a[1]} ${c ? '· ' + c + ' ступінь' : ''}</b><small>${a[2]}</small>${bar(c >= a[3].length ? 1 : v / g)}<small>${c >= a[3].length ? 'Усі ступені пройдено' : fmt(v) + ' / ' + fmt(g)}</small></div>${t > c ? '<b style="color:var(--sorrel)">Нове</b>' : ''}</div>`; }).join('')]; };
V.book = () => ['Книга рослин', '<p class="note">Що частіше збираєш рослину, то вища майстерність. Кожен рівень дає ще 4% шансу на додатковий плід.</p><div class="grid">' + Object.entries({ ...CROPS, ...TREES }).map(([id, c]) => { const m = mastLvl(id), n = S.mast[id] || 0; return `<div class="it ${n ? '' : 'off'}">${img(id)}<b>${c[0]}</b><small>рівень ${m} з 10</small><div class="bar" style="width:100%"><i style="width:${m >= 10 ? 100 : (n - 8 * m * m) / (8 * (2 * m + 1)) * 100}%"></i></div><small>зібрано ${n}</small></div>`; }).join('') + '</div>'];
V.land = () => { const mxd = S.size >= W; return ['Земля', `<div class="row">${img('land')}<div><b>Зараз ${S.size} × ${S.size}</b><small>${mxd ? 'Це вся долина!' : `Наступна ділянка ${S.size + 2} × ${S.size + 2}, з ${landLvl()} рівня`}</small></div>${mxd ? '' : btn('land', '', money(landCost()), S.coins < landCost() || S.lvl < landLvl())}</div><p class="note">Нова земля додається з усіх боків.</p>`]; };
V.moon = () => { const g = Math.floor(S.lvl / 5); return ['Новий місяць', `<p>Коли місяць оновлюється, ферма починається спочатку, але ти отримуєш місячне насіння. Кожна насінина назавжди додає 6% до цін і досвіду.</p><div class="row">${img('moon')}<div><b>Маєш насінин: ${S.seeds}</b><small>Бонус +${S.seeds * 6}%</small></div></div><div class="rule"><b>Лишиться:</b> знання, наука, майстерність, досягнення, прогрес НМТ.<br><b>Зникне:</b> монети, рівень, склад, будівлі, земля.</div>${btn('moonAsk', '', S.lvl < 20 ? 'Відкриється з 20 рівня' : `Почати й отримати ${g}`, S.lvl < 20)}`]; };
V.moonAsk = () => ['Точно почати?', `<p>Монети, рівень, склад, будівлі й земля зникнуть. Повернути їх не можна.</p><div class="two">${btn('close', '', 'Ні, лишити', 0, 'alt')}${btn('reborn', '', 'Так, почати', 0, 'bad')}</div>`];
V.gear = () => ['Налаштування', `<div class="row"><div><b>Звуки</b></div>${btn('snd', '', S.snd ? 'Увімкнено' : 'Вимкнено', 0, S.snd ? '' : 'alt')}</div><div class="row"><div><b>Нічна музика</b></div>${btn('mus', '', S.mus ? 'Увімкнено' : 'Вимкнено', 0, S.mus ? '' : 'alt')}</div><div class="row"><div><b>Акаунт moon</b><small>${Moon.name() || 'ферма на всіх пристроях'}</small></div>${btn('moon', '', Moon.name() ? 'Відкрити' : 'Увійти')}</div><h3>Збереження</h3><p class="note">Гра зберігається сама на цьому пристрої. Щоб перенести ферму на інший, скопіюй код і встав його там.</p><textarea id="code" spellcheck="false" placeholder="Тут з’явиться код, або встав свій"></textarea><div class="two">${btn('exp', '', 'Показати код')}${btn('imp', '', 'Завантажити з коду', 0, 'alt')}</div><h3>Почати з нуля</h3>${btn('wipeAsk', '', 'Стерти ферму', 0, 'bad')}`];
V.wipeAsk = () => ['Стерти ферму?', `<p>Зникне все: і ферма, і прогрес НМТ. Повернути не можна.</p><div class="two">${btn('close', '', 'Ні, лишити', 0, 'alt')}${btn('wipe', '', 'Так, стерти', 0, 'bad')}</div>`];
V.tile = key => {
  const o = S.tiles[key]; if (!o) return ['Порожньо', ''];
  const mv = `<div class="two">${btn('move', key, 'Перемістити', 0, 'alt')}${btn('raze', key, 'Знести', 0, 'bad')}</div>`;
  if (o.k === 'p' || o.k === 't') { const d = plantDef(o); return [d[0], `<div class="row">${img(o.c)}<div><b>${isReady(o) ? 'Стигле!' : 'Ще росте'}</b><small>${isReady(o) ? 'Збирай' : 'Лишилося ' + left(o.t + o.d)}</small></div></div><div class="two">${btn('tw', key, o.w ? 'Полито' : 'Полити', o.w || isReady(o))}${btn('tf', key, o.f ? 'Удобрено' : `Компост (${S.inv.kompostik || 0})`, o.f || !S.inv.kompostik || isReady(o))}</div><p class="note">${o.k === 'p' ? (o.rot === 1 ? 'Сівозміна: +1 до врожаю.' : o.rot === -1 ? 'Ґрунт виснажений: −1. Посій щось інше.' : 'Полив і компост прискорюють ріст.') : 'Плоди з’являтимуться знову після кожного збору.'}</p>${btn(o.k === 't' ? 'raze' : 'dig', key, o.k === 't' ? 'Зрубати дерево' : 'Прибрати рослину', 0, 'alt')}`]; }
  if (o.k === 'd') return [DECO[o.c][0], `<p>Затишок +${DECO[o.c][3]}</p>${mv}`];
  if (o.c === 'stavok') return ['Ставок', `${btn('more', 'pond', 'Рибалити')}${mv}`];
  if (PENS[o.c]) { const p = PENS[o.c], fd = p[3] ? p[4] * o.a : 0, c = Math.round(p[1] * .35 * 1.5 ** o.a), r = penReady(o); return [p[0], `<div class="row">${img(p[5])}<div><b>${item(p[5]).n} ×${o.a}</b><small>${r ? 'Готово!' : o.t ? 'Лишилося ' + left(o.t + penMs(o.c)) : 'Тварини чекають на корм'}</small></div>${r ? btn('collect', key, 'Забрати') : !o.t ? btn('feed', key, 'Нагодувати', (S.inv[p[3]] || 0) < fd) : ''}</div>${p[3] ? `<p class="note">Корм: ${item(p[3]).n.toLowerCase()} ${S.inv[p[3]] || 0} / ${fd}</p>` : '<p class="note">Бджоли працюють самі.</p>'}<div class="row"><div><b>${o.c === 'pasika' ? 'Бджолосімей' : 'Тварин'}: ${o.a} з 8</b><small>Більше тварин, більше продукту</small></div>${o.a < 8 ? btn('more1', key, money(c), S.coins < c) : ''}</div>${mv}`]; }
  const f = FACT[o.c]; return [f[0], `<h3>У роботі ${o.q.length} з ${slots()}</h3>${o.q.length ? o.q.map(q => `<div class="row">${img(q.o)}<div><b>${item(q.o).n}</b><small>${q.e <= now() ? 'Готово!' : left(q.e)}</small></div></div>`).join('') + (hasDone(o) ? btn('collect', key, 'Забрати готове') : '') : '<p class="note">Обери рецепт нижче.</p>'}<h3>Рецепти</h3>${RECIPES.filter(r => r.b === o.c).map(r => { const l = S.lvl < rLvl(r), ok = !l && o.q.length < slots() && Object.entries(r.need).every(([i, n]) => (S.inv[i] || 0) >= n); return `<div class="row" ${l ? 'style="opacity:.55"' : ''}>${img(r.o)}<div><b>${item(r.o).n}</b><div class="need">${Object.entries(r.need).map(([i, n]) => `<span class="c ${(S.inv[i] || 0) < n ? 'no' : ''}">${img(i, item(i).n)}${S.inv[i] || 0}/${n}</span>`).join('')}</div><small>${l ? `з ${rLvl(r)} рівня` : `${dur(r.t * (1 - .03 * R('fact')))}, ціна ${price(r.o)}`}</small></div>${btn('cook', key + ':' + r.o, 'Робити', !ok)}</div>`; }).join('')}${mv}`];
};
const openTile = key => open('tile', key);
// риболовля
let cast = null; const regen = () => { const f = S.fish, g = Math.floor((now() - f.t) / 18e4); if (f.e >= 10) f.t = now(); else if (g > 0) { f.e = Math.min(10, f.e + g); f.t += g * 18e4; } };
V.pond = m => { regen(); const has = Object.values(S.tiles).some(o => o.c === 'stavok'); if (!has) return ['Риболовля', `<div class="row"><img src="${ART.thumb('b', 'stavok')}" alt=""><div><b>Спершу викопай ставок</b><small>Магазин, будівлі, з 5 рівня</small></div>${btn('tabShopOpen', 'b', 'У магазин')}</div>`]; return ['Риболовля', `<p class="note">Зупини смужку на зеленому. Що ближче до середини, то цінніша риба.</p><div id="fishbar"><b></b><i></i></div>${cast ? btn('hook', '', 'Підсікай!') : btn('cast', '', `Закинути вудку (черв’яків: ${S.fish.e})`, S.fish.e < 1)}<p class="note">Новий черв’як з’являється кожні 3 хвилини.</p>${m || ''}`]; };
// ---------- НМТ ----------
let Q = null;
V.school = () => ['Українська для НМТ', `<button class="row" data-a="exam" style="background:var(--sorrel);color:var(--dark)">${img('school')}<div><b style="font-size:19px">Пробний НМТ</b>20 завдань з усіх тем</div></button><p class="note">Правильна відповідь дає зірку знань і монети та прискорює всю ферму на ${30 + 10 * R('study')} с. Слова, де була помилка, повертаються частіше. Завдання авторські, для тренування.</p>` + G.map((g, i) => `<h3>${g} теми</h3>` + TOPICS.filter(t => t.g === i).map(t => { const p = NMT.prog(t, S.box); return `<button class="row" data-a="topic" data-v="${t.id}"><div><b>${t.n}</b>${bar(p)}</div><b>${Math.round(p * 100)}%</b></button>`; }).join('')).join('')];
V.topic = id => { const t = TOPICS.find(t => t.id === id); return [t.n, `<div class="rule">${t.rule}</div><p class="note">Засвоєно ${Math.round(NMT.prog(t, S.box) * 100)}%. У темі ${NMT.count(t)} ${NMT.count(t) % 10 === 1 && NMT.count(t) % 100 !== 11 ? 'картка' : [2, 3, 4].includes(NMT.count(t) % 10) && ![12, 13, 14].includes(NMT.count(t) % 100) ? 'картки' : 'карток'}.</p><button class="btn" data-a="train" data-v="${id}">Тренуватися, 10 завдань</button>${btn('school', '', 'Усі теми', 0, 'alt')}`]; };
function startQ(t) { const seen = new Set(); Q = { t, n: 0, ok: 0, run: 0, tot: t ? 10 : 20, bad: [], c0: S.coins, seen }; nextQ(); }
function nextQ() { const t = Q.t || TOPICS[(Q.o = Q.o || NMT.shuf(TOPICS.map((_, i) => i)))[Q.n % TOPICS.length]]; let q, g = 0; do q = NMT.next(t, S.box, Q.cur && Q.cur.key); while (Q.seen.has(q.key) && g++ < 12); Q.seen.add(q.key); Q.cur = q; Q.pick = -1; open('quiz'); }
V.quiz = () => { const c = Q.cur, p = Q.pick; return [Q.t ? Q.t.n : 'Пробний НМТ', `<div><small class="note">Завдання ${Q.n + 1} з ${Q.tot}. Правильних: ${Q.ok}</small>${bar((Q.n + (p >= 0)) / Q.tot)}</div><p class="q">${c.q}</p>${c.opts.map((o, i) => `<button class="op ${p >= 0 ? i === c.a ? 'ok' : i === p ? 'err' : '' : ''}" data-a="ans" data-v="${i}" ${p >= 0 ? 'disabled' : ''}>${o}</button>`).join('')}${p >= 0 ? `<div class="rule"><b>${p === c.a ? 'Так!' : 'Не зовсім.'}</b> ${c.ex}</div><button class="btn" data-a="nextQ">${Q.n + 1 < Q.tot ? 'Далі' : 'Результат'}</button>${p !== c.a ? `<details class="note"><summary>Пояснити правило</summary><div class="rule" style="margin-top:8px">${c.t.rule}</div></details>` : ''}` : ''}`]; };
V.result = () => { const p = Math.round(Q.ok / Q.tot * 100); return ['Результат', `<div class="score">${Q.ok} / ${Q.tot}</div><p style="text-align:center">${p >= 90 ? 'Чудово, майже без помилок.' : p >= 60 ? 'Добре! Повтори те, що нижче.' : 'Почни з правила, а потім спробуй ще раз.'}</p><p class="note" style="text-align:center">Зароблено ${fmt(S.coins - Q.c0)} монет і ${Q.ok} зірок знань</p>${Q.bad.length ? '<h3>Варто повторити</h3>' + Q.bad.map(b => `<div class="row"><div><small>${b.t.n}</small><div>${b.ex}</div></div></div>`).join('') : ''}<div class="two">${btn(Q.t ? 'train' : 'exam', Q.t ? Q.t.id : '', 'Ще раз')}${btn('school', '', 'Усі теми', 0, 'alt')}</div>`]; };
const speed = ms => { for (const q in S.tiles) { const o = S.tiles[q]; if (o.t) o.t -= ms; if (o.q) o.q.forEach(z => z.e -= ms); } };

// ---------- кнопки ----------
const A = {
  moon() { close(); Moon.open(); },
  close, hint() { }, tool(v) { placing = null; tool = v; if (v === 'seed') open('seeds'); hud(); }, nav(v) { if (v === 'store' || v === 'shop' || v === 'orders' || v === 'school' || v === 'more') open(v); },
  seed(id) { S.seed = id; tool = 'seed'; const key = sheet.arg; if (key) plant(...key.split(',').map(Number)); close(); }, tabShop(v) { sheet.arg = v; draw2(); $('#body').scrollTop = 0; }, tabShopOpen(v) { open('shop', v); },
  buy(v) { const [kind, id] = v.split(':'); if (S.coins < costOf(kind, id)) return no('Не вистачає монет'); placing = { kind, id }; close(); }, placeEnd() { if (placing && placing.moved) return no('Спершу постав будівлю'); placing = null; hud(); },
  cap() { if (S.coins < capCost()) return; S.coins -= capCost(); S.cap++; snd('build'); draw2(); }, sell(v) { const [id, n] = v.split(':'), q = Math.min(+n, S.inv[id] || 0); if (!q) return draw2(); earn(price(id) * q); take(id, q); S.sold++; snd('coin'); draw2(); },
  sellAll() { for (const id of Object.keys(S.inv)) if (trend(id) > 1.12) { earn(price(id) * S.inv[id]); delete S.inv[id]; S.sold++; } snd('coin'); draw2(); },
  give(i) { const o = S.orders[i]; if (!canOrder(o)) return; for (const id in o.items) take(id, o.items[id]); earn(orderPay(o)); xp(o.x); S.know += o.s; cnt('orders'); snd('coin'); S.orders[i] = mkOrder(); S.orders[i].at = now() + 2e4; draw2(); }, skip(i) { S.orders[i] = mkOrder(); S.orders[i].at = now() + 6e4; draw2(); },
  more(v) { if (v === 'eye') { close(); return A.photo(); } open(v); }, photo() { const h = !$('#dock').hidden; $('#dock').hidden = $('#hud').hidden = h; $('#unhide').hidden = !h; },
  learn(id) { const c = resCost(id); if (S.know < c || R(id) >= RES[id][2]) return; S.know -= c; S.res[id] = R(id) + 1; cnt('res'); snd('lvl'); draw2(); },
  gift() { if (!giftReady()) return; const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() * 1e4 + (y.getMonth() + 1) * 100 + y.getDate(); S.gift.s = S.gift.d === yd ? S.gift.s + 1 : 1; S.gift.d = today(); const m = Math.min(7, S.gift.s), c = 30 * m * Math.ceil(S.lvl / 2); S.coins += c; S.know += m; snd('coin'); toast(`Подарунок: ${c} монет, зірок знань: ${m}`); draw2(); },
  quest(i) { const q = S.q.l[i]; if (q.ok || !qDone(q)) return; q.ok = 1; earn(40 + 25 * S.lvl); S.know += 2; xp(10 + 4 * S.lvl); cnt('quests'); snd('coin'); draw2(); }, chest() { if (S.q.chest || !S.q.l.every(q => q.ok)) return; S.q.chest = 1; S.know += 10; S.boost = now() + 6e5; snd('lvl'); toast('Подвійний досвід на 10 хвилин!'); draw2(); },
  achAll() { let c = 0, s = 0; for (const a of ACH) { const t = achTier(a); for (let i = S.ach[a[0]] || 0; i < t; i++) { c += 50 * 3 ** i; s += 1 + i; } if (t) S.ach[a[0]] = t; } if (!s) return; S.coins += c; S.know += s; snd('lvl'); toast(`+${fmt(c)} монет, зірок знань: ${s}`); draw2(); },
  land() { if (S.size >= W || S.coins < landCost() || S.lvl < landLvl()) return; S.coins -= landCost(); S.size += 2; cnt('land'); rebuild(); snd('build'); toast('Ферма побільшала!'); draw2(); },
  moonAsk() { open('moonAsk'); }, reborn() { if (S.lvl < 20) return; const g = Math.floor(S.lvl / 5); Object.assign(S, { seeds: S.seeds + g, coins: 40 + g * 20, xp: 0, lvl: 1, size: 6, cap: 0, tiles: {}, inv: {}, seed: 'shchavel', orders: [] }); cnt('reborn'); begin(); close(); center(); snd('lvl'); toast('Новий місяць зійшов!'); },
  snd() { S.snd ^= 1; draw2(); }, mus() { S.mus ^= 1; draw2(); }, exp() { $('#code').value = btoa(unescape(encodeURIComponent(JSON.stringify(snap())))); $('#code').select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} toast(ok ? 'Код скопійовано' : 'Виділи код і скопіюй його'); },
  imp() { try { const d = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (!valid(d)) throw 0; load(d); begin(); close(); center(); toast('Ферму завантажено'); } catch (e) { no('Цей код не підходить. Перевір, чи скопійовано його повністю.'); } },
  wipeAsk() { open('wipeAsk'); }, wipe() { S = fresh(); begin(); close(); center(); },
  tw(key) { water(...key.split(',').map(Number)); draw2(); }, tf(key) { fert(...key.split(',').map(Number)); draw2(); }, dig(key) { const o = S.tiles[key]; o.c = null; o.w = o.f = 0; close(); },
  raze(key) { const o = S.tiles[key]; if (o.k === 'b') { if (!sheet.sure) { sheet.sure = 1; toast('Повернеться 40% ціни. Натисни ще раз, щоб знести.'); return; } earn0((o.c === 'stavok' ? 800 : (PENS[o.c] || FACT[o.c])[1]) * .4); delete S.tiles[key]; rebuild(); } else raze(...key.split(',').map(Number)); close(); },
  move(key) { const o = S.tiles[key]; delete S.tiles[key]; rebuild(); placing = { kind: o.k, id: o.c, moved: o, from: key }; close(); }, collect(key) { collect(key); draw2(); },
  feed(key) { const o = S.tiles[key], p = PENS[o.c], n = p[4] * o.a; if (o.t || (S.inv[p[3]] || 0) < n) return; take(p[3], n); o.t = now(); snd('plant'); draw2(); }, more1(key) { const o = S.tiles[key], c = Math.round(PENS[o.c][1] * .35 * 1.5 ** o.a); if (S.coins < c || o.a >= 8) return; if (o.t && o.c !== 'pasika') return no('Спершу забери продукт, а потім додай тварину'); S.coins -= c; o.a++; snd('build'); draw2(); },
  cook(v) { const i = v.lastIndexOf(':'), o = S.tiles[v.slice(0, i)], r = RECIPES.find(r => r.o === v.slice(i + 1)); if (o.q.length >= slots() || !Object.entries(r.need).every(([a, n]) => (S.inv[a] || 0) >= n)) return; for (const a in r.need) take(a, r.need[a]); const st = Math.max(now(), ...o.q.map(q => q.e)); o.q.push({ o: r.o, e: st + r.t * 1000 * (1 - .03 * R('fact')) }); snd('build'); draw2(); },
  cast() { regen(); if (S.fish.e < 1) return; if (S.fish.e === 10) S.fish.t = now(); S.fish.e--; cast = { c: .2 + Math.random() * .6, w: .09 + .012 * R('fish'), t: performance.now(), v: .7 + Math.random() * .5 }; sheet.arg = ''; draw2(); anim(); },
  hook() { if (!cast) return; const d = Math.abs(cast.p - cast.c) / cast.w; cast = null; let m; if (d > 1) { snd('no'); m = '<p class="q">Зірвалася! Спробуй ще.</p>'; } else { const l = FISH.filter(f => f[1] <= Math.max(5, S.lvl)); const i = clamp(Math.floor((1 - d) * l.length * (.6 + Math.random() * .6)), 0, l.length - 1), id = l[i][0]; put(id, 1); cnt('fish'); xp(4 + item(id).p / 10); snd('good'); m = `<div class="row">${img(id)}<div><b>${item(id).n}</b><small>Уже на складі, ціна ${price(id)}</small></div></div>`; } sheet.arg = m; draw2(); },
  school() { open('school'); }, topic(id) { open('topic', id); }, train(id) { startQ(TOPICS.find(t => t.id === id)); }, exam() { startQ(null); },
  ans(i) { if (Q.pick >= 0) return; Q.pick = +i; const c = Q.cur, ok = Q.pick === c.a; if (ok) { Q.ok++; S.run = (S.run || 0) + 1; mx('best', S.run); cnt('right'); S.box[c.key] = Math.min(2, (S.box[c.key] || 0) + 1); S.know++; earn(Math.round((6 + 3 * S.lvl) * (1 + Math.min(10, S.run) * .1))); xp(4 + S.lvl); speed(1000 * (30 + 10 * R('study'))); snd('good'); } else { S.run = 0; S.box[c.key] = 0; Q.bad.push(c); snd('no'); } topicsDone(); draw2(); const b = $('#body'); b.scrollTop = b.scrollHeight; },
  nextQ() { Q.n++; if (Q.n < Q.tot) return nextQ(); if (!Q.t) { cnt('exams'); if (Q.ok >= 18) cnt('perfect'); } open('result'); }
};
const valid = d => d && typeof d === 'object' && d.tiles && typeof d.tiles === 'object' && d.inv && d.n && Number.isFinite(d.coins) && Number.isFinite(d.lvl) && Number.isFinite(d.born) && d.size >= 6 && d.size <= W && Object.values(d.tiles).every(o => o && (o.k === 'p' ? !o.c || CROPS[o.c] : o.k === 't' ? TREES[o.c] : o.k === 'd' ? DECO[o.c] : o.k === 'b' && (o.c === 'stavok' || PENS[o.c] || FACT[o.c]))) && Object.keys(d.inv).every(i => (CROPS[i] || TREES[i] || GOODS[i]) && Number.isFinite(d.inv[i])) && Number.isFinite(d.size) && d.size % 2 === 0 && (CROPS[d.seed] || !d.seed) && (d.orders || []).every(o => Object.keys(o.items).every(i => CROPS[i] || TREES[i] || GOODS[i]) && CLIENTS.includes(o.w)) && (d.q === null || !d.q || d.q.l.every(q => QUESTS.some(z => z[1] === q.n)));
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); else if (e.target.id === 'back') close(); });
addEventListener('keydown', e => { if (e.key === 'Escape') window.goBack(); });
window.goBack = () => { if (!$('#unhide').hidden) { A.photo(); return true; } if (sheet) { const s = sheet.name; if (s === 'quiz' || s === 'topic' || s === 'result') open('school'); else if (MORE.some(m => m[0] === s)) open('more'); else close(); return true; } if (placing && !placing.moved) { placing = null; hud(); return true; } if (tool !== 'hand') { A.tool('hand'); return true; } save(); return false; };
function anim() { if (!cast || !sheet || sheet.name !== 'pond') { cast = null; return; } const t = (performance.now() - cast.t) / 1000 * cast.v; cast.p = 1 - Math.abs(t % 2 - 1); const z = $('#fishbar b'), i = $('#fishbar i'); if (z) { z.style.left = (cast.c - cast.w) * 100 + '%'; z.style.width = cast.w * 200 + '%'; i.style.left = `calc(${cast.p * 100}% - 3px)`; } requestAnimationFrame(anim); }

// ---------- верхня панель ----------
const TOOLS = [['hand', 'Рука'], ['scythe', 'Коса'], ['plow', 'Грядка'], ['seed', 'Посів'], ['water', 'Полив'], ['fert', 'Компост'], ['dozer', 'Знести']], NAV = [['shop', 'Магазин'], ['store', 'Склад'], ['order', 'Замовлення', 'orders'], ['school', 'НМТ'], ['more', 'Ще']];
const STEPS = [['Торкнись стиглого щавлю, щоб зібрати його', () => S.n.harvest >= 1], ['Обери «Посів», вибери рослину й проведи пальцем по грядках', () => S.n.plant >= 3], ['Обери «Полив» і полий паростки: ростимуть швидше', () => S.n.water >= 2], ['Відкрий «Склад» і продай щось', () => S.sold >= 1], ['Обери «Грядка» і зорай ще дві клітинки', () => S.n.plow >= 2], ['Відкрий «НМТ» і дай 5 правильних відповідей', () => S.n.right >= 5], ['Виконай перше замовлення', () => S.n.orders >= 1], ['Збери сливи з дерева', () => S.n.h_slyva >= 1], ['Витрать зірки знань: «Ще», потім «Наука»', () => S.n.res >= 1], ['Збудуй першу будівлю в магазині', () => S.n.build >= 1], ['Розшир землю: «Ще», потім «Земля»', () => S.n.land >= 1]];
let hudKey = '';
function hud() {
  while (S.help < STEPS.length && STEPS[S.help][1]()) S.help++;
  $('#coins').textContent = fmt(S.coins); $('#know').textContent = fmt(S.know); $('#lv i').style.width = S.xp / need(S.lvl) * 100 + '%'; $('#lv span').textContent = S.lvl + ' рівень';
  const w = { rain: 'дощ поливає грядки', snow: 'сніг', mist: 'туман', clear: night() ? 'ясна ніч' : 'ясно' }[weather()], sk = `${SEASONS[season()].n}, ${w}${now() < S.boost ? ', досвід ×2' : ''}`; if ($('#sky').textContent !== sk) $('#sky').textContent = sk;
  $('#hint').hidden = S.help >= STEPS.length || !!placing; if (S.help < STEPS.length) $('#hint').textContent = STEPS[S.help][0];
  $('#place').hidden = !placing; if (placing) $('#place span').textContent = `${nameOf(placing.kind, placing.id)}: торкнись вільного місця`; $('#place button').hidden = !!(placing && placing.moved);
  const od = S.orders.some(canOrder), md = S.q && MORE.some(m => m[2] && m[0] !== 'moon' && m[2]()), key = [tool, S.seed, od, md].join(); if (key === hudKey) return; hudKey = key;
  $('#tools').innerHTML = TOOLS.map(([i, n]) => `<button data-a="tool" data-v="${i}" class="${tool === i ? 'on' : ''}" aria-pressed="${tool === i}">${img(i === 'seed' && tool === 'seed' ? S.seed : i === 'fert' ? 'kompostik' : i)}${n}</button>`).join('');
  $('#nav').innerHTML = NAV.map(([i, n, v]) => `<button data-a="nav" data-v="${v || i}" class="${(i === 'order' && od) || (i === 'more' && md) ? 'dot' : ''}">${img(i)}${n}</button>`).join('');
}
// ---------- камера й дотики ----------
const cv = $('#cv'), g = cv.getContext('2d'); let vw, vh, dpr, cam = { x: 0, y: 0, z: 1 };
const size = () => { dpr = Math.min(2, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr; };
const iso = (x, y) => [(x - y) * 48, (x + y) * 24], center = () => { [cam.x, cam.y] = iso(W / 2 - .5, W / 2 - .5); cam.z = clamp(Math.min(vw / (S.size * 96), (vh - 270) / (S.size * 48 + 60)) * 1.02, .32, 1.6); };
const toTile = (px, py) => { const wx = (px - vw / 2) / cam.z + cam.x, wy = (py - vh / 2 + 10) / cam.z + cam.y; return [Math.round((wx / 48 + wy / 24) / 2), Math.round((wy / 24 - wx / 48) / 2)]; };
function act(x, y) { let done = false; const f = { scythe: () => { const r = R('scythe'); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) done = harvest(x + i, y + j, i || j) || done; }, plow: () => done = plow(x, y), seed: () => done = plant(x, y), water: () => done = water(x, y), fert: () => done = fert(x, y), dozer: () => done = raze(x, y) }[tool]; if (f) f(); return done; }
function tap(px, py) {
  let [x, y] = toTile(px, py); if (placing) return place(x, y);
  if (tool !== 'hand') { act(x, y); return; }
  // високі дерева й будинки: торкання по кроні
  let key = occ[k(x, y)]; for (const d of [1, 2]) { const q = occ[k(x + d, y + d)], o = S.tiles[q]; if (o && (o.k === 't' || (o.k === 'b' && d === 1)) && (!key || S.tiles[key].k === 'd')) { key = q; [x, y] = q.split(',').map(Number); break; } }
  const o = S.tiles[key]; if (!o) return own(x, y) ? 0 : (x > off() - 3 && y > off() - 3 && x < W - off() + 2 && y < W - off() + 2 ? open('land') : 0);
  if (o.k === 'p') { if (!o.c) return open('seeds', key); return isReady(o) ? harvest(x, y) : openTile(key); }
  if (o.k === 't') return isReady(o) ? harvest(x, y) : openTile(key); if (o.k === 'b' && hasDone(o)) return collect(key); openTile(key);
}
const pt = new Map(); let mode, st, lastT, pinch;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) { st = [e.clientX, e.clientY, cam.x, cam.y]; mode = 'wait'; lastT = null; } else { mode = 'pinch'; const [a, b] = [...pt.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; } });
cv.addEventListener('pointermove', e => {
  if (!pt.has(e.pointerId)) return; const prev = pt.get(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]);
  if (mode === 'pinch' && pt.size > 1) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; cam.x -= (m[0] - pinch.m[0]) / cam.z; cam.y -= (m[1] - pinch.m[1]) / cam.z; pinch.m = m; zoom(pinch.z * d / Math.max(20, pinch.d), m[0], m[1]); return; }
  if (mode === 'wait' && Math.hypot(e.clientX - st[0], e.clientY - st[1]) > 9) mode = tool === 'hand' || placing ? 'pan' : 'paint';
  if (mode === 'pan') { cam.x = st[2] - (e.clientX - st[0]) / cam.z; cam.y = st[3] - (e.clientY - st[1]) / cam.z; lim(); }
  if (mode === 'paint') { const from = lastT ? prev : st, n = Math.max(1, Math.ceil(Math.hypot(e.clientX - from[0], e.clientY - from[1]) / 10)); for (let i = 0; i <= n; i++) { const [x, y] = toTile(from[0] + (e.clientX - from[0]) * i / n, from[1] + (e.clientY - from[1]) * i / n), q = k(x, y); if (q !== lastT) { lastT = q; if (own(x, y) && !(tool === 'dozer' && S.tiles[occ[q]] && S.tiles[occ[q]].k === 'b')) act(x, y); } } }
});
const up = e => { if (!pt.has(e.pointerId)) return; pt.delete(e.pointerId); if (mode === 'wait' && e.type === 'pointerup') { tap(e.clientX, e.clientY); hud(); } if (!pt.size) mode = null; else mode = 'done'; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
const lim = () => { const [cx, cy] = iso(W / 2, W / 2); cam.x = clamp(cam.x, cx - S.size * 52 - 100, cx + S.size * 52 + 100); cam.y = clamp(cam.y, cy - S.size * 26 - 100, cy + S.size * 26 + 100); };
function zoom(z, px, py) { z = clamp(z, .3, 2.4); const a = (px - vw / 2), b = (py - vh / 2 + 10); cam.x += a / cam.z - a / z; cam.y += b / cam.z - b / z; cam.z = z; lim(); }
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(cam.z * (e.deltaY < 0 ? 1.12 : .89), e.clientX, e.clientY); }, { passive: false });
// ---------- малювання ----------
const imgs = {}, im = id => { if (!imgs[id]) { imgs[id] = new Image(); imgs[id].src = ART.icon(id); } return imgs[id]; };
const dr = (s, x, y, sc = 1) => { g.drawImage(s, x - s.ox * sc, y - s.oy * sc, s.W * sc, s.H * sc); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let lastF = 0;
function frame(ts) {
  requestAnimationFrame(frame); if (document.hidden || ts - lastF < (sheet || !$('#title').hidden ? 160 : 30)) return; lastF = ts;
  const T = now(), t = calm ? 0 : T / 1000, p = phase(), dark = p > .5 ? Math.min(1, (p - .5) / .06, (1 - p) / .06) : 0, sea = season();
  const base = ['#4f9a4e', '#5aa648', '#8f9a45', '#86a69c'][sea], outc = ART.mix(base, '#1d3a40', .22);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = outc; g.fillRect(0, 0, vw, vh); const z = cam.z; g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (vw / 2 - cam.x * z), dpr * (vh / 2 - 10 - cam.y * z));
  const x0 = cam.x - vw / 2 / z - 110, x1 = cam.x + vw / 2 / z + 110, y0 = cam.y - vh / 2 / z - 60, y1 = cam.y + vh / 2 / z + 150;
  const o = off(), e = W - o, c = [iso(o - .5, o - .5), iso(e - .5, o - .5), iso(e - .5, e - .5), iso(o - .5, e - .5)]; const dia = (d, col) => { g.beginPath(); c.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1] + d)); g.closePath(); g.fillStyle = col; g.fill(); };
  dia(12, ART.mix(base, '#2a1b3a', .55)); dia(0, ART.mix(base, '#fff6a0', .13)); g.fillStyle = 'rgba(255,255,200,.07)'; g.beginPath(); for (let x = o; x < e; x++) for (let y = o + (x & 1); y < e; y += 2) { const [a, b] = iso(x, y); g.moveTo(a, b - 24); g.lineTo(a + 48, b); g.lineTo(a, b + 24); g.lineTo(a - 48, b); } g.fill();
  const lights = [], bub = [];
  for (const q of objs) {
    const [a, b0] = iso(q.x, q.y), b = b0 + (q.s - 1) * 24; if (a < x0 - 40 || a > x1 + 40 || b < y0 - 40 || b > y1 + 40) continue;
    if (q.pine !== undefined) { dr(ART.pine(q.pine), a, b); continue; } if (q.tuft !== undefined) { dr(ART.tuft(q.tuft), a, b); continue; }
    const v = q.o, d = v.d ? (T - v.t) / v.d : 0;
    if (v.k === 'p') { dr(ART.soil(v.w ? 1 : 0), a, b); if (v.c) { const r = d >= 1, s = r ? 1 + .035 * Math.sin(t * 3 + q.x + q.y) : 1; dr(ART.crop(v.c, r ? 2 : d > .4 ? 1 : 0), a, b, s); if (r && v.c === 'misiatska') lights.push([a, b - 14, 70, 'rgba(159,232,223,.8)']); } }
    else if (v.k === 't') dr(ART.tree(v.c, d >= 1 ? 2 : d > .45 ? 1 : 1), a, b, d >= 1 ? 1 + .012 * Math.sin(t * 2 + q.x) : .97);
    else if (v.k === 'd') { dr(ART.deco(v.c), a, b); const L = { lampa: ['rgba(255,226,140,.95)', 66, 150], hrybky: ['rgba(110,240,215,.85)', 20, 110], krystal: ['rgba(190,235,255,.85)', 36, 140], fontan: ['rgba(140,220,240,.45)', 20, 100] }[v.c]; if (L) lights.push([a, b - L[1], L[2], L[0]]); }
    else { dr(ART.build(v.c), a, b); if (PENS[v.c]) { const sp = PENS[v.c][7]; if (sp !== 'bee') for (let i = 0; i < Math.min(6, v.a); i++) { const an = ART.animal(sp), ax = a + [-34, 32, 0, -52, 52, 6][i] + Math.sin(t * .4 + i * 2 + q.x) * 6, ay = b + [12, 10, 28, 0, -2, 14][i]; g.save(); g.translate(ax, ay); if (Math.cos(t * .4 + i * 2 + q.x) < 0) g.scale(-1, 1); dr(an, 0, sp === 'hen' || sp === 'duck' ? -Math.abs(Math.sin(t * 3 + i)) * 2 : 0); g.restore(); } dr(ART.penFront(), a, b); } else if (v.c !== 'stavok' && v.c !== 'kompost') lights.push([a + 42, b - 4, 120, 'rgba(255,220,130,.8)']); if (hasDone(v)) bub.push([a, b - 96, PENS[v.c] ? PENS[v.c][5] : v.q[0].o]); else if (PENS[v.c] && !v.t) bub.push([a, b - 96, PENS[v.c][3]]); }
  }
  // ніч і світло
  g.setTransform(dpr, 0, 0, dpr, 0, 0); const wt = weather();
  if (dark > 0) { g.globalCompositeOperation = 'multiply'; g.fillStyle = ART.mix('#ffffff', '#a39be2', dark); g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = 'lighter'; g.globalAlpha = dark * .6; for (const [a, b, r, col] of lights) { const x = (a - cam.x) * z + vw / 2, y = (b - cam.y) * z + vh / 2 - 10, s = r * z; g.drawImage(ART.glow(col), x - s, y - s, s * 2, s * 2); }
    const gl = ART.glow('rgba(214,255,150,1)'); for (let i = 0; i < 16; i++) { const x = (hash('fx' + i) * vw + Math.sin(t * .3 + i * 3) * 46), y = (hash('fy' + i) * vh * .8 + 60 + Math.cos(t * .4 + i) * 30), s = 7 + 5 * Math.sin(t * 2 + i * 1.7); g.drawImage(gl, x - s, y - s, s * 2, s * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (wt === 'rain') { g.strokeStyle = 'rgba(190,215,255,.5)'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 70; i++) { const y = (hash('ry' + i) * vh + t * 640) % (vh + 30), x = (hash('rx' + i) * (vw + 60) - y * .12 + vw) % (vw + 40); g.moveTo(x, y - 14); g.lineTo(x - 2.5, y); } g.stroke(); }
  if (wt === 'snow') { g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 60; i++) { const y = (hash('ry' + i) * vh + t * 46) % vh, x = (hash('rx' + i) * vw + Math.sin(t + i) * 18); g.beginPath(); g.arc(x, y, 1.4 + hash(i) * 1.8, 0, 7); g.fill(); } }
  if (wt === 'mist') { g.fillStyle = 'rgba(225,215,245,.13)'; g.fillRect(0, 0, vw, vh); }
  for (const [a, b, id] of bub) { const x = (a - cam.x) * z + vw / 2, y = (b - cam.y) * z + vh / 2 - 10 + Math.sin(t * 3 + a) * 3; g.fillStyle = '#fff7df'; g.strokeStyle = '#25163b'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill(); g.stroke(); const m = im(id); if (m.complete && m.naturalWidth) g.drawImage(m, x - 13, y - 13, 26, 26); }
  if (placing) { const s = placing.kind === 'b' ? 2 : 1; g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (vw / 2 - cam.x * z), dpr * (vh / 2 - 10 - cam.y * z)); g.fillStyle = 'rgba(246,242,200,.24)'; g.beginPath(); for (let x = o; x < e; x++) for (let y = o; y < e; y++) if (fits(x, y, 1) && (s === 1 || [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(d => fits(x + d[0], y + d[1], 2)))) { const [a, b] = iso(x, y); g.moveTo(a, b - 22); g.lineTo(a + 44, b); g.lineTo(a, b + 22); g.lineTo(a - 44, b); } g.fill(); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  for (let i = floats.length; i--;) { const f = floats[i], q = (T - f.t) / 1000; if (q > 1) { floats.splice(i, 1); continue; } const [a, b] = iso(f.x, f.y), x = (a - cam.x) * z + vw / 2, y = (b - cam.y) * z + vh / 2 - 30 - q * 46, m = im(f.id); g.globalAlpha = 1 - q * q; if (m.complete && m.naturalWidth) g.drawImage(m, x - 26, y - 14, 28, 28); g.font = '900 19px Rubik,sans-serif'; g.lineWidth = 4; g.strokeStyle = '#25163b'; g.strokeText('+' + f.n, x + 4, y + 7); g.fillStyle = '#fbf6e4'; g.fillText('+' + f.n, x + 4, y + 7); g.globalAlpha = 1; }
}
// ---------- запуск ----------
function begin() { placing = null; tool = 'hand'; cast = null; if (!Object.keys(S.tiles).length) starter(); while (S.orders.length < orderSlots()) S.orders.push(mkOrder()); daily(); mx('level', S.lvl); rebuild(); hudKey = ''; hud(); }
let tick = 0;
function start(d) {
  let s = d && valid(d) ? d : null; if (!s) try { const l = JSON.parse(localStorage.getItem(KEY)); if (valid(l)) s = l; } catch (e) {}
  if (s) load(s); size(); begin(); center(); ready4 = true;
  $('#i-coin').src = ART.icon('coin'); $('#i-know').src = ART.icon('know');
  $('#stars').innerHTML = Array.from({ length: 46 }, (_, i) => `<circle cx="${hash('a' + i) * 400}" cy="${hash('b' + i) * 420}" r="${.8 + hash('c' + i) * 1.6}"/>`).join('');
  const L = (id, x, y, s) => `<image href="${ART.icon(id)}" x="${x}" y="${y}" width="${s}" height="${s}"/>`; $('#tplants').innerHTML = `<image href="${ART.tree('slyva', 2).toDataURL()}" x="14" y="392" width="208" height="260"/>` + [[214, 560, 92], [278, 545, 104], [340, 566, 92], [-20, 588, 92]].map(a => L('shchavel', ...a)).join('') + L('slyva', 120, 628, 44) + L('slyva', 160, 640, 38);
  setInterval(() => {
    tick++; if (weather() === 'rain') for (const q in S.tiles) { const o = S.tiles[q]; if (o.k === 'p' || o.k === 't') wet(o); } daily(); hud();
    let fin = false; for (const n of document.querySelectorAll('#body [data-end]')) { const l = (n.dataset.end - now()) / 1000; if (l <= 0) fin = true; n.textContent = dur(l); } if (fin && !cast) draw2(); if (tick % 5 === 0) save();
  }, 1000);
  requestAnimationFrame(frame);
}
addEventListener('resize', size); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
$('#play').onclick = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} $('#title').hidden = true; snd('good'); if (giftReady() && S.n.days > 1) open('quest'); };
window.__farm = { save, back: () => goBack(), busy: () => !!placing || !!cast, load(d) { close(); if (d && valid(d)) load(d); else S = fresh(); begin(); center(); } };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(snap);
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
