// Atem – Methoden, Stufenplan und Ablauf der Einheiten
//
// Alles hier ist reine Logik ohne Bildschirm: Jede Einheit wird zu einer Liste von
// Schritten, die der Player abspielt. Füllstand 0 = Lunge leer, 1 = ganz voll.
//
// Schritt: { art, wort, sek, von, bis, ... }
//   art 'ein' | 'aus' | 'halt' | 'offen' | 'ruhe' | 'medi'
//   'offen' endet durch Tippen, spätestens nach max Sekunden.

const LEER = 0.06;     // nach vollem Ausatmen
const LOCKER = 0.28;   // nach lockerem Loslassen (Wim Hof: nicht auspressen)

// ---------- Wim-Hof-Methode ----------
// Originalform laut wimhofmethod.com: 30–40 tiefe Atemzüge, nach dem letzten Ausatmen
// anhalten bis zum Atemreiz, tief einatmen und rund 15 Sekunden halten, 3–4 Runden.
//
// Die Stufen davor sind KEIN Teil der offiziellen Methode, sondern der Einstieg dieser
// App: weniger Atemzüge, weniger Runden, frühere Obergrenze beim Anhalten. Ab Stufe 3
// ist es die Originalform. Die Obergrenze ist ein Sicherheitsnetz, kein Ziel.

const WHM_STUFEN = [
  { nr: 1, name: 'Ankommen',        runden: 2, zuege: 20, max: 30,  einheiten: 4, zwischenruhe: true },
  { nr: 2, name: 'Rhythmus finden', runden: 2, zuege: 30, max: 45,  einheiten: 4, zwischenruhe: true },
  { nr: 3, name: 'Originalform',    runden: 3, zuege: 30, max: 60,  einheiten: 6 },
  { nr: 4, name: 'Vertiefen',       runden: 3, zuege: 35, max: 90,  einheiten: 6 },
  { nr: 5, name: 'Vierte Runde',    runden: 4, zuege: 35, max: 120, einheiten: 8 },
  { nr: 6, name: 'Volle Länge',     runden: 4, zuege: 40, max: 180, einheiten: null },
];

const WHM_TEMPI = {
  ruhig:  { label: 'Ruhig',  ein: 2.4, aus: 2.0 },
  mittel: { label: 'Mittel', ein: 1.9, aus: 1.6 },
  zuegig: { label: 'Zügig',  ein: 1.5, aus: 1.3 },
};

function whmStufe(nr) {
  return WHM_STUFEN[Math.min(WHM_STUFEN.length, Math.max(1, nr || 1)) - 1];
}

