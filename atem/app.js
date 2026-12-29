// Atem – Oberfläche: Heute, Methoden, Verlauf, Wissen

let state = ladeStand();
let tab = 'heute';
Ton.einstellen(state.ton);

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const $ = (q, r) => (r || document).querySelector(q);
const $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
const ansicht = $('#ansicht'), blattEl = $('#blatt');
const komma = (n) => n.toFixed(1).replace('.', ',');
const minText = (sek) => { const m = Math.max(1, Math.round(sek / 60)); return m + (m === 1 ? ' Minute' : ' Minuten'); };
const sichern = () => { if (!sichereStand(state)) melde('Speichern ist auf diesem Gerät gerade nicht möglich.'); };

let meldeUhr = 0;
function melde(text) {
  const m = $('#meldung');
  m.textContent = text; m.classList.add('da');
  clearTimeout(meldeUhr); meldeUhr = setTimeout(() => m.classList.remove('da'), 3600);
}

// ---------- Blatt (Vollbild-Ebene über der App) ----------

let vorBlatt = null;
function blatt(titel, html, opt) {
  const o = opt || {};
  if (blattEl.hidden) vorBlatt = document.activeElement;
  blattEl.innerHTML = '<div class="blattkopf">' + (o.fest ? '<span></span>' : '<button class="rund" id="blattZu" aria-label="Schließen">' + icon('zurueck') + '</button>') +
    '<b>' + esc(titel) + '</b><span></span></div><div class="blattinhalt">' + html + '</div>';
  blattEl.hidden = false; blattEl.scrollTop = 0;
  document.body.classList.add('offen');
  if (!o.fest) $('#blattZu').onclick = o.zurueck || blattZu;
}
function blattZu() {
  blattEl.hidden = true; blattEl.innerHTML = '';
  document.body.classList.remove('offen');
  if (vorBlatt && document.contains(vorBlatt)) vorBlatt.focus({ preventScroll: true });
  zeige();
}

// ---------- Bausteine ----------

function wahl(name, optionen, aktiv) {
  return '<div class="wahl" role="radiogroup" data-wahl="' + name + '">' + optionen.map(([k, l]) =>
    '<button role="radio" aria-checked="' + (String(k) === String(aktiv)) + '" data-k="' + esc(k) + '">' + esc(l) + '</button>').join('') + '</div>';
}
function wahlBinden(name, cb, wurzel) {
  $$('[data-wahl="' + name + '"] button', wurzel).forEach((b) => b.addEventListener('click', () => {
    $$('[data-wahl="' + name + '"] button', wurzel).forEach((x) => x.setAttribute('aria-checked', x === b));
    cb(b.dataset.k);
  }));
}
function schalter(id, name, text, an) {
  return '<label class="schalter" for="' + id + '"><span><b>' + name + '</b><small>' + text + '</small></span><input type="checkbox" role="switch" id="' + id + '"' + (an ? ' checked' : '') + '></label>';
}
const STRESS_WORT = ['völlig ruhig', 'sehr ruhig', 'ruhig', 'recht entspannt', 'etwas angespannt', 'mittel', 'angespannt', 'deutlich gestresst', 'stark gestresst', 'sehr stark gestresst', 'am Limit'];
function regler(id, frage, wert) {
  return '<div class="regler"><label for="' + id + '">' + frage + '</label><output id="' + id + 'Aus"><b>' + wert + '</b> ' + STRESS_WORT[wert] + '</output>' +
    '<input type="range" id="' + id + '" min="0" max="10" step="1" value="' + wert + '" style="--p:' + wert * 10 + '%"><div class="enden"><span>0 ruhig</span><span>10 am Limit</span></div></div>';
}
function reglerBinden(id) {
  const r = $('#' + id);
  r.addEventListener('input', () => {
    r.style.setProperty('--p', r.value * 10 + '%');
    $('#' + id + 'Aus').innerHTML = '<b>' + r.value + '</b> ' + STRESS_WORT[r.value];
  });
}
const belegHtml = (n) => '<span class="beleg" title="' + BELEG[n].text + '"><i class="' + (n >= 1 ? 'an' : '') + '"></i><i class="' + (n >= 2 ? 'an' : '') + '"></i><i class="' + (n >= 3 ? 'an' : '') + '"></i>' + BELEG[n].name + '</span>';
const quelleHtml = (k) => (k && QUELLEN[k] ? ' <a href="' + QUELLEN[k][2] + '" target="_blank" rel="noopener">' + esc(QUELLEN[k][0]) + '</a>' : '');

// ---------- Navigation ----------

const TABS = [['heute', 'Heute'], ['methoden', 'Methoden'], ['verlauf', 'Verlauf'], ['wissen', 'Wissen']];
function zeige() {
  $('#leiste').innerHTML = TABS.map(([k, n]) => '<button data-tab="' + k + '"' + (k === tab ? ' aria-current="page"' : '') + '>' + icon(k) + '<span>' + n + '</span></button>').join('');
  $$('#leiste button').forEach((b) => { b.onclick = () => { tab = b.dataset.tab; zeige(); window.scrollTo(0, 0); }; });
  ansicht.className = 'a-' + tab;
  ({ heute: zeigeHeute, methoden: zeigeMethoden, verlauf: zeigeVerlauf, wissen: zeigeWissen })[tab]();
}

// ---------- Heute ----------

