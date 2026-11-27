'use strict';
// Mammas hörna – växter som ska vattnas och böcker som läses.
// Allt sparas i mobilen (localStorage).

// ===== Ändra gärna hälsningen här! =====
const HÄLSNING_RUBRIK = 'God jul, mamma! 🎄💚';
const HÄLSNING_TEXT = 'Här är din egen app! Under 🌱 Växter håller den koll på när dina blommor behöver vatten, ' +
  'och under 📚 Böcker kan du spara böckerna du läser och vill läsa. Kram från mig ❤️';

// Vanliga växter, hur ofta de brukar vattnas och ett litet tips
const SORTER = [
  { namn: 'Monstera', ikon: '🌿', dagar: 7, tips: 'Gillar ljust men inte stark sol. Torka av de stora bladen ibland.' },
  { namn: 'Pelargon', ikon: '🌺', dagar: 4, tips: 'Vill ha mycket sol. Nyp bort vissna blommor så kommer nya.' },
  { namn: 'Orkidé', ikon: '🪻', dagar: 7, tips: 'Ge den ett bad i 10 minuter och låt vattnet rinna av ordentligt.' },
  { namn: 'Kaktus', ikon: '🌵', dagar: 21, tips: 'Vattna lite och sällan – den klarar torka bra!' },
  { namn: 'Suckulent', ikon: '🪴', dagar: 14, tips: 'Låt jorden torka helt mellan gångerna.' },
  { namn: 'Fredskalla', ikon: '🤍', dagar: 5, tips: 'Hänger med bladen när den är törstig – piggnar till direkt efter vatten.' },
  { namn: 'Svärmorstunga', ikon: '🗡️', dagar: 18, tips: 'Nästan omöjlig att ta död på. För mycket vatten är farligast.' },
  { namn: 'Gullranka', ikon: '🍃', dagar: 7, tips: 'Klipp av en bit och sätt i vatten – så får du en ny planta!' },
  { namn: 'Fikus', ikon: '🌳', dagar: 7, tips: 'Tycker inte om att flyttas runt. Låt den stå på samma ställe.' },
  { namn: 'Ampellilja', ikon: '🌱', dagar: 6, tips: 'Får små "bebisar" som man kan plantera i egna krukor.' },
  { namn: 'Kryddor', ikon: '🌿', dagar: 2, tips: 'Basilika vill ha vatten ofta – gärna i fatet underifrån.' },
  { namn: 'Annan', ikon: '🪴', dagar: 7, tips: '' },
];
const RUM = ['Vardagsrum', 'Kök', 'Sovrum', 'Badrum', 'Hall', 'Kontor', 'Balkong', 'Trädgård'];
const LÄGEN = [{ id: 'läser', txt: '📖 Läser nu' }, { id: 'vill', txt: '🔖 Vill läsa' }, { id: 'läst', txt: '✅ Har läst' }];
const BOKFÄRGER = ['#8a5cc2', '#d9534f', '#3b8fd9', '#3f8a4f', '#c77d00', '#2b7a78', '#b5487a'];
const TACK = ['Glugg glugg! 💧', 'Tack! sa växten 🌿', 'Mums, vatten! 💦', 'Nu mår den bra! 😊', 'Ahh, skönt! 🌱'];
const DAG = 86400000;

// ===== Sparat =====
let data = ladda();
function ladda() {
  try {
    const d = JSON.parse(localStorage.getItem('mammas-hörna'));
    if (d && d.växter && d.böcker) return d;
  } catch (e) {}
  return { sett: false, växter: [], böcker: [] };
}
function spara() {
  try { localStorage.setItem('mammas-hörna', JSON.stringify(data)); return true; }
  catch (e) { toast('Mobilen har inte plats för mer. Ta bort några bilder.'); return false; }
}