function schritteWhm(nr, tempoKey) {
  const s = whmStufe(nr);
  const t = WHM_TEMPI[tempoKey] || WHM_TEMPI.ruhig;
  const out = [{
    art: 'ruhe', wort: 'Ankommen', hinweis: 'Leg dich bequem hin. Schultern locker, Bauch weich.',
    sek: 12, von: LOCKER, bis: LOCKER, sag: 'Leg dich bequem hin. Schultern locker, Bauch weich.',
  }];
  for (let r = 1; r <= s.runden; r++) {
    for (let i = 1; i <= s.zuege; i++) {
      const rest = s.zuege - i + 1;
      let sag = null;
      if (i === 1) sag = 'Runde ' + r + '. Tief ein, in Bauch und Brust. Und loslassen.';
      else if (rest === 5) sag = 'Noch fünf.';
      out.push({ art: 'ein', wort: 'Tief ein', hinweis: 'Bauch, dann Brust', sek: t.ein, von: LOCKER, bis: 1,
        runde: r, runden: s.runden, zug: i, zuege: s.zuege, sag });
      out.push({ art: 'aus', wort: 'Loslassen', hinweis: 'Nicht pressen', sek: t.aus, von: 1, bis: LOCKER,
        runde: r, runden: s.runden, zug: i, zuege: s.zuege });
    }
    // Nach den gezählten Atemzügen einmal ganz tief ein, ausströmen lassen, anhalten
    out.push({ art: 'ein', wort: 'Ganz tief ein', hinweis: 'Ein letztes Mal', sek: 3, von: LOCKER, bis: 1,
      runde: r, runden: s.runden, sag: 'Noch einmal ganz tief ein.' });
    out.push({ art: 'aus', wort: 'Ausströmen lassen', hinweis: 'Dann nicht mehr einatmen', sek: 3.5, von: 1, bis: LEER,
      runde: r, runden: s.runden, sag: 'Lass die Luft raus, und halte an.' });
    out.push({ art: 'offen', wort: 'Halten', hinweis: 'Bis du atmen möchtest. Nicht länger.', max: s.max,
      von: LEER, bis: LEER, runde: r, runden: s.runden });
    out.push({ art: 'ein', wort: 'Tief ein', hinweis: 'Erholungsatem', sek: 3, von: LEER, bis: 1,
      runde: r, runden: s.runden, sag: 'Tief einatmen, und halten.', erholung: true });
    out.push({ art: 'halt', wort: 'Voll halten', hinweis: '15 Sekunden', sek: 15, von: 1, bis: 1,
      runde: r, runden: s.runden, erholung: true });
    out.push({ art: 'aus', wort: 'Loslassen', hinweis: '', sek: 4, von: 1, bis: LOCKER,
      runde: r, runden: s.runden, sag: 'Und loslassen.', erholung: true });
    if (s.zwischenruhe && r < s.runden) {
      out.push({ art: 'ruhe', wort: 'Normal atmen', hinweis: 'Kurz nachspüren, dann kommt die nächste Runde.', sek: 20,
        von: LOCKER, bis: LOCKER, runde: r, runden: s.runden, sag: 'Atme normal weiter und spür kurz nach.' });
    }
  }
  out.push({ art: 'ruhe', wort: 'Nachspüren', hinweis: 'Bleib liegen. Steh erst auf, wenn sich alles normal anfühlt.', sek: 45,
    von: LOCKER, bis: LOCKER, sag: 'Geschafft. Bleib noch einen Moment liegen und spür nach.' });
  return out;
}

// ---------- Gleichmäßige Atemtechniken ----------

const RESONANZ_RHYTHMEN = {
  '5-5':     { label: '5 / 5',     ein: 5,   aus: 5,   text: '6 Atemzüge pro Minute. Der Klassiker und der beste Start.' },
  '4-6':     { label: '4 / 6',     ein: 4,   aus: 6,   text: '6 pro Minute mit längerem Ausatmen. Angenehm am Abend.' },
  '5.5-5.5': { label: '5,5 / 5,5', ein: 5.5, aus: 5.5, text: 'Rund 5,5 pro Minute.' },
  '6-6':     { label: '6 / 6',     ein: 6,   aus: 6,   text: '5 pro Minute. Erst, wenn sich 5 / 5 leicht anfühlt.' },
};
const BOX_RHYTHMEN = {
  '3': { label: '3 Sekunden', sek: 3, text: 'Für den Einstieg.' },
  '4': { label: '4 Sekunden', sek: 4, text: 'Die übliche Form.' },
  '5': { label: '5 Sekunden', sek: 5, text: 'Wenn 4 mühelos geht.' },
};

function wiederhole(zyklus, minuten) {
  const zyklusSek = zyklus.reduce((a, s) => a + s.sek, 0);
  const n = Math.max(1, Math.round(minuten * 60 / zyklusSek));
  const out = [];
  for (let i = 1; i <= n; i++) for (const s of zyklus) {
    out.push(Object.assign({}, s, { zyklus: i, zyklen: n, sag: i <= 2 ? s.sag : null }));
  }
  return out;
}