function treppeHtml() {
  const c = whmCoach(state);
  const max = WHM_STUFEN[5].runden * WHM_STUFEN[5].zuege;
  return '<div class="treppe" role="img" aria-label="Stufe ' + c.stufe.nr + ' von 6">' + WHM_STUFEN.map((s) =>
    '<div class="' + (s.nr < c.stufe.nr ? 'fertig' : s.nr === c.stufe.nr ? 'jetzt' : '') + '"><span style="height:' + Math.round(24 + 74 * s.runden * s.zuege / max) + 'px"></span><b>' + s.nr + '</b></div>').join('') + '</div>' +
    '<p class="treppentext"><b>Stufe ' + c.stufe.nr + ', ' + c.stufe.name + '</b><br>' + c.stufe.runden + ' Runden mit ' + c.stufe.zuege + ' Atemzügen. ' + c.text + '</p>' +
    (c.hoch ? '<button class="knopf klein" data-stufe="' + (c.stufe.nr + 1) + '">Auf Stufe ' + (c.stufe.nr + 1) + ' gehen</button>' : '') +
    (c.runter ? '<button class="knopf klein" data-stufe="' + (c.stufe.nr - 1) + '">Zurück auf Stufe ' + (c.stufe.nr - 1) + '</button>' : '');
}
function setzeStufe(nr) {
  state.whm.stufe = whmStufe(nr).nr; state.whm.seit = new Date().toISOString(); sichern();
}
function stufenKnoepfe(danach) {
  $$('[data-stufe]').forEach((b) => { b.onclick = () => { setzeStufe(Number(b.dataset.stufe)); melde('Du übst jetzt auf Stufe ' + state.whm.stufe + '.'); danach(); }; });
}

function zeigeHeute() {
  const d = new Date(), h = d.getHours();
  const e = empfehlungHeute(state), m = e.methode, w = wocheVon(state);
  const heuteLogs = w.tage[(d.getDay() + 6) % 7].logs;
  const fertig = heuteLogs.length > 0;
  const gruss = h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
  const sek = m.id === 'whm' ? dauerVon(schritteWhm(state.whm.stufe, state.whm.tempo)) : e.minuten * 60;
  const naechste = meilensteine(state).filter((x) => !x.fertig).sort((a, b) => (b.id === 'erste') - (a.id === 'erste') || b.ist / b.soll - a.ist / a.soll)[0];
  const ziel = state.profil.wochenziel;

  ansicht.innerHTML =
    '<section class="held' + (h >= 18 || h < 6 ? ' nacht' : '') + '">' + seeSvg(h) +
      '<div class="heldkopf"><span>' + gruss + '</span><button class="rund" id="einst" aria-label="Einstellungen">' + icon('zahnrad') + '</button></div>' +
      '<div class="heldtext"><h1>' + esc(m.name) + '</h1><p>' + (fertig ? 'Heute hast du schon geübt. Mehr ist freiwillig.' : esc(e.warum)) + '</p></div>' +
      '<div class="heldfuss"><button class="knopf" id="los">' + (fertig ? 'Noch einmal üben' : 'Starten') + '<small>' + (m.id === 'whm' ? 'Stufe ' + state.whm.stufe + ', etwa ' : '') + minText(sek) + '</small></button></div>' +
    '</section>' +
    '<div class="inhalt">' +
      (e.spaet ? '<p class="notiz">Für die Wim-Hof-Atmung ist es heute spät. Sie macht eher wach, darum gibt es jetzt etwas Ruhiges.</p>' : '') +
      (e.ersatz ? '<p class="notiz">Wegen deiner Angaben zur Gesundheit schlägt dir die App statt der Wim-Hof-Atmung eine sanfte Methode ohne Luftanhalten vor.</p>' : '') +
      '<section><div class="kopfzeile"><h2>Deine Woche</h2><span>' + w.anzahl + ' von ' + ziel + '</span></div><div class="woche">' +
        w.tage.map((t, i) => '<div class="' + (t.logs.length ? 'voll' : '') + (tagKey(t.datum) === tagKey(d) ? ' heute' : '') + '"><i>' + (t.logs.length ? icon('haken') : '') + '</i><span>' + ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i] + '</span></div>').join('') + '</div>' +
        '<p class="leise">' + (w.anzahl >= ziel ? 'Wochenziel erreicht. Alles Weitere ist ein Geschenk an dich.' : w.anzahl === 0 ? zeitText(state.profil.zeit) : 'Noch ' + (ziel - w.anzahl) + (ziel - w.anzahl === 1 ? ' Einheit' : ' Einheiten') + ' bis zu deinem Wochenziel.') + '</p></section>' +
      '<button class="akut" id="akut"><span><b>Gerade gestresst?</b>Eine Minute seufzen, sofort und ohne Vorbereitung.</span>' + icon('weiter') + '</button>' +
      (whmErlaubt(state) ? '<section><div class="kopfzeile"><h2>Dein Weg mit Wim Hof</h2></div>' + treppeHtml() + '</section>' : '') +
      (naechste ? '<section><div class="kopfzeile"><h2>Nächstes Ziel</h2><span>' + naechste.ist + ' von ' + naechste.soll + '</span></div><p class="zielname"><b>' + naechste.name + '</b><br>' + naechste.text + '</p><div class="balken"><i style="width:' + Math.max(2, 100 * naechste.ist / naechste.soll) + '%"></i></div></section>' : '') +
    '</div>';
  $('#einst').onclick = zeigeEinstellungen;
  $('#los').onclick = () => zeigeMethode(m.id);
  $('#akut').onclick = () => { Ton.wecken(); uebe('seufzen', { minuten: 1 }, null); };
  stufenKnoepfe(zeige);
}