// ===== Små hjälpare =====
const $ = id => document.getElementById(id);
const nyttId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function dagStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
function datum(t) { return new Date(t).toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' }); }
function kortDatum(t) { return new Date(t).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' }); }
function sort(namn) { return SORTER.find(s => s.namn === namn) || SORTER[SORTER.length - 1]; }

let sida = 'växter';
function visaSida(id) {
  document.querySelectorAll('.sida').forEach(s => s.classList.toggle('dold', s.id !== id));
  const huvud = id === 'växter' || id === 'böcker';
  $('flikar').classList.toggle('dold', !huvud);
  if (huvud) document.querySelectorAll('[data-flik]').forEach(b => b.classList.toggle('vald', b.dataset.flik === id));
  sida = id;
  window.scrollTo(0, 0);
}

let toastTimer = null;
function toast(text, ångra) {
  $('toast-text').textContent = text;
  $('toast-ångra').classList.toggle('dold', !ångra);
  $('toast-ångra').onclick = () => { ångra(); $('toast').classList.add('dold'); };
  $('toast').classList.remove('dold');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.add('dold'), ångra ? 5000 : 2500);
}

// Egen frågeruta. tal = true betyder att man skriver in ett tal.
function fråga(text, { ja = 'OK', tal = false, värde = '' } = {}) {
  return new Promise(klar => {
    $('fråga-text').textContent = text;
    $('fråga-ja').textContent = ja;
    $('fråga-tal').classList.toggle('dold', !tal);
    $('fråga-tal').value = värde;
    $('fråga').classList.remove('dold');
    if (tal) setTimeout(() => $('fråga-tal').focus(), 50);
    const stäng = svar => { $('fråga').classList.add('dold'); klar(svar); };
    $('fråga-ja').onclick = () => stäng(tal ? $('fråga-tal').value : true);
    $('fråga-nej').onclick = () => stäng(tal ? null : false);
  });
}

// Gör en mobilbild liten så att den får plats i minnet
function läsBild(fil, max = 480) {
  return new Promise((ok, fel) => {
    const url = URL.createObjectURL(fil);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); fel(); };
    img.src = url;
  });
}

// =====================================================================
// VÄXTER
// =====================================================================
function senast(v) { return v.vattnad.length ? v.vattnad[v.vattnad.length - 1] : v.skapad; }
function kvar(v) { return Math.round((dagStart(senast(v)) + v.dagar * DAG - dagStart(Date.now())) / DAG); }
function profilbild(v) { return v.bilder.length ? v.bilder[v.bilder.length - 1].bild : null; }
function status(v) {
  const k = kvar(v);
  if (k < 0) return { txt: `🥵 Törstig! Skulle vattnats för ${-k} ${-k === 1 ? 'dag' : 'dagar'} sen`, kl: 'törstig' };
  if (k === 0) return { txt: '😐 Vattna idag', kl: 'idag' };
  if (k === 1) return { txt: '🙂 Vattna imorgon', kl: 'snart' };
  return { txt: `😊 Vattna om ${k} dagar`, kl: 'bra' };
}

function visaVäxter() {
  visaSida('växter');
  const lista = [...data.växter].sort((a, b) => kvar(a) - kvar(b));
  const törst = lista.filter(v => kvar(v) <= 0).length;
  $('växt-summa').textContent = !lista.length ? '' : törst === 0 ? 'Alla växter mår bra! 🌞'
    : törst === 1 ? '1 växt behöver vatten idag 💧' : `${törst} växter behöver vatten idag 💧`;
  try { if (navigator.setAppBadge) törst ? navigator.setAppBadge(törst) : navigator.clearAppBadge(); } catch (e) {}
  $('växt-lista').innerHTML = lista.length ? lista.map(växtKort).join('') :
    `<div class="tomt"><div class="stor-emoji">🪴</div>Här syns dina växter.<br>Tryck på <b>+</b> för att lägga till den första!</div>`;
}

function växtKort(v) {
  const s = status(v), k = kvar(v), bild = profilbild(v);
  const fyllt = Math.max(0, Math.min(1, k / v.dagar)) * 100;
  return `<div class="kort ${s.kl}" data-växt="${v.id}">
    <div class="bild">${bild ? `<img src="${bild}" alt="">` : sort(v.sort).ikon}</div>
    <div class="mitt">
      <div class="namn">${esc(v.namn)}</div>
      <div class="liten">${esc(v.sort)}${v.rum ? ' · ' + esc(v.rum) : ''}</div>
      <div class="mätare"><div style="width:${fyllt}%"></div></div>
      <div class="status ${s.kl}">${s.txt}</div>
    </div>
    <button class="vattna ${k <= 0 ? 'måste' : ''}" data-vattna="${v.id}" aria-label="Vattnad">💧</button>
  </div>`;
}