const auftakt = (text) => ({ art: 'ruhe', wort: 'Ankommen', hinweis: text, sek: 8, von: LOCKER, bis: LOCKER, sag: text });
const ausklang = (text) => ({ art: 'ruhe', wort: 'Fertig', hinweis: text, sek: 10, von: LOCKER, bis: LOCKER, sag: text });

function schritteSeufzen(minuten) {
  return [
    auftakt('Setz dich bequem hin. Gleich zweimal durch die Nase ein, dann lang durch den Mund aus.'),
    ...wiederhole([
      { art: 'ein', wort: 'Einatmen', hinweis: 'Durch die Nase', sek: 2.6, von: 0.1, bis: 0.78, sag: 'Ein' },
      { art: 'ein', wort: 'Nachfüllen', hinweis: 'Ein kurzer zweiter Zug', sek: 1.2, von: 0.78, bis: 1, sag: 'und nach', nachzug: true },
      { art: 'aus', wort: 'Lang ausatmen', hinweis: 'Durch den Mund, ganz leer', sek: 6.2, von: 1, bis: 0.1, sag: 'Lang aus' },
    ], minuten),
    ausklang('Atme normal weiter. Spür, was sich verändert hat.'),
  ];
}

function schritteResonanz(minuten, key) {
  const r = RESONANZ_RHYTHMEN[key] || RESONANZ_RHYTHMEN['5-5'];
  return [
    auftakt('Setz dich aufrecht hin. Atme sanft durch die Nase, ohne Kraft.'),
    ...wiederhole([
      { art: 'ein', wort: 'Einatmen', hinweis: 'Sanft durch die Nase', sek: r.ein, von: 0.12, bis: 0.86, sag: 'Ein' },
      { art: 'aus', wort: 'Ausatmen', hinweis: 'Weich ausströmen lassen', sek: r.aus, von: 0.86, bis: 0.12, sag: 'Aus' },
    ], minuten),
    ausklang('Lass den Atem wieder von allein kommen.'),
  ];
}

function schritteBox(minuten, key) {
  const s = (BOX_RHYTHMEN[key] || BOX_RHYTHMEN['4']).sek;
  return [
    auftakt('Setz dich aufrecht hin. Vier gleich lange Seiten: ein, halten, aus, halten.'),
    ...wiederhole([
      { art: 'ein', wort: 'Einatmen', hinweis: 'Durch die Nase', sek: s, von: 0.1, bis: 0.9, sag: 'Ein' },
      { art: 'halt', wort: 'Halten', hinweis: 'Kehle locker', sek: s, von: 0.9, bis: 0.9, sag: 'Halten' },
      { art: 'aus', wort: 'Ausatmen', hinweis: 'Gleichmäßig', sek: s, von: 0.9, bis: 0.1, sag: 'Aus' },
      { art: 'halt', wort: 'Halten', hinweis: 'Ruhig bleiben', sek: s, von: 0.1, bis: 0.1, sag: 'Halten' },
    ], minuten),
    ausklang('Atme wieder frei.'),
  ];
}

// ---------- Meditationen ----------
// Die Ansagen verteilen sich über die gewählte Dauer. ort = Stelle im Körperbild.