// ---------- Methoden ----------

function zeigeMethoden() {
  const zeile = (m) => {
    const zu = m.id === 'whm' && !whmErlaubt(state);
    return '<button class="mzeile" data-m="' + m.id + '">' + atemkurve(m.id, 104, 56) + '<span><b>' + m.name + (zu ? icon('schloss') : '') + '</b><small>' + m.fuer + '</small>' + belegHtml(m.beleg) + '</span></button>';
  };
  ansicht.innerHTML = '<header class="seitenkopf"><h1>Methoden</h1><p>Die Linie zeigt dir das Atemmuster: hoch ist ein, runter ist aus, flach ist halten.</p></header><div class="inhalt">' +
    '<section><h2>Atmen</h2>' + METHODEN.filter((m) => m.gruppe === 'atmen').map(zeile).join('') + '</section>' +
    '<section><h2>Meditieren</h2>' + METHODEN.filter((m) => m.gruppe === 'meditieren').map(zeile).join('') + '</section></div>';
  $$('.mzeile').forEach((b) => { b.onclick = () => zeigeMethode(b.dataset.m); });
}

let probeRaf = 0;
function lernfigur(id) {
  cancelAnimationFrame(probeRaf);
  const svg = $('.lern .figur'); if (!svg) return;
  const f = oberkoerper(svg), wort = $('#lernWort');
  let folge = schritteFuer(id, { stufe: 1, tempo: 'ruhig', minuten: 1, rhythmus: id === 'box' ? '4' : '5-5' }).filter((s) => s.art !== 'ruhe');
  if (id === 'whm') folge = folge.slice(0, 8); else folge = folge.filter((s) => s.zyklus === 1);
  const gesamt = folge.reduce((a, s) => a + s.sek, 0);
  const start = performance.now();
  const lauf = (ms) => {
    if (!svg.isConnected || Player.aktiv()) return;
    probeRaf = requestAnimationFrame(lauf);
    let t = Math.max(0, (ms - start) / 1000) % gesamt, i = 0;
    while (t >= folge[i].sek && i < folge.length - 1) { t -= folge[i].sek; i++; }
    const s = folge[i];
    f.zeichne(mix(s.von, s.bis, sanft(t / s.sek)), s.art === 'ein' ? 1 : s.art === 'aus' ? -1 : 0, ms / 1000, false);
    if (wort.textContent !== s.wort) wort.textContent = s.wort;
  };
  probeRaf = requestAnimationFrame(lauf);
}

function zeigeMethode(id) {
  const m = methode(id), b = BEFUNDE[id];
  if (id === 'whm' && !whmErlaubt(state)) return zeigeSperre();
  let minuten = m.dauern ? empfohleneDauer(state, id) : null;
  const rhythmen = id === 'resonanz' ? RESONANZ_RHYTHMEN : id === 'box' ? BOX_RHYTHMEN : null;
  const opt = () => (id === 'whm' ? { stufe: state.whm.stufe, tempo: state.whm.tempo } : { minuten, rhythmus: state.rhythmus[id] });
  const c = whmCoach(state);

  let html = '<p class="einleitung">' + m.kurz + '. ' + m.haltung + '.</p>';
  if (m.gruppe === 'atmen') html += '<div class="lern">' + oberkoerperSvg({ beschriftet: true }) + '<p id="lernWort"></p></div>';
  if (id === 'whm') {
    html += '<section><h2>Deine Stufe</h2>' + treppeHtml() +
      '<details><summary>Stufe selbst wählen</summary><p>Ab Stufe 3 übst du die Originalform. Die Stufen davor sind der sanfte Einstieg dieser App.</p><div class="stufen">' +
      WHM_STUFEN.map((s) => '<button data-stufe="' + s.nr + '"' + (s.nr === c.stufe.nr ? ' aria-current="true"' : '') + '><b>' + s.nr + ' ' + s.name + '</b><small>' + s.runden + ' × ' + s.zuege + ' Atemzüge, Halten höchstens ' + mmss(s.max) + '</small></button>').join('') + '</div></details></section>' +
      '<section><h2>Tempo</h2>' + wahl('tempo', Object.entries(WHM_TEMPI).map(([k, t]) => [k, t.label]), state.whm.tempo) + '<p class="leise">Die Methode gibt kein festes Tempo vor. Fang ruhig an.</p></section>';
  } else {
    html += '<section><h2>Dauer</h2>' + wahl('dauer', m.dauern.map((x) => [x, x + ' min']), minuten) + '<p class="leise">Für dich passend: ' + minuten + (minuten === 1 ? ' Minute' : ' Minuten') + '. Die Empfehlung wächst mit deiner Übung.</p></section>';
    if (rhythmen) html += '<section><h2>Rhythmus</h2>' + wahl('rhythmus', Object.entries(rhythmen).map(([k, r]) => [k, r.label]), state.rhythmus[id]) + '<p class="leise" id="rText">' + rhythmen[state.rhythmus[id]].text + '</p></section>';
  }
  html += '<section><h2>So geht es</h2><ol class="ablauf">' + m.so.map(([t, x]) => '<li><b>' + t + '</b>' + x + '</li>').join('') + '</ol>' + (m.normal ? '<p class="notiz"><b>Was normal ist:</b> ' + m.normal + '</p>' : '') + '</section>' +
    '<section><h2>Was die Forschung sagt</h2>' + belegHtml(m.beleg) + '<p>' + b.fazit + '</p>' + befundListe(b) + '</section>' +
    '<div class="klebt"><button class="knopf" id="mStart">Üben<small id="mDauer"></small></button></div>';
  blatt(m.name, html);
  const dauerText = () => { $('#mDauer').textContent = (id === 'whm' ? 'etwa ' : '') + minText(id === 'whm' ? dauerVon(schritteFuer(id, opt())) : minuten * 60); };
  dauerText();
  if (m.gruppe === 'atmen') lernfigur(id);
  wahlBinden('tempo', (k) => { state.whm.tempo = k; sichern(); dauerText(); });
  wahlBinden('dauer', (k) => { minuten = Number(k); dauerText(); });
  wahlBinden('rhythmus', (k) => { state.rhythmus[id] = k; sichern(); $('#rText').textContent = rhythmen[k].text; });
  stufenKnoepfe(() => zeigeMethode(id));
  $('#mStart').onclick = () => vorher(id, opt());
}

