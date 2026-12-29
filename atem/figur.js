// Atem – die Zeichnungen: Oberkörper mit Lunge, ganzer Körper, Atemkurve, See
//
// Der Oberkörper zeigt, was beim Atmen wirklich passiert: Das Zwerchfell senkt sich,
// der Bauch geht nach außen, dann weitet sich die Brust. Alle Formen werden zwischen
// "leer" und "voll" überblendet, gesteuert vom Füllstand b (0 bis 1).

const mix = (a, b, t) => a + (b - a) * t;

// Überblendet zwei Pfade mit gleicher Struktur
function mixPfad(a, b, t) {
  let i = 0;
  const zb = b.match(/-?\d+(\.\d+)?/g).map(Number);
  return a.replace(/-?\d+(\.\d+)?/g, (z) => mix(Number(z), zb[i++], t).toFixed(1));
}

const LUNGE_LEER = 'M160,166 C164,150 176,142 189,152 C206,166 213,196 214,228 C200,214 180,208 162,208 C158,196 157,180 160,166 Z';
const LUNGE_VOLL = 'M160,158 C164,134 183,126 201,138 C226,156 236,206 237,268 C214,252 186,248 162,248 C157,222 156,190 160,158 Z';
const ZWERCH_LEER = 'M74,262 C90,224 126,216 150,216 C174,216 210,224 226,262';
const ZWERCH_VOLL = 'M56,286 C84,262 126,256 150,256 C174,256 216,262 244,286';
const TORSO_LEER = 'M135,84 L135,108 C134,122 116,130 96,136 C66,145 50,164 47,196 L38,330 L262,330 L253,196 C250,164 234,145 204,136 C184,130 166,122 165,108 L165,84 Z';
const TORSO_VOLL = 'M135,82 L135,104 C134,117 116,124 94,129 C62,138 44,160 41,194 L30,330 L270,330 L259,194 C256,160 238,138 206,129 C184,124 166,117 165,104 L165,82 Z';
const FLANKE_LEER = 'M80,206 C84,240 82,280 76,330 M220,206 C216,240 218,280 224,330';
const FLANKE_VOLL = 'M70,206 C70,240 62,284 60,330 M230,206 C230,240 238,284 240,330';

// Ring um die Figur: Radius 146, Mitte 150/172
const RING = { cx: 150, cy: 172, r: 146 };

function ringPunkte(n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + 2 * Math.PI * i / n;
    const x = (RING.cx + RING.r * Math.cos(a)).toFixed(1), y = (RING.cy + RING.r * Math.sin(a)).toFixed(1);
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + (n > 32 ? 4 : 4.6) + '" class="zp"/>';
  }
  return s;
}

function oberkoerperSvg(opt) {
  const o = opt || {};
  return '<svg class="figur" viewBox="-6 16 312 312" aria-hidden="true">' +
    '<defs><clipPath id="torsoClip"><circle cx="150" cy="172" r="132"/></clipPath></defs>' +
    '<g class="ring"></g>' +
    '<circle class="ringbogen" cx="150" cy="172" r="146" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 150 172)"/>' +
    '<g clip-path="url(#torsoClip)"><g transform="translate(18 28) scale(.88)">' +
      '<ellipse class="haut" data-t="kopf" cx="150" cy="62" rx="29" ry="37"/>' +
      '<path class="haut" data-t="torso" d="' + TORSO_LEER + '"/>' +
      '<path class="linie" data-t="flanke" d="' + FLANKE_LEER + '"/>' +
      '<ellipse class="bauch" data-t="bauch" cx="150" cy="300" rx="42" ry="20"/>' +
      '<path class="rohr" d="M150,96 L150,152 M150,150 C150,164 142,168 134,178 M150,150 C150,164 158,168 166,178"/>' +
      '<g transform="translate(300 0) scale(-1 1)"><path class="lunge" data-t="lunge" d="' + LUNGE_LEER + '"/></g>' +
      '<path class="lunge" data-t="lunge" d="' + LUNGE_LEER + '"/>' +
      '<path class="zwerch" data-t="zwerch" d="' + ZWERCH_LEER + '"/>' +
      '<path class="herz" data-t="herz" d="M156,212 c-7,-6 -12,-10 -12,-16 c0,-8 9,-10 12,-3 c3,-7 12,-5 12,3 c0,6 -5,10 -12,16 Z"/>' +
      '<g class="luft"></g>' +
    '</g></g>' +
    (o.beschriftet ? '<g class="namen"><path d="M204,178 L252,92"/><text x="262" y="84" text-anchor="middle">Lunge</text>' +
      '<path d="M100,252 L52,296"/><text x="0" y="312">Zwerchfell</text></g>' : '') +
    '</svg>';
}