const MEDI_TEXTE = {
  achtsamkeit: [
    { ort: 'ganz',  text: 'Setz dich aufrecht und bequem hin. Schließ die Augen oder lass den Blick weich werden.' },
    { ort: 'bauch', text: 'Atme zweimal tief durch. Dann lass den Atem von allein laufen.' },
    { ort: 'nase',  text: 'Wo spürst du den Atem am deutlichsten? An der Nase, in der Brust oder im Bauch. Bleib bei dieser Stelle.' },
    { ort: 'nase',  text: 'Folge einem Einatmen von Anfang bis Ende. Und einem Ausatmen.' },
    { ort: 'kopf',  text: 'Deine Gedanken wandern irgendwann ab. Das ist kein Fehler. Es zu bemerken ist die Übung.' },
    { ort: 'bauch', text: 'Wenn du abgeschweift bist: Benenne es kurz als Denken und komm freundlich zum Atem zurück.' },
    { ort: 'brust', text: 'Du musst nichts verändern. Der Atem darf kurz sein oder lang.' },
    { ort: 'kopf',  text: 'Wo bist du gerade? Falls in Gedanken, komm einfach zurück.' },
    { ort: 'ganz',  text: 'Weite die Aufmerksamkeit auf den ganzen Körper. Spür, wie er sitzt und atmet.' },
    { ort: 'ganz',  text: 'Nimm die Geräusche um dich wahr. Beweg Finger und Zehen. Öffne die Augen, wenn du so weit bist.' },
  ],
  bodyscan: [
    { ort: 'ganz',    text: 'Leg dich auf den Rücken, Arme neben dem Körper. Heute musst du nichts leisten.' },
    { ort: 'bauch',   text: 'Atme drei Mal lang aus. Mit jedem Ausatmen sinkst du etwas tiefer in die Unterlage.' },
    { ort: 'fuesse',  text: 'Geh mit der Aufmerksamkeit in deine Füße. Zehen, Sohlen, Fersen. Lass sie schwer werden.' },
    { ort: 'waden',   text: 'Spür deine Unterschenkel und Knie. Nur wahrnehmen und loslassen.' },
    { ort: 'beine',   text: 'Deine Oberschenkel. Lass sie breit und schwer aufliegen.' },
    { ort: 'becken',  text: 'Becken und Gesäß. Gib das ganze Gewicht an den Boden ab.' },
    { ort: 'bauch',   text: 'Dein Bauch hebt und senkt sich von allein. Du musst nichts dafür tun.' },
    { ort: 'brust',   text: 'Brust und Rücken. Spür, wie sich der Brustkorb weitet und wieder sinkt.' },
    { ort: 'haende',  text: 'Hände und Arme. Jeder Finger wird weich, die Arme werden warm und schwer.' },
    { ort: 'schulter',text: 'Schultern und Nacken. Lass sie von den Ohren wegsinken.' },
    { ort: 'kopf',    text: 'Kiefer locker, Zunge weich, Stirn glatt. Auch die Augen dürfen ausruhen.' },
    { ort: 'ganz',    text: 'Spür den ganzen Körper auf einmal, schwer, warm und ruhig. Bleib einfach hier.' },
    { ort: 'ganz',    text: 'Wenn du schlafen möchtest, bleib liegen. Sonst beweg langsam Finger und Zehen und komm zurück.' },
  ],
  metta: [
    { ort: 'ganz', text: 'Setz dich bequem hin. Leg eine Hand auf die Brust, wenn du magst.' },
    { ort: 'herz', text: 'Denk an jemanden, bei dem dir sofort warm wird. Einen Menschen oder ein Tier.' },
    { ort: 'herz', text: 'Wünsch diesem Wesen im Stillen: Mögest du gesund sein. Mögest du sicher sein. Mögest du glücklich sein.' },
    { ort: 'brust', text: 'Bemerk, wie sich das in der Brust anfühlt. Auch nichts zu spüren ist in Ordnung.' },
    { ort: 'herz', text: 'Jetzt du selbst: Möge ich gesund sein. Möge ich sicher sein. Möge ich mit Leichtigkeit leben.' },
    { ort: 'herz', text: 'Denk an jemanden, den du nur vom Sehen kennst. Wünsch auch dieser Person: Mögest du gesund und glücklich sein.' },
    { ort: 'brust', text: 'Und jemand, mit dem es gerade etwas schwierig ist. Nur so weit, wie es sich gut anfühlt.' },
    { ort: 'ganz', text: 'Weite den Wunsch aus: auf deine Straße, deine Stadt, auf alle. Mögen alle gesund und sicher sein.' },
    { ort: 'ganz', text: 'Lass die Worte los. Bleib noch einen Moment bei dem Gefühl und öffne dann die Augen.' },
  ],
};