const befundListe = (b) => '<ul class="befunde">' + b.dafuer.map(([t, q]) => '<li class="pro">' + t + quelleHtml(q) + '</li>').join('') + b.dagegen.map(([t, q]) => '<li class="kontra">' + t + quelleHtml(q) + '</li>').join('') + '</ul>';

function zeigeSperre() {
  const p = SICHERHEIT.filter((x) => state.sicherheit && state.sicherheit.punkte.includes(x.id));
  blatt('Wim-Hof-Atmung', '<div class="mitte">' + icon('schloss') + '<h2>Für dich vorerst gesperrt</h2><p>' + (p.length ? 'Du hast angegeben: ' + p.map((x) => x.text).join(', ') + '. Starkes Atmen mit Luftanhalten kann dabei gefährlich sein.' : 'Beantworte zuerst die Fragen zu deiner Gesundheit.') + '</p>' +
    '<button class="knopf" id="sAlt">Resonanzatmung ansehen</button><button class="knopf still" id="sFragen">Angaben ändern</button></div>');
  $('#sAlt').onclick = () => zeigeMethode('resonanz');
  $('#sFragen').onclick = () => zeigeSicherheit(blattZu);
}

// ---------- Üben ----------

function vorher(id, opt) {
  const m = methode(id);
  const letzter = state.logs.slice().reverse().find((l) => l.vorher != null);
  blatt(m.name, (id === 'whm'
    ? '<section class="sicher"><h2>Bevor du anfängst</h2><ul><li>Du liegst oder sitzt so, dass du nicht fallen kannst.</li><li><b>Niemals im oder am Wasser</b>, auch nicht in der Badewanne oder unter der Dusche.</li><li><b>Niemals am Steuer.</b></li><li>Dein Magen ist möglichst leer.</li></ul><p>Bei dieser Atmung kann man kurz das Bewusstsein verlieren. Im Wasser sind dabei Menschen ertrunken. Wird dir sehr unwohl, atme normal weiter.</p></section>' : '') +
    '<section>' + regler('vStress', 'Wie angespannt bist du gerade?', letzter ? letzter.vorher : 5) + '</section>' +
    '<p class="leise">' + (state.ton.vorrang ? 'Der Ton hat Vorrang vor anderer Musik.' : 'Nichts zu hören? Schalte den Stummmodus am iPhone aus.') + '</p>' +
    '<div class="klebt"><button class="knopf" id="vLos">' + (id === 'whm' ? 'Ich liege sicher, los' : 'Los geht es') + '</button><button class="knopf still" id="vOhne">Ohne Angabe starten</button></div>',
    { zurueck: () => zeigeMethode(id) });
  reglerBinden('vStress');
  $('#vLos').onclick = () => uebe(id, opt, Number($('#vStress').value));
  $('#vOhne').onclick = () => uebe(id, opt, null);
}

function uebe(id, opt, stress) {
  const m = methode(id);
  Player.start({
    titel: m.name, methode: id, schritte: schritteFuer(id, opt),
    fertig(r) {
      if (r.sek < 45) { blattZu(); melde('Unter einer Minute, nichts gespeichert.'); return; }
      const log = { id: Date.now(), datum: new Date().toISOString(), methode: id, stufe: id === 'whm' ? opt.stufe : null, sek: r.sek, halten: r.halten, vorher: stress, nachher: null, gefuehl: null, abgebrochen: r.abgebrochen };
      state.logs.push(log); sichern();
      nachher(log);
    },
  });
}