function vattna(id) {
  const v = data.växter.find(x => x.id === id);
  if (!v) return;
  if (v.vattnad.length && dagStart(senast(v)) === dagStart(Date.now())) { toast(`${v.namn} är redan vattnad idag ✓`); return; }
  v.vattnad.push(Date.now());
  spara();
  rita();
  toast(TACK[Math.floor(Math.random() * TACK.length)], () => { v.vattnad.pop(); spara(); rita(); });
}

let öppenVäxt = null;
function visaVäxt(id) {
  const v = data.växter.find(x => x.id === id);
  if (!v) return visaVäxter();
  öppenVäxt = id;
  visaSida('växt');
  const s = status(v), bild = profilbild(v), tips = sort(v.sort).tips;
  const historik = [...v.vattnad].reverse().slice(0, 8);
  $('växt-info').innerHTML = `
    <div class="stor-bild">${bild ? `<img src="${bild}" alt="">` : sort(v.sort).ikon}</div>
    <h1>${esc(v.namn)}</h1>
    <div class="info-rad">
      <span class="bricka">${sort(v.sort).ikon} ${esc(v.sort)}</span>
      ${v.rum ? `<span class="bricka">📍 ${esc(v.rum)}</span>` : ''}
      <span class="bricka">💧 var ${v.dagar}:e dag</span>
    </div>
    <div class="status ${s.kl}" style="font-size:17px">${s.txt}</div>
    <button class="stor blå" data-vattna="${v.id}">💧 Jag har vattnat!</button>
    ${tips ? `<div class="tips">💡 ${tips}</div>` : ''}
    ${v.anteckning ? `<div class="tips" style="background:#fff">📝 ${esc(v.anteckning)}</div>` : ''}
    <h2>Fotodagbok 📷</h2>
    <div class="dagbok">
      <label class="ny-bild"><input type="file" accept="image/*" id="dagbok-bild" hidden>📷<br>Ny bild</label>
      ${[...v.bilder].reverse().map(b => `<figure><img src="${b.bild}" alt=""><figcaption>${kortDatum(b.t)}</figcaption></figure>`).join('')}
    </div>
    <h2>Vattnad 💧 <small style="color:var(--svag);font-weight:400">${v.vattnad.length} gånger</small></h2>
    <div class="historik">${historik.length ? historik.map(t => `<div>${datum(t)}</div>`).join('') : '<div>Inte vattnad i appen än</div>'}</div>
    <button class="farlig" id="ta-bort-växt">Ta bort växten</button>`;
  $('dagbok-bild').onchange = async e => {
    const fil = e.target.files[0]; if (!fil) return;
    try { v.bilder.push({ t: Date.now(), bild: await läsBild(fil) }); }
    catch (err) { toast('Bilden gick inte att öppna'); return; }
    if (!spara()) v.bilder.pop();
    visaVäxt(v.id);
  };
  $('ta-bort-växt').onclick = async () => {
    if (!await fråga(`Vill du ta bort ${v.namn}? Bilderna försvinner också.`, { ja: 'Ta bort' })) return;
    data.växter = data.växter.filter(x => x !== v);
    spara(); visaVäxter();
  };
}