// Steuert eine gezeichnete Figur. zeichne(b, richtung) mit richtung 1 = ein, -1 = aus, 0 = halten
function oberkoerper(svg) {
  const teil = {};
  svg.querySelectorAll('[data-t]').forEach((e) => { (teil[e.dataset.t] = teil[e.dataset.t] || []).push(e); });
  const luft = svg.querySelector('.luft');
  const punkte = [];
  for (let i = 0; i < 14; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('r', i % 3 === 0 ? 3.4 : 2.4);
    luft.appendChild(c);
    punkte.push({ el: c, phase: i / 14, seite: i % 2 ? 1 : -1, streu: (i * 37 % 14) - 7 });
  }
  const ring = svg.querySelector('.ring');
  const bogen = svg.querySelector('.ringbogen');
  let anzahl = 0;
  return {
    zeichne(b, richtung, zeit, herz) {
      const t = Math.max(0, Math.min(1, b));
      // Erst der Bauch, dann die Brust
      const bauch = Math.min(1, t * 1.5), brust = Math.max(0, (t - 0.18) / 0.82);
      teil.lunge.forEach((e) => { e.setAttribute('d', mixPfad(LUNGE_LEER, LUNGE_VOLL, t)); e.style.fillOpacity = mix(0.28, 0.95, t); });
      teil.zwerch[0].setAttribute('d', mixPfad(ZWERCH_LEER, ZWERCH_VOLL, bauch));
      teil.torso[0].setAttribute('d', mixPfad(TORSO_LEER, TORSO_VOLL, brust));
      teil.flanke[0].setAttribute('d', mixPfad(FLANKE_LEER, FLANKE_VOLL, bauch));
      teil.kopf[0].setAttribute('cy', mix(62, 59, brust));
      teil.bauch[0].setAttribute('rx', mix(38, 74, bauch));
      teil.bauch[0].setAttribute('ry', mix(12, 26, bauch));
      const puls = herz ? 1 + 0.16 * Math.max(0, Math.sin(zeit * Math.PI * 2)) ** 6 : 1;
      teil.herz[0].style.transform = 'scale(' + puls.toFixed(3) + ')';
      teil.herz[0].style.opacity = herz ? 1 : 0;
      for (const p of punkte) {
        if (!richtung) { p.el.style.opacity = 0; continue; }
        const lauf = (zeit * 0.55 + p.phase) % 1;
        const u = richtung > 0 ? lauf : 1 - lauf;      // 0 = draußen, 1 = in der Lunge
        let x, y;
        if (u < 0.45) {                                // Bogen von außen zu Nase und Mund
          const k = u / 0.45, q = 1 - k;
          const x0 = 150 + p.seite * (76 + p.streu), y0 = 84 + p.streu * 2.4;
          x = q * q * x0 + 2 * q * k * (150 + p.seite * 44) + k * k * 150;
          y = q * q * y0 + 2 * q * k * (66 + p.streu) + k * k * 78;
        } else if (u < 0.75) {                         // Luftröhre
          x = 150; y = mix(78, 156, (u - 0.45) / 0.3);
        } else {                                       // Verzweigung in beide Lungenflügel
          const k = (u - 0.75) / 0.25;
          x = 150 + p.seite * k * (24 + Math.abs(p.streu)); y = mix(156, 204, k);
        }
        p.el.setAttribute('cx', x.toFixed(1)); p.el.setAttribute('cy', y.toFixed(1));
        p.el.style.opacity = Math.min(1, lauf * 5, (1 - lauf) * 5).toFixed(2);
      }
    },
    zaehler(n, fertig) {
      if (n !== anzahl) { ring.innerHTML = n ? ringPunkte(n) : ''; anzahl = n; }
      Array.from(ring.children).forEach((c, i) => c.classList.toggle('voll', i < fertig));
    },
    fortschritt(p) { bogen.setAttribute('stroke-dasharray', p == null ? '0 100' : (Math.max(0, Math.min(1, p)) * 100).toFixed(2) + ' 100'); },
  };
}

// ---------- Ganzer Körper für Meditationen ----------
// Zwei Körperseiten als runde Linien, dazu ein Lichtfleck, der zur genannten Stelle wandert.

const ORTE = {
  ganz: [150, 172, 128], kopf: [150, 62, 34], nase: [150, 66, 17], schulter: [150, 116, 50], brust: [150, 138, 42],
  herz: [158, 134, 26], bauch: [150, 172, 34], haende: [150, 196, 74], becken: [150, 202, 38], beine: [150, 236, 40],
  waden: [150, 274, 34], fuesse: [150, 306, 30],
};