function schritteMedi(id, minuten) {
  const sek = minuten * 60;
  const texte = MEDI_TEXTE[id];
  // Erste Ansage nach 2 Sekunden, die letzte 20 Sekunden vor Schluss
  const anfang = 2, ende = Math.max(anfang + 1, sek - 20);
  const cues = texte.map((c, i) => ({ t: anfang + (ende - anfang) * i / (texte.length - 1), text: c.text, ort: c.ort }));
  return [{ art: 'medi', wort: '', sek, von: 0.3, bis: 0.3, cues }];
}

// ---------- Methoden-Katalog ----------

const METHODEN = [
  {
    id: 'whm', name: 'Wim-Hof-Atmung', gruppe: 'atmen', beleg: 2,
    kurz: 'Kraftvoll atmen, loslassen, anhalten',
    fuer: 'Energie, Fokus, Umgang mit Stress',
    haltung: 'Liegend oder sicher sitzend',
    so: [
      ['Bequem hinlegen', 'Am besten vor dem Frühstück oder mit leerem Magen. Bauch und Brust müssen frei sein.'],
      ['30 bis 40 tiefe Atemzüge', 'Durch Nase oder Mund voll ein, erst in den Bauch, dann in die Brust. Durch den Mund locker loslassen, nicht auspressen.'],
      ['Ausatmen und anhalten', 'Nach dem letzten Zug noch einmal ganz tief ein, ausströmen lassen und nicht mehr einatmen. Warte, bis du atmen möchtest.'],
      ['Erholungsatem', 'Tief einatmen und etwa 15 Sekunden halten, dann loslassen. Das ist eine Runde.'],
      ['3 bis 4 Runden', 'Direkt wieder von vorn. Danach in Ruhe nachspüren.'],
    ],
    normal: 'Kribbeln in Händen und Gesicht, leichter Schwindel und Wärme sind häufig und verschwinden meist schnell. Wird es unangenehm: Augen auf und normal weiteratmen.',
  },
  {
    id: 'seufzen', name: 'Zyklisches Seufzen', gruppe: 'atmen', beleg: 2,
    kurz: 'Zweimal ein, einmal lang aus',
    fuer: 'Schnell runterkommen, bessere Stimmung',
    haltung: 'Überall, sitzend oder liegend',
    dauern: [1, 3, 5, 10], aufbau: [[0, 3], [3, 5]],
    so: [
      ['Einatmen', 'Durch die Nase, bis die Lunge angenehm voll ist.'],
      ['Nachfüllen', 'Ein zweiter, kurzer Zug durch die Nase obendrauf.'],
      ['Lang ausatmen', 'Langsam durch den Mund, bis alle Luft draußen ist.'],
    ],
  },
  {
    id: 'resonanz', name: 'Resonanzatmung', gruppe: 'atmen', beleg: 3,
    kurz: 'Rund 6 Atemzüge pro Minute',
    fuer: 'Blutdruck, Herzratenvariabilität, Ruhe',
    haltung: 'Aufrecht sitzend, abends auch liegend',
    dauern: [3, 5, 10, 15, 20], aufbau: [[0, 5], [4, 10], [16, 15]],
    so: [
      ['Sanft einatmen', 'Etwa 5 Sekunden durch die Nase. Nicht maximal voll, eher drei Viertel.'],
      ['Weich ausatmen', 'Etwa 5 Sekunden, ohne Druck.'],
      ['Dranbleiben', 'Wird dir schwindelig, atmest du zu tief. Nimm weniger Luft, behalte das Tempo.'],
    ],
  },
  {
    id: 'box', name: 'Box-Atmung', gruppe: 'atmen', beleg: 1,
    kurz: 'Ein, halten, aus, halten',
    fuer: 'Sammeln vor etwas Wichtigem',
    haltung: 'Aufrecht sitzend',
    dauern: [2, 3, 5, 10], aufbau: [[0, 3], [4, 5]],
    so: [
      ['Einatmen', '4 Sekunden durch die Nase.'],
      ['Halten', '4 Sekunden, Kehle und Schultern locker.'],
      ['Ausatmen', '4 Sekunden gleichmäßig.'],
      ['Halten', '4 Sekunden leer, dann von vorn.'],
    ],
  },
  {
    id: 'achtsamkeit', name: 'Atem-Meditation', gruppe: 'meditieren', beleg: 3,
    kurz: 'Achtsamkeit auf den Atem',
    fuer: 'Stress, Angst, Aufmerksamkeit',
    haltung: 'Aufrecht sitzend',
    dauern: [3, 5, 10, 15, 20], aufbau: [[0, 5], [5, 10], [20, 15]],
    so: [
      ['Atem laufen lassen', 'Nichts steuern, nur beobachten.'],
      ['Abschweifen bemerken', 'Das passiert allen. Der Moment des Bemerkens ist die eigentliche Übung.'],
      ['Freundlich zurückkommen', 'So oft wie nötig.'],
    ],
  },
  {
    id: 'bodyscan', name: 'Body-Scan', gruppe: 'meditieren', beleg: 2,
    kurz: 'Tiefenentspannung nach Art des Yoga Nidra',
    fuer: 'Schlaf, Erholung, Cortisol',
    haltung: 'Auf dem Rücken liegend',
    dauern: [5, 11, 20, 30], aufbau: [[0, 11], [12, 20]],
    so: [
      ['Hinlegen', 'Decke drüber, Licht aus. Einschlafen ist erlaubt.'],
      ['Durch den Körper wandern', 'Von den Füßen bis zum Kopf, eine Stelle nach der anderen.'],
      ['Schwer werden lassen', 'Nur spüren und loslassen, nichts erzwingen.'],
    ],
  },
  {
    id: 'metta', name: 'Metta-Meditation', gruppe: 'meditieren', beleg: 1,
    kurz: 'Liebende Güte für dich und andere',
    fuer: 'Verbundenheit, Milde mit dir selbst',
    haltung: 'Bequem sitzend',
    dauern: [5, 10, 15, 20], aufbau: [[0, 5], [5, 10], [15, 15]],
    so: [
      ['Mit jemand Liebem beginnen', 'Ein Mensch oder ein Tier, bei dem dir warm wird.'],
      ['Gute Wünsche schicken', 'Gesund, sicher, glücklich. Im eigenen Tempo.'],
      ['Den Kreis erweitern', 'Zu dir selbst, zu Bekannten, zu schwierigen Menschen, zu allen.'],
    ],
  },
];