// --- Formulär för växt ---
let vf = null; // det som håller på att fyllas i
function växtForm(id) {
  const v = data.växter.find(x => x.id === id);
  vf = v ? { id: v.id, sort: v.sort, dagar: v.dagar, rum: v.rum, senast: 0, bild: null }
         : { id: null, sort: null, dagar: 7, rum: '', senast: 0, bild: null };
  $('växtform-rubrik').textContent = v ? 'Ändra växt' : 'Ny växt';
  $('vf-namn').value = v ? v.namn : '';
  $('vf-anteckning').value = v ? v.anteckning : '';
  $('vf-senast-fält').classList.toggle('dold', !!v);
  const pb = v && profilbild(v);
  $('vf-bildvisning').innerHTML = pb ? `<img src="${pb}" alt="">` : '📷<br><small>Lägg till bild</small>';
  ritaVäxtForm();
  visaSida('växtform');
}
function ritaVäxtForm() {
  $('vf-sorter').innerHTML = SORTER.map(s => `<button type="button" data-sort="${s.namn}" class="${vf.sort === s.namn ? 'vald' : ''}">${s.ikon} ${s.namn}</button>`).join('');
  $('vf-rum').innerHTML = RUM.map(r => `<button type="button" data-rum="${r}" class="${vf.rum === r ? 'vald' : ''}">${r}</button>`).join('');
  const senastVal = ['Idag', 'Igår', '2 dagar sen', '3 dagar sen', 'En vecka sen', 'Vet inte'];
  const senastDagar = [0, 1, 2, 3, 7, 0];
  $('vf-senast').innerHTML = senastVal.map((t, i) => `<button type="button" data-senast="${i}" class="${vf.senastVal === i || (vf.senastVal == null && i === 0) ? 'vald' : ''}">${t}</button>`).join('');
  vf.senast = senastDagar[vf.senastVal ?? 0];
  $('vf-dagar').textContent = vf.dagar;
  $('vf-dagtext').textContent = vf.dagar === 1 ? 'dag' : 'dagar';
}
function sparaVäxt() {
  const namn = $('vf-namn').value.trim() || vf.sort || 'Min växt';
  let v = data.växter.find(x => x.id === vf.id);
  if (!v) {
    v = { id: nyttId(), skapad: Date.now(), vattnad: [], bilder: [] };
    // "Vet inte" (val 5) = vattna idag
    if (vf.senastVal === 5) v.skapad = Date.now() - vf.dagar * DAG;
    else v.vattnad.push(Date.now() - vf.senast * DAG);
    data.växter.push(v);
  }
  v.namn = namn; v.sort = vf.sort || 'Annan'; v.dagar = vf.dagar; v.rum = vf.rum;
  v.anteckning = $('vf-anteckning').value.trim();
  if (vf.bild) v.bilder.push({ t: Date.now(), bild: vf.bild });
  if (!spara()) { if (vf.bild) v.bilder.pop(); return; }
  toast(vf.id ? 'Sparat ✓' : `Välkommen, ${namn}! 🌱`);
  vf.id ? visaVäxt(v.id) : visaVäxter();
}

// =====================================================================
// BÖCKER
// =====================================================================
function bokFärg(b) { let h = 0; for (const c of b.titel) h = (h * 31 + c.charCodeAt(0)) >>> 0; return BOKFÄRGER[h % BOKFÄRGER.length]; }
function bokBild(b) {
  return b.bild ? `<div class="bild"><img src="${b.bild}" alt=""></div>`
    : `<div class="bild" style="background:${bokFärg(b)}">${esc((b.titel[0] || '?').toUpperCase())}</div>`;
}
function stjärnor(n) { return '⭐'.repeat(n); }

function visaBöcker() {
  visaSida('böcker');
  const läser = data.böcker.filter(b => b.läge === 'läser');
  const vill = data.böcker.filter(b => b.läge === 'vill');
  const läst = data.böcker.filter(b => b.läge === 'läst').sort((a, b) => (b.klar || 0) - (a.klar || 0));
  const år = new Date().getFullYear();
  const iÅr = läst.filter(b => b.klar && new Date(b.klar).getFullYear() === år);
  const sidorIÅr = iÅr.reduce((s, b) => s + (b.sidor || 0), 0);
  $('bok-summa').textContent = data.böcker.length ? `${läser.length} läser nu · ${vill.length} vill läsa · ${läst.length} lästa` : '';
  if (!data.böcker.length) {
    $('bok-lista').innerHTML = `<div class="tomt"><div class="stor-emoji">📚</div>Här sparar du dina böcker.<br>Tryck på <b>+</b> för att lägga till en!</div>`;
    return;
  }
  let html = `<div class="mål"><b>${iÅr.length}</b>${iÅr.length === 1 ? 'bok' : 'böcker'} lästa ${år}${sidorIÅr ? ` · ${sidorIÅr.toLocaleString('sv-SE')} sidor` : ''}${roligtOmSidor(sidorIÅr)}</div>`;
  if (läser.length) html += '<h2>📖 Läser nu</h2>' + läser.map(b => {
    const p = b.sidor ? Math.min(100, Math.round((b.sida || 0) / b.sidor * 100)) : 0;
    return `<div class="kort bok" data-bok="${b.id}">${bokBild(b)}
      <div class="mitt"><div class="namn">${esc(b.titel)}</div><div class="liten">${esc(b.författare)}</div>
      ${b.sidor ? `<div class="mätare"><div style="width:${p}%"></div></div><div class="liten">Sida ${b.sida || 0} av ${b.sidor} · ${p}%</div>` : ''}</div>
      <button class="uppdatera" data-sida="${b.id}">Sida?</button></div>`;
  }).join('');
  if (vill.length) html += '<h2>🔖 Vill läsa</h2>' + vill.map(b => `<div class="kort bok" data-bok="${b.id}">${bokBild(b)}
      <div class="mitt"><div class="namn">${esc(b.titel)}</div><div class="liten">${esc(b.författare)}</div></div>
      <button class="uppdatera" data-börja="${b.id}">Börja</button></div>`).join('');
  if (läst.length) html += '<h2>✅ Har läst</h2>' + läst.map(b => `<div class="kort bok" data-bok="${b.id}">${bokBild(b)}
      <div class="mitt"><div class="namn">${esc(b.titel)}</div><div class="liten">${esc(b.författare)}</div>
      <div class="små-stjärnor">${stjärnor(b.betyg || 0)} ${b.klar ? `<span class="liten">· klar ${kortDatum(b.klar)}</span>` : ''}</div></div></div>`).join('');
  $('bok-lista').innerHTML = html;
}