function koerperSvg() {
  return '<svg class="figur ganz" viewBox="-6 16 312 312" aria-hidden="true">' +
    '<defs><radialGradient id="lichtV"><stop offset="0" stop-color="var(--glut)" stop-opacity=".95"/><stop offset=".55" stop-color="var(--glut)" stop-opacity=".5"/><stop offset="1" stop-color="var(--glut)" stop-opacity="0"/></radialGradient>' +
    '<mask id="koerperMaske"><g fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">' + KOERPER_FORM + '</g></mask></defs>' +
    '<circle class="ringbahn" cx="150" cy="172" r="146"/>' +
    '<circle class="ringbogen" cx="150" cy="172" r="146" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 150 172)"/>' +
    '<g class="koerper" stroke-linecap="round" stroke-linejoin="round">' + KOERPER_FORM + '</g>' +
    '<g mask="url(#koerperMaske)"><circle class="licht" cx="150" cy="172" r="100" fill="url(#lichtV)"/></g>' +
    '</svg>';
}
const KOERPER_FORM =
  '<ellipse cx="150" cy="62" rx="17" ry="21" stroke="none"/>' +
  '<path d="M150,78 V98" stroke-width="13" fill="none"/>' +
  '<path d="M124,106 C134,98 166,98 176,106 C181,130 172,152 172,170 C174,186 176,196 175,206 H125 C124,196 126,186 128,170 C128,152 119,130 124,106 Z" stroke-width="8"/>' +
  '<path d="M121,110 C108,136 102,164 94,196 M179,110 C192,136 198,164 206,196" stroke-width="13" fill="none"/>' +
  '<path d="M136,206 C134,238 132,266 131,304 M164,206 C166,238 168,266 169,304" stroke-width="19" fill="none"/>' +
  '<path d="M130,308 L122,312 M170,308 L178,312" stroke-width="12" fill="none"/>';

function koerper(svg) {
  const licht = svg.querySelector('.licht'), bogen = svg.querySelector('.ringbogen');
  const ist = ORTE.ganz.slice();
  let ziel = ORTE.ganz;
  return {
    ort(o) { ziel = ORTE[o] || ORTE.ganz; },
    zeichne(zeit) {
      for (let i = 0; i < 3; i++) ist[i] += (ziel[i] - ist[i]) * 0.03;
      const atem = 1 + 0.07 * Math.sin(zeit * Math.PI * 2 / 9);
      licht.setAttribute('cx', ist[0].toFixed(1)); licht.setAttribute('cy', ist[1].toFixed(1));
      licht.setAttribute('r', (ist[2] * 1.6 * atem).toFixed(1));
    },
    fortschritt(p) { bogen.setAttribute('stroke-dasharray', (Math.max(0, Math.min(1, p)) * 100).toFixed(2) + ' 100'); },
  };
}

// ---------- Atemkurve ----------
// Zeigt das Muster einer Methode als Linie: hoch = ein, runter = aus, flach = halten.

function kurvenPunkte(id) {
  if (id === 'whm') {
    const p = [[0, LOCKER]]; let t = 0;
    const zu = (dt, v) => { t += dt; p.push([t, v]); };
    for (let i = 0; i < 6; i++) { zu(2, 1); zu(1.8, i === 5 ? LEER : LOCKER); }
    zu(13, LEER); zu(2.4, 1); zu(5, 1); zu(2.6, LOCKER);
    return p;
  }
  if (methode(id).gruppe === 'meditieren') {
    const p = []; for (let i = 0; i <= 8; i++) p.push([i * 3, i % 2 ? 0.62 : 0.36]); return p;
  }
  const zyklus = schritteFuer(id, { minuten: 1, rhythmus: id === 'box' ? '4' : '5-5' }).filter((s) => s.art !== 'ruhe');
  const laenge = zyklus.filter((s) => s.zyklus === 1).length;
  const p = [[0, zyklus[0].von]]; let t = 0;
  for (const s of zyklus.slice(0, laenge * (id === 'box' ? 2 : 3))) { t += s.sek; p.push([t, s.bis]); }
  return p;
}