function nachher(log) {
  const m = methode(log.methode);
  const laengste = Math.max(1, ...log.halten);
  blatt(m.name, '<div class="ende"><h1>' + (log.abgebrochen ? 'Auch das zählt' : 'Geschafft') + '</h1><p>' + minText(log.sek) + ' ' + (m.gruppe === 'atmen' ? 'Atemzeit' : 'Meditation') + '</p></div>' +
    (log.halten.length ? '<section><h2>Deine Atempausen</h2><div class="runden">' + log.halten.map((h, i) => '<div><span>Runde ' + (i + 1) + '</span><i><u style="width:' + Math.max(4, 100 * h / laengste) + '%"></u></i><b>' + mmss(h) + '</b></div>').join('') + '</div><p class="leise">Die Zeiten schwanken von Tag zu Tag. Länger ist nicht besser.</p></section>' : '') +
    (log.vorher != null ? '<section>' + regler('nStress', 'Und jetzt? Vorher war es ' + log.vorher + '.', log.vorher) + '</section>' : '') +
    (log.methode === 'whm' ? '<section><h2>Wie war es?</h2>' + wahl('gefuehl', [['gut', 'Gut'], ['ok', 'Ging so'], ['schlecht', 'Unangenehm']], null) + '<p class="leise">Danach richtet sich, wann die nächste Stufe dran ist.</p></section>' : '') +
    '<div class="klebt"><button class="knopf" id="nFertig">Fertig</button></div>', { fest: true });
  if (log.vorher != null) reglerBinden('nStress');
  wahlBinden('gefuehl', (k) => { log.gefuehl = k; });
  $('#nFertig').onclick = () => {
    if (log.vorher != null) log.nachher = Number($('#nStress').value);
    const neu = meilensteine(state).filter((x) => x.fertig && !state.gesehen.includes(x.id));
    neu.forEach((x) => state.gesehen.push(x.id));
    sichern();
    const c = whmCoach(state);
    tab = 'heute'; blattZu(); window.scrollTo(0, 0);
    if (neu.length) melde('Ziel erreicht: ' + neu.map((x) => x.name).join(', '));
    else if (log.methode === 'whm' && c.hoch) melde(c.text);
    else if (log.nachher != null && log.nachher < log.vorher) melde('Anspannung von ' + log.vorher + ' auf ' + log.nachher + '. Gut gemacht.');
  };
}

// ---------- Verlauf ----------