const methode = (id) => METHODEN.find((m) => m.id === id);

function schritteFuer(id, opt) {
  const o = opt || {};
  if (id === 'whm') return schritteWhm(o.stufe, o.tempo);
  if (id === 'seufzen') return schritteSeufzen(o.minuten);
  if (id === 'resonanz') return schritteResonanz(o.minuten, o.rhythmus);
  if (id === 'box') return schritteBox(o.minuten, o.rhythmus);
  return schritteMedi(id, o.minuten);
}

// Geschätzte Dauer in Sekunden. Offenes Anhalten zählt mit zwei Dritteln der Obergrenze.
function dauerVon(schritte) {
  return Math.round(schritte.reduce((a, s) => a + (s.art === 'offen' ? s.max * 2 / 3 : s.sek), 0));
}

// ---------- Langsamer Aufbau ----------

// Empfohlene Dauer wächst mit der Zahl der Einheiten, die du mit der Methode gemacht hast
function empfohleneDauer(state, id) {
  const m = methode(id);
  if (!m || !m.aufbau) return null;
  const n = state.logs.filter((l) => l.methode === id && !l.abgebrochen).length;
  return m.aufbau.reduce((d, [ab, min]) => (n >= ab ? min : d), m.aufbau[0][1]);
}

// Wo stehst du auf der Wim-Hof-Treppe, und ist der nächste Schritt dran?
function whmCoach(state) {
  const s = whmStufe(state.whm.stufe);
  const seit = state.whm.seit ? new Date(state.whm.seit) : new Date(0);
  const hier = state.logs.filter((l) => l.methode === 'whm' && l.stufe === s.nr && !l.abgebrochen && new Date(l.datum) >= seit);
  const gut = hier.filter((l) => l.gefuehl !== 'schlecht').length;
  const letzte = hier.slice(-3);
  const schlecht = letzte.filter((l) => l.gefuehl === 'schlecht').length;
  const letzteSchlecht = letzte.length > 0 && letzte[letzte.length - 1].gefuehl === 'schlecht';
  const noetig = s.einheiten;
  const hoch = noetig != null && gut >= noetig && !letzteSchlecht;
  const runter = s.nr > 1 && schlecht >= 2;
  let text;
  if (runter) text = 'Die letzten Einheiten waren unangenehm. Eine Stufe leichter ist jetzt der bessere Weg.';
  else if (hoch) text = 'Du bist bereit für Stufe ' + (s.nr + 1) + ': ' + whmStufe(s.nr + 1).name + '.';
  else if (noetig == null) text = 'Du übst die volle Länge. Mehr braucht es nicht.';
  else {
    const rest = Math.max(1, noetig - gut);
    text = 'Noch ' + rest + (rest === 1 ? ' gute Einheit' : ' gute Einheiten') + ' bis Stufe ' + (s.nr + 1) + '.';
  }
  return { stufe: s, gut, noetig, hoch: hoch && !runter, runter, text };
}