function roligtOmSidor(s) {
  if (s < 100) return '';
  const cm = s * 0.01; // ungefär 0,1 mm per sida
  if (cm >= 100) return `<br><small>Om alla sidor lades i en hög skulle den bli ${(cm / 100).toFixed(1).replace('.', ',')} meter hög! 📏</small>`;
  return `<br><small>Alla sidor i en hög skulle bli ${Math.round(cm)} cm hög! 📏</small>`;
}

async function uppdateraSida(id) {
  const b = data.böcker.find(x => x.id === id);
  if (!b) return;
  const svar = await fråga(b.sidor ? `Vilken sida är du på i "${b.titel}"? (av ${b.sidor})` : `Vilken sida är du på i "${b.titel}"?`,
    { tal: true, värde: b.sida || '' });
  if (svar === null || svar === '') return;
  const sida = Math.max(0, parseInt(svar, 10) || 0);
  b.sida = b.sidor ? Math.min(sida, b.sidor) : sida;
  if (b.sidor && b.sida >= b.sidor) {
    spara();
    if (await fråga(`Du har läst ut "${b.titel}"! 🎉 Vill du flytta den till "Har läst"?`, { ja: 'Ja!' })) {
      b.läge = 'läst'; b.klar = Date.now(); spara(); bokForm(b.id, true); return;
    }
  }
  spara(); visaBöcker();
}