function zeigeVerlauf() {
  const L = state.logs;
  if (!L.length) {
    ansicht.innerHTML = '<header class="seitenkopf"><h1>Verlauf</h1><p>Nach deiner ersten Einheit siehst du hier, wie sich dein Üben entwickelt.</p></header><div class="inhalt">' + zieleHtml() + '</div>';
    return;
  }
  // Minuten je Woche, letzte acht Wochen
  const mo = montagVon(new Date()), wochen = [];
  for (let i = 7; i >= 0; i--) {
    const a = new Date(mo); a.setDate(mo.getDate() - 7 * i);
    const k = tagKey(a), ls = L.filter((l) => tagKey(montagVon(l.datum)) === k);
    wochen.push({ a, min: Math.round(ls.reduce((s, l) => s + l.sek, 0) / 60), n: ls.length });
  }
  const mitStress = METHODEN.map((m) => {
    const ls = L.filter((l) => l.methode === m.id && l.vorher != null && l.nachher != null);
    const mittel = (f) => ls.reduce((s, l) => s + l[f], 0) / ls.length;
    return ls.length ? { m, n: ls.length, v: mittel('vorher'), h: mittel('nachher') } : null;
  }).filter(Boolean).sort((a, b) => (a.h - a.v) - (b.h - b.v));
  const halt = L.filter((l) => l.methode === 'whm' && l.halten.length).slice(-14).map((l) => ({ l, s: l.halten.reduce((a, b) => a + b, 0) / l.halten.length }));

  ansicht.innerHTML = '<header class="seitenkopf"><h1>Verlauf</h1></header><div class="inhalt">' +
    '<section class="zahlen"><div><b>' + L.length + '</b>' + (L.length === 1 ? 'Einheit' : 'Einheiten') + '</div><div><b>' + minutenGesamt(state) + '</b>Minuten</div><div><b>' + uebungstage(state) + '</b>' + (uebungstage(state) === 1 ? 'Übungstag' : 'Übungstage') + '</div></section>' +
    '<section><div class="kopfzeile"><h2>Minuten pro Woche</h2></div>' + saeulen('wo', wochen.map((w) => w.min)) + '<p class="leise ablese" id="woText"></p></section>' +
    (mitStress.length ? '<section><h2>Anspannung vorher und nachher</h2><p class="legende"><i class="vor"></i>vorher <i class="nach"></i>nachher, Skala 0 bis 10</p>' + mitStress.map((x) =>
      '<div class="hantel"><span>' + x.m.name + '</span><div><u style="left:' + Math.min(x.v, x.h) * 10 + '%;width:' + Math.abs(x.v - x.h) * 10 + '%"></u><i class="vor" style="left:' + x.v * 10 + '%"></i><i class="nach" style="left:' + x.h * 10 + '%"></i></div><b>' + komma(x.v) + ' → ' + komma(x.h) + '</b></div>').join('') + '</section>' : '') +
    (halt.length > 1 ? '<section><h2>Atempausen bei Wim Hof</h2>' + saeulen('ha', halt.map((x) => x.s)) + '<p class="leise ablese" id="haText"></p><p class="leise">Durchschnitt je Einheit. Eine Beobachtung, kein Wettbewerb.</p></section>' : '') +
    zieleHtml() +
    '<section><h2>Letzte Einheiten</h2><div class="liste">' + L.slice(-20).reverse().map((l) =>
      '<div><span><b>' + methode(l.methode).name + '</b><small>' + new Date(l.datum).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + minText(l.sek) + (l.stufe ? ', Stufe ' + l.stufe : '') + (l.nachher != null ? ', Anspannung ' + l.vorher + '\u00a0→\u00a0' + l.nachher : '') + '</small></span><button class="rund" data-weg="' + l.id + '" aria-label="Einheit löschen">' + icon('weg') + '</button></div>').join('') + '</div></section></div>';

  const kurz = (d) => new Date(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
  saeulenBinden('wo', (i) => (i === 7 ? 'Diese Woche' : 'Woche ab ' + kurz(wochen[i].a)) + ': ' + wochen[i].min + (wochen[i].min === 1 ? ' Minute' : ' Minuten') + ' in ' + wochen[i].n + (wochen[i].n === 1 ? ' Einheit' : ' Einheiten'));
  if (halt.length > 1) saeulenBinden('ha', (i) => kurz(halt[i].l.datum) + ': im Schnitt ' + mmss(halt[i].s) + ' auf Stufe ' + halt[i].l.stufe);
  $$('[data-weg]').forEach((b) => { b.onclick = () => {
    if (b.dataset.sicher) { state.logs = state.logs.filter((l) => String(l.id) !== b.dataset.weg); sichern(); zeige(); melde('Einheit gelöscht.'); return; }
    b.dataset.sicher = '1'; b.classList.add('scharf'); b.setAttribute('aria-label', 'Wirklich löschen'); melde('Noch einmal tippen, um zu löschen.');
    setTimeout(() => { if (b.isConnected) { delete b.dataset.sicher; b.classList.remove('scharf'); } }, 3500);
  }; });
}
function saeulen(id, werte) {
  const max = Math.max(1, ...werte);
  return '<div class="saeulen" id="' + id + '">' + werte.map((w, i) => '<button data-i="' + i + '" aria-label="Wert ' + (i + 1) + '"><i style="height:' + (w ? Math.max(3, 100 * w / max) : 0) + '%"></i></button>').join('') + '</div>';
}
function saeulenBinden(id, text) {
  const bs = $$('#' + id + ' button');
  const an = (i) => { bs.forEach((b, k) => b.classList.toggle('an', k === i)); $('#' + id + 'Text').textContent = text(i); };
  bs.forEach((b, i) => { b.setAttribute('aria-label', text(i)); b.onclick = () => an(i); b.onpointerenter = () => an(i); });
  an(bs.length - 1);
}
function zieleHtml() {
  return '<section><h2>Deine Ziele</h2><div class="ziele">' + meilensteine(state).map((m) =>
    '<div class="' + (m.fertig ? 'fertig' : '') + '"><i>' + (m.fertig ? icon('haken') : '') + '</i><span><b>' + m.name + '</b><small>' + m.text + '</small>' + (m.fertig ? '' : '<em class="balken"><i style="width:' + 100 * m.ist / m.soll + '%"></i></em>') + '</span><small>' + (m.fertig ? '' : m.ist + ' von ' + m.soll) + '</small></div>').join('') + '</div></section>';
}

// ---------- Wissen ----------

function zeigeWissen() {
  ansicht.innerHTML = '<header class="seitenkopf"><h1>Was wirklich belegt ist</h1><p>Zu jeder Methode das Fazit, die Studien dafür und die Studien dagegen.</p></header><div class="inhalt">' +
    '<section><h2>Methoden im Vergleich</h2>' + METHODEN.slice().sort((a, b) => b.beleg - a.beleg).map((m) =>
      '<details class="befund"><summary><span><b>' + m.name + '</b>' + belegHtml(m.beleg) + '</span></summary><p>' + BEFUNDE[m.id].fazit + '</p>' + befundListe(BEFUNDE[m.id]) + '</details>').join('') + '</section>' +
    '<section><h2>Und Longevity?</h2><dl class="lang">' + LONGEVITY.map(([t, x]) => '<dt>' + t + '</dt><dd>' + x + '</dd>').join('') + '</dl></section>' +
    '<section><h2>Sicher üben</h2><dl class="lang"><dt>Wim-Hof-Atmung nie im oder am Wasser und nie am Steuer</dt><dd>Durch das schnelle Atmen sinkt das Kohlendioxid im Blut. Der Atemreiz kommt dann später, während der Sauerstoff weiter fällt. Eine Ohnmacht kündigt sich kaum an.</dd>' +
      '<dt>Nicht geeignet ist sie bei</dt><dd>' + SICHERHEIT.map((s) => s.text).join('; ') + '.</dd>' +
      '<dt>Kälte ist hier bewusst nicht dabei</dt><dd>Zur vollständigen Wim-Hof-Methode gehören auch Kaltduschen und Eisbäder. Diese App begleitet nur die Atmung. Kombiniere beides nie gleichzeitig.</dd>' +
      '<dt>Kein Ersatz für Behandlung</dt><dd>Bei Beschwerden, Medikamenten oder Unsicherheit sprich vorher mit deiner Ärztin oder deinem Arzt.</dd></dl></section>' +
    '<section><h2>Quellen</h2><ul class="quellen">' + Object.values(QUELLEN).map(([n, j, u]) => '<li><a href="' + u + '" target="_blank" rel="noopener">' + esc(n) + '</a><small>' + esc(j) + '</small></li>').join('') + '</ul></section></div>';
}

// ---------- Sicherheit, Einrichtung, Einstellungen ----------

function sicherheitHtml() {
  const an = (id) => state.sicherheit && state.sicherheit.punkte.includes(id);
  return '<div class="haken">' + SICHERHEIT.map((s) => '<label for="s-' + s.id + '"><input type="checkbox" id="s-' + s.id + '" data-s="' + s.id + '"' + (an(s.id) ? ' checked' : '') + '><span>' + s.text + '</span></label>').join('') + '</div>' +
    '<div id="sFrei" hidden><p class="notiz">Die Wim-Hof-Atmung bleibt für dich gesperrt. Alle sanften Methoden und Meditationen kannst du nutzen.</p>' +
    schalter('sArzt', 'Ärztlich abgeklärt', 'Meine Ärztin oder mein Arzt hat der Atmung mit Luftanhalten zugestimmt.', state.sicherheit && state.sicherheit.freigegeben) + '</div>';
}
function sicherheitBinden(knopf) {
  const auf = () => {
    const n = $$('[data-s]:checked').length;
    $('#sFrei').hidden = n === 0;
    if (n === 0) $('#sArzt').checked = false;
    if (knopf) knopf.textContent = n ? 'Weiter' : 'Nichts davon trifft zu';
  };
  $$('[data-s]').forEach((c) => c.addEventListener('change', auf)); auf();
}
function sicherheitLesen() {
  state.sicherheit = { datum: new Date().toISOString(), punkte: $$('[data-s]:checked').map((c) => c.dataset.s), freigegeben: $('#sArzt').checked };
  sichern();
}
function zeigeSicherheit(danach) {
  blatt('Deine Gesundheit', '<p class="einleitung">Trifft etwas davon auf dich zu? Die Angaben bleiben auf deinem Gerät.</p>' + sicherheitHtml() + '<div class="klebt"><button class="knopf" id="sOk"></button></div>');
  sicherheitBinden($('#sOk'));
  $('#sOk').onclick = () => { sicherheitLesen(); danach(); };
}

function einrichten(schritt) {
  if (schritt === 1) {
    blatt('', '<div class="start">' + seeSvg(9, '0 26 390 440') + '<div><h1>Atme dich stark und ruhig</h1><p>Du lernst die Wim-Hof-Atmung in sechs Stufen, vom ersten Atemzug an. Dazu gibt es ruhige Atemübungen und Meditationen.</p></div></div>' +
      '<section><h2>Was ist dir am wichtigsten?</h2><div class="zielwahl" role="radiogroup">' + Object.entries(ZIELE).map(([k, z]) => '<button role="radio" aria-checked="' + (state.profil.ziel === k) + '" data-z="' + k + '"><b>' + z.name + '</b><small>' + z.text + '</small></button>').join('') + '</div></section>' +
      '<div class="klebt"><button class="knopf" id="eWeiter">Weiter</button></div>', { fest: true });
    $$('[data-z]').forEach((b) => { b.onclick = () => { state.profil.ziel = b.dataset.z; $$('[data-z]').forEach((x) => x.setAttribute('aria-checked', x === b)); }; });
    $('#eWeiter').onclick = () => { sichern(); einrichten(2); };
  } else if (schritt === 2) {
    blatt('Zuerst deine Sicherheit', '<p class="einleitung">Die Wim-Hof-Atmung ist kräftig und nicht für alle geeignet. Trifft etwas davon auf dich zu?</p>' + sicherheitHtml() + '<p class="leise">Die Angaben bleiben auf deinem Gerät.</p><div class="klebt"><button class="knopf" id="eWeiter"></button></div>', { zurueck: () => einrichten(1) });
    sicherheitBinden($('#eWeiter'));
    $('#eWeiter').onclick = () => { sicherheitLesen(); einrichten(3); };
  } else {
    blatt('Dein Rhythmus', '<section><h2>Wie oft pro Woche?</h2>' + wahl('woche', [2, 3, 4, 5, 6, 7].map((n) => [n, n + '×']), state.profil.wochenziel) + '<p class="leise">Vier Mal ist ein guter Anfang. Oft reichen fünf Minuten.</p></section>' +
      '<section><h2>Wann übst du am liebsten?</h2>' + wahl('zeit', [['morgens', 'Morgens'], ['abends', 'Abends'], ['flexibel', 'Verschieden']], state.profil.zeit) + '<p class="leise" id="zeitText"></p></section>' +
      '<div class="klebt"><button class="knopf" id="eFertig">Meinen Plan ansehen</button></div>', { zurueck: () => einrichten(2) });
    const text = () => { $('#zeitText').textContent = zeitText(state.profil.zeit); }; text();
    wahlBinden('woche', (k) => { state.profil.wochenziel = Number(k); });
    wahlBinden('zeit', (k) => { state.profil.zeit = k; text(); });
    $('#eFertig').onclick = () => { state.eingerichtet = true; sichern(); blattZu(); window.scrollTo(0, 0); };
  }
}
const zeitText = (z) => ({ morgens: 'Ideal für die Wim-Hof-Atmung: vor dem Frühstück, mit leerem Magen.', abends: 'Abends passen Resonanzatmung und Body-Scan besser. Wim Hof macht eher wach.', flexibel: 'Verknüpf das Üben mit etwas Festem, zum Beispiel nach dem Zähneputzen.' }[z]);

function zeigeEinstellungen() {
  const v = Ton.deutsche(), vorschau = !!window.ATEM_VORSCHAU;
  blatt('Einstellungen',
    '<section><h2>Mein Ziel</h2>' + wahl('ziel', Object.entries(ZIELE).map(([k, z]) => [k, z.name]), state.profil.ziel) + '</section>' +
    '<section><h2>Einheiten pro Woche</h2>' + wahl('woche', [2, 3, 4, 5, 6, 7].map((n) => [n, n + '×']), state.profil.wochenziel) + '</section>' +
    '<section><h2>Ton</h2>' + schalter('tAtem', 'Atemrauschen', 'Steigt beim Einatmen, fällt beim Ausatmen', state.ton.atem) + schalter('tStimme', 'Stimme', 'Sagt Runden und Meditationen an', state.ton.stimme) +
      schalter('tZeichen', 'Klangschale', 'Zu Beginn, beim Halten und am Ende', state.ton.zeichen) + schalter('tVorrang', 'Ton hat Vorrang', 'Auch bei stummem iPhone zu hören, hält aber deine Musik an', state.ton.vorrang) +
      (v.length > 1 ? '<label class="feld" for="tName">Welche Stimme?<select id="tName"><option value="">Automatisch</option>' + v.map((x) => '<option' + (x.name === state.ton.stimmeName ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select></label>' : '') +
      '<button class="knopf still klein" id="tTest">Ton testen</button><p class="leise">Eine natürlichere Stimme lädst du am iPhone unter Einstellungen, Bedienungshilfen, Gesprochene Inhalte, Stimmen, Deutsch.</p></section>' +
    '<section><h2>Gesundheit</h2><p>' + (whmErlaubt(state) ? 'Die Wim-Hof-Atmung ist freigegeben.' : 'Die Wim-Hof-Atmung ist gesperrt.') + '</p><button class="knopf still klein" id="gAendern">Angaben ändern</button></section>' +
    (vorschau ? '<section><h2>Daten</h2><p>Das ist die Vorschau. Dein Fortschritt hier wird nicht in die installierte App übernommen.</p></section>' :
      '<section><h2>Daten</h2><p>Alles liegt nur auf diesem Gerät. Sichere es ab und zu, denn iOS kann Daten lange ungenutzter Web-Apps löschen.' + (state.sicherungAm ? ' Letzte Sicherung: ' + new Date(state.sicherungAm).toLocaleDateString('de-DE') + '.' : '') + '</p><button class="knopf still klein" id="dRaus">Sicherung speichern</button><label class="knopf still klein" for="dRein">Sicherung laden</label><input type="file" id="dRein" accept="application/json,.json" class="weg"></section>'));
  wahlBinden('ziel', (k) => { state.profil.ziel = k; sichern(); });
  wahlBinden('woche', (k) => { state.profil.wochenziel = Number(k); sichern(); });
  [['tAtem', 'atem'], ['tStimme', 'stimme'], ['tZeichen', 'zeichen'], ['tVorrang', 'vorrang']].forEach(([id, k]) => { $('#' + id).onchange = (e) => { state.ton[k] = e.target.checked; Ton.einstellen(state.ton); sichern(); }; });
  if ($('#tName')) $('#tName').onchange = (e) => { state.ton.stimmeName = e.target.value || null; Ton.einstellen(state.ton); sichern(); };
  $('#tTest').onclick = () => { Ton.stumm(false); Ton.wecken(); Ton.zeichen(); Ton.atem(1, 3); setTimeout(() => { if (!Player.aktiv()) Ton.atem(-1, 3); }, 3000); Ton.sag('Tief einatmen. Und loslassen.'); };
  $('#gAendern').onclick = () => zeigeSicherheit(zeigeEinstellungen);
  if (vorschau) return;
  $('#dRaus').onclick = sicherungRaus;
  $('#dRein').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then((t) => {
      const roh = JSON.parse(t);
      if (!roh || roh.v !== 1 || !Array.isArray(roh.logs)) throw new Error('fremde Datei');
      state = pruefeStand(roh); Ton.einstellen(state.ton); sichern(); blattZu(); melde(state.logs.length + ' Einheiten geladen.');
    }).catch(() => melde('Das ist keine Atem-Sicherung. Es wurde nichts geändert.'));
  };
}

async function sicherungRaus() {
  const d = new Date();
  const name = 'atem-sicherung-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.json';
  const datei = new File([JSON.stringify(state, null, 1)], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [datei] })) await navigator.share({ files: [datei] });
    else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
    state.sicherungAm = d.toISOString(); sichern(); melde('Sicherung erstellt.');
  } catch (e) { if (e.name !== 'AbortError') melde('Die Sicherung hat nicht geklappt.'); }
}

// ---------- Start und Aktualisierung ----------

// Nach einem Update neu laden, aber nie mitten in einer Einheit
if ('serviceWorker' in navigator && !window.ATEM_VORSCHAU) {
  let wartet = false;
  const hatte = !!navigator.serviceWorker.controller;
  const laden = () => { if (wartet && !Player.aktiv() && blattEl.hidden) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hatte) { wartet = true; laden(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { reg.update().catch(() => {}); laden(); } });
  }).catch(() => {});
}
// Nach Mitternacht oder langem Hintergrund die Startseite auffrischen
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !Player.aktiv() && blattEl.hidden) zeige(); });

zeige();
if (!state.eingerichtet) einrichten(1);