// ---------- Was ist heute dran? ----------

const ZIELE = {
  whm:       { name: 'Wim Hof lernen',       text: 'Schritt für Schritt zur Originalform' },
  stress:    { name: 'Stress abbauen',       text: 'Kurze Einheiten, die sofort wirken' },
  energie:   { name: 'Mehr Energie',         text: 'Wach und klar in den Tag' },
  schlaf:    { name: 'Besser schlafen',      text: 'Abends runterfahren' },
  longevity: { name: 'Lange gesund bleiben', text: 'Blutdruck, Ruhe und Regelmäßigkeit' },
};

// Montag bis Sonntag
const WOCHENMUSTER = {
  whm:       ['whm', 'seufzen', 'whm', 'resonanz', 'whm', 'achtsamkeit', 'bodyscan'],
  stress:    ['seufzen', 'whm', 'achtsamkeit', 'seufzen', 'whm', 'resonanz', 'bodyscan'],
  energie:   ['whm', 'seufzen', 'whm', 'resonanz', 'whm', 'seufzen', 'metta'],
  schlaf:    ['resonanz', 'bodyscan', 'whm', 'bodyscan', 'resonanz', 'whm', 'bodyscan'],
  longevity: ['resonanz', 'whm', 'resonanz', 'metta', 'whm', 'resonanz', 'achtsamkeit'],
};

const WARUM = {
  whm: 'Deine nächste Stufe auf dem Weg zur Originalform.',
  seufzen: 'In einer Stanford-Studie hob es die Stimmung am stärksten.',
  resonanz: 'Langsames Atmen senkt den Blutdruck, zumindest kurzfristig.',
  box: 'Vier ruhige Seiten, um dich zu sammeln.',
  achtsamkeit: 'Die am besten untersuchte Meditation gegen Stress.',
  bodyscan: 'Elf Minuten am Tag brachten in einer Studie kleine, messbare Effekte.',
  metta: 'Trainiert Wärme und Milde, auch mit dir selbst.',
};

function whmErlaubt(state) {
  const s = state.sicherheit;
  return !!s && (s.punkte.length === 0 || s.freigegeben === true);
}