function atemkurve(id, w, h) {
  const p = kurvenPunkte(id), T = p[p.length - 1][0], r = 3;
  const X = (t) => r + (w - 2 * r) * t / T, Y = (v) => h - r - (h - 2 * r) * v;
  let d = 'M' + X(p[0][0]).toFixed(1) + ',' + Y(p[0][1]).toFixed(1);
  for (let i = 1; i < p.length; i++) {
    const x0 = X(p[i - 1][0]), x1 = X(p[i][0]), m = ((x0 + x1) / 2).toFixed(1);
    d += ' C' + m + ',' + Y(p[i - 1][1]).toFixed(1) + ' ' + m + ',' + Y(p[i][1]).toFixed(1) + ' ' + x1.toFixed(1) + ',' + Y(p[i][1]).toFixed(1);
  }
  return '<svg class="kurve" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path d="' + d + '"/></svg>';
}

// ---------- Der See auf der Startseite ----------
// Winterlandschaft mit Eisloch. Licht je nach Tageszeit.

function seeSvg(stunde, ausschnitt) {
  const nacht = stunde >= 18 || stunde < 6;
  const h = nacht
    ? { oben: '#071f27', unten: '#1d5a66', fern: '#1a4d58', nah: '#0f3a44', schnee: '#9fc9cc', eis1: '#2f7480', eis2: '#17505c', sonne: '#f3efe2', sx: 318, sy: 214, sr: 13 }
    : { oben: '#7fc0c9', unten: '#ffd9c2', fern: '#5e9fab', nah: '#2f7480', schnee: '#ffffff', eis1: '#d9efee', eis2: '#8cc5cb', sonne: '#ff7a55', sx: 200, sy: 272, sr: 24 };
  return '<svg class="see" viewBox="' + (ausschnitt || '0 0 390 540') + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    '<defs><linearGradient id="hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + h.oben + '"/><stop offset="1" stop-color="' + h.unten + '"/></linearGradient>' +
    '<linearGradient id="ei" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + h.eis1 + '"/><stop offset="1" stop-color="' + h.eis2 + '"/></linearGradient></defs>' +
    '<rect width="390" height="350" fill="url(#hi)"/>' +
    '<circle cx="' + h.sx + '" cy="' + h.sy + '" r="' + h.sr + '" fill="' + h.sonne + '"/>' +
    '<g transform="translate(0 112)"><path d="M0,192 C40,170 62,132 98,126 C126,122 140,156 172,164 C206,172 222,120 258,112 C296,104 318,158 390,172 V236 H0 Z" fill="' + h.fern + '"/>' +
    '<path d="M98,126 C112,122 122,132 131,143 C120,140 114,150 104,144 C94,140 86,150 76,144 C84,134 90,128 98,126 Z M258,112 C274,108 285,121 295,134 C283,131 276,142 266,135 C255,129 246,141 236,133 C244,121 250,114 258,112 Z" fill="' + h.schnee + '" opacity=".9"/>' +
    '<path d="M0,214 C60,190 110,206 160,212 C230,220 300,190 390,206 V240 H0 Z" fill="' + h.nah + '"/>' +
    '<rect y="233" width="390" height="200" fill="url(#ei)"/>' +
    '<path d="M0,262 C70,254 120,266 190,258 M230,250 C290,256 330,246 390,252 M16,330 C60,323 86,336 118,327" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>' +
    '<g transform="translate(272 292) scale(.8)">' +
      '<ellipse rx="112" ry="37" fill="#fff" opacity=".55"/><ellipse cy="4" rx="103" ry="32" fill="#06242c"/>' +
      '<g class="wellen"><ellipse cy="5" rx="78" ry="22"/><ellipse cy="5" rx="78" ry="22"/><ellipse cy="5" rx="78" ry="22"/></g>' +
    '</g></g></svg>';
}

// ---------- Symbole ----------
const ICONS = {
  heute: '<path d="M3 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2M12 3v7M8.5 6.5 12 3l3.5 3.5"/>',
  methoden: '<path d="M3 14c2.5 0 2.5-8 5-8s2.5 12 5 12 2.5-8 5-8c1.5 0 2 2 3 2"/>',
  verlauf: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  wissen: '<path d="M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2ZM12 6v14"/>',
  zahnrad: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  zu: '<path d="M5 5l14 14M19 5 5 19"/>',
  zurueck: '<path d="M15 4 7 12l8 8"/>',
  weiter: '<path d="M9 4l8 8-8 8"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  los: '<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>',
  ton: '<path d="M4 10v4h4l5 4V6l-5 4H4ZM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
  stumm: '<path d="M4 10v4h4l5 4V6l-5 4H4ZM17 9.5l5 5M22 9.5l-5 5"/>',
  haken: '<path d="M4 12.5 9.5 18 20 6.5"/>',
  schloss: '<path d="M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  weg: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  aussen: '<path d="M8 16 18 6M10 6h8v8"/>',
};
const icon = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