// --- Formulär för bok ---
let bf = null;
function bokForm(id, frågaBetyg) {
  const b = data.böcker.find(x => x.id === id);
  bf = { id: b ? b.id : null, läge: b ? b.läge : 'läser', betyg: b ? b.betyg || 0 : 0, bild: b ? b.bild : null };
  $('bokform-rubrik').textContent = frågaBetyg ? 'Vad tyckte du? ⭐' : b ? 'Ändra bok' : 'Ny bok';
  $('bf-titel').value = b ? b.titel : '';
  $('bf-författare').value = b ? b.författare : '';
  $('bf-sida').value = b && b.sida ? b.sida : '';
  $('bf-sidor').value = b && b.sidor ? b.sidor : '';
  $('bf-anteckning').value = b ? b.anteckning || '' : '';
  $('bf-bildvisning').innerHTML = bf.bild ? `<img src="${bf.bild}" alt="">` : '📷<br><small>Bild på omslaget</small>';
  $('ta-bort-bok').classList.toggle('dold', !b);
  ritaBokForm();
  visaSida('bokform');
}
function ritaBokForm() {
  $('bf-läge').innerHTML = LÄGEN.map(l => `<button type="button" data-läge="${l.id}" class="${bf.läge === l.id ? 'vald' : ''}">${l.txt}</button>`).join('');
  $('bf-betyg').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-betyg="${n}" class="${n <= bf.betyg ? 'på' : ''}">⭐</button>`).join('');
  $('bf-betyg-fält').classList.toggle('dold', bf.läge !== 'läst');
  $('bf-sida').classList.toggle('dold', bf.läge !== 'läser');
  $('bf-sida').nextElementSibling.classList.toggle('dold', bf.läge !== 'läser');
}
function sparaBok() {
  const titel = $('bf-titel').value.trim();
  if (!titel) { toast('Skriv bokens titel först'); $('bf-titel').focus(); return; }
  let b = data.böcker.find(x => x.id === bf.id);
  if (!b) { b = { id: nyttId(), skapad: Date.now() }; data.böcker.push(b); }
  if (bf.läge === 'läst' && b.läge !== 'läst') b.klar = Date.now();
  if (bf.läge === 'läser' && b.läge !== 'läser') b.start = Date.now();
  Object.assign(b, {
    titel, författare: $('bf-författare').value.trim(), läge: bf.läge, betyg: bf.betyg, bild: bf.bild,
    sida: parseInt($('bf-sida').value, 10) || 0, sidor: parseInt($('bf-sidor').value, 10) || 0,
    anteckning: $('bf-anteckning').value.trim(),
  });
  if (b.läge === 'läst' && b.sidor) b.sida = b.sidor;
  if (!spara()) return;
  toast('Sparat ✓');
  visaBöcker();
}

// =====================================================================
// Knappar
// =====================================================================
function rita() {
  if (sida === 'växter') visaVäxter();
  else if (sida === 'växt') visaVäxt(öppenVäxt);
  else if (sida === 'böcker') visaBöcker();
}

document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-växt], [data-bok]');
  if (!t) return;
  const d = t.dataset;
  if (d.flik) return d.flik === 'växter' ? visaVäxter() : visaBöcker();
  if (d.gå) return visaVäxter();
  if (d.vattna) return vattna(d.vattna);
  if (d.växt) return visaVäxt(d.växt);
  if (d.sida) return uppdateraSida(d.sida);
  if (d.börja) {
    const b = data.böcker.find(x => x.id === d.börja);
    b.läge = 'läser'; b.start = Date.now(); spara(); toast('Trevlig läsning! 📖'); return visaBöcker();
  }
  if (d.bok) return bokForm(d.bok);
  // växtformulär
  if (d.sort) {
    const s = sort(d.sort);
    if (vf.sort !== s.namn) vf.dagar = s.dagar;
    vf.sort = s.namn;
    return ritaVäxtForm();
  }
  if (d.rum) { vf.rum = vf.rum === d.rum ? '' : d.rum; return ritaVäxtForm(); }
  if (d.senast) { vf.senastVal = +d.senast; return ritaVäxtForm(); }
  // bokformulär
  if (d.läge) { bf.läge = d.läge; return ritaBokForm(); }
  if (d.betyg) { bf.betyg = bf.betyg === +d.betyg ? 0 : +d.betyg; return ritaBokForm(); }
});

$('ny-växt').onclick = () => växtForm(null);
$('ändra-växt').onclick = () => växtForm(öppenVäxt);
$('avbryt-växt').onclick = () => vf.id ? visaVäxt(vf.id) : visaVäxter();
$('spara-växt').onclick = sparaVäxt;
$('vf-minus').onclick = () => { vf.dagar = Math.max(1, vf.dagar - 1); ritaVäxtForm(); };
$('vf-plus').onclick = () => { vf.dagar = Math.min(60, vf.dagar + 1); ritaVäxtForm(); };
$('vf-bild').onchange = async e => {
  const fil = e.target.files[0]; if (!fil) return;
  try { vf.bild = await läsBild(fil); $('vf-bildvisning').innerHTML = `<img src="${vf.bild}" alt="">`; }
  catch (err) { toast('Bilden gick inte att öppna'); }
  e.target.value = '';
};

$('ny-bok').onclick = () => bokForm(null);
$('avbryt-bok').onclick = visaBöcker;
$('spara-bok').onclick = sparaBok;
$('bf-bild').onchange = async e => {
  const fil = e.target.files[0]; if (!fil) return;
  try { bf.bild = await läsBild(fil, 360); $('bf-bildvisning').innerHTML = `<img src="${bf.bild}" alt="">`; }
  catch (err) { toast('Bilden gick inte att öppna'); }
  e.target.value = '';
};
$('ta-bort-bok').onclick = async () => {
  if (!await fråga('Vill du ta bort boken?', { ja: 'Ta bort' })) return;
  data.böcker = data.böcker.filter(b => b.id !== bf.id);
  spara(); visaBöcker();
};

// Uppdatera dagarna när appen öppnas igen (t.ex. nästa morgon)
document.addEventListener('visibilitychange', () => { if (!document.hidden) rita(); });

// ===== Start =====
visaVäxter();
if (!data.sett) {
  $('hälsning-rubrik').textContent = HÄLSNING_RUBRIK;
  $('hälsning-text').textContent = HÄLSNING_TEXT;
  $('hälsning').classList.remove('dold');
  $('hälsning-ok').onclick = () => { data.sett = true; spara(); $('hälsning').classList.add('dold'); };
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