function empfehlungHeute(state, jetzt) {
  const d = jetzt || new Date();
  const muster = WOCHENMUSTER[state.profil.ziel] || WOCHENMUSTER.whm;
  let id = muster[(d.getDay() + 6) % 7];
  // Ganz am Anfang steht das, wofür die App da ist: die erste Wim-Hof-Einheit
  if (!state.logs.some((l) => l.methode === 'whm') && state.logs.length < 2) id = 'whm';
  let ersatz = false;
  if (id === 'whm' && !whmErlaubt(state)) { id = 'resonanz'; ersatz = true; }
  // Spätabends nichts, was wach macht
  const spaet = id === 'whm' && (d.getHours() >= 21 || d.getHours() < 4);
  if (spaet) id = 'resonanz';
  return { id, methode: methode(id), warum: WARUM[id], ersatz, spaet, minuten: empfohleneDauer(state, id) };
}

// ---------- Auswertung ----------

const tagKey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); };

function montagVon(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

function wocheVon(state, jetzt) {
  const mo = montagVon(jetzt || new Date());
  const tage = [];
  for (let i = 0; i < 7; i++) {
    const t = new Date(mo); t.setDate(mo.getDate() + i);
    const k = tagKey(t);
    tage.push({ datum: t, logs: state.logs.filter((l) => tagKey(l.datum) === k) });
  }
  return { tage, anzahl: tage.reduce((a, t) => a + t.logs.length, 0) };
}

function wochenMitZiel(state) {
  const je = {};
  for (const l of state.logs) { const k = tagKey(montagVon(l.datum)); je[k] = (je[k] || 0) + 1; }
  return Object.values(je).filter((n) => n >= state.profil.wochenziel).length;
}

const uebungstage = (state) => new Set(state.logs.map((l) => tagKey(l.datum))).size;
const minutenGesamt = (state) => Math.round(state.logs.reduce((a, l) => a + l.sek, 0) / 60);
const stressGesenkt = (state) => state.logs.filter((l) => l.vorher != null && l.nachher != null && l.nachher < l.vorher).length;

const MEILENSTEINE = [
  { id: 'erste',   name: 'Der erste Atemzug',    text: 'Eine Einheit abgeschlossen',                     soll: 1,   ist: (s) => s.logs.length },
  { id: 'woche',   name: 'Eine runde Woche',     text: 'Dein Wochenziel einmal erreicht',                soll: 1,   ist: wochenMitZiel },
  { id: 'tage7',   name: 'Sieben Übungstage',    text: 'Müssen nicht am Stück sein',                     soll: 7,   ist: uebungstage },
  { id: 'stress10',name: 'Zehnmal leichter',     text: 'Zehn Einheiten mit weniger Stress als vorher',   soll: 10,  ist: stressGesenkt },
  { id: 'stufe3',  name: 'Originalform erreicht',text: 'Wim-Hof-Stufe 3: 3 Runden mit 30 Atemzügen',      soll: 2,   ist: (s) => s.whm.stufe - 1 },
  { id: 'min100',  name: '100 Minuten',          text: 'So viel Zeit nur für dich',                      soll: 100, ist: minutenGesamt },
  { id: 'tage28',  name: '28 Übungstage',        text: 'So lange übten die Teilnehmenden der Stanford-Studie', soll: 28, ist: uebungstage },
  { id: 'wochen8', name: 'Acht volle Wochen',    text: 'Achtmal das Wochenziel erreicht',                soll: 8,   ist: wochenMitZiel },
  { id: 'stufe6',  name: 'Volle Länge',          text: 'Wim-Hof-Stufe 6: 4 Runden mit 40 Atemzügen',      soll: 5,   ist: (s) => s.whm.stufe - 1 },
  { id: 'min1000', name: '1000 Minuten',         text: 'Atem ist jetzt Teil deines Lebens',              soll: 1000,ist: minutenGesamt },
];

const meilensteine = (state) => MEILENSTEINE.map((m) => {
  const ist = Math.min(m.soll, m.ist(state));
  return { id: m.id, name: m.name, text: m.text, soll: m.soll, ist, fertig: ist >= m.soll };
});
