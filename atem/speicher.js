// Atem – Datenhaltung. Alles bleibt auf dem Gerät (localStorage), nichts wird gesendet.

const SPEICHER = 'atem.v1';

function leererStand() {
  return {
    v: 1,
    seit: new Date().toISOString(),
    eingerichtet: false,
    profil: { ziel: 'whm', wochenziel: 4, zeit: 'morgens' },
    sicherheit: null,               // { datum, punkte: [], freigegeben }
    whm: { stufe: 1, seit: null, tempo: 'ruhig' },
    rhythmus: { resonanz: '5-5', box: '4' },
    logs: [],                       // { id, datum, methode, stufe, sek, halten: [Sek.], vorher, nachher, gefuehl, abgebrochen }
    gesehen: [],                    // Meilensteine, die schon gefeiert wurden
    ton: { stimme: true, atem: true, zeichen: true, vorrang: false, stimmeName: null },
    sicherungAm: null,
  };
}

const zahl = (x, min, max, sonst) => (typeof x === 'number' && isFinite(x) ? Math.min(max, Math.max(min, x)) : sonst);

// Bringt fremde oder ältere Stände in eine Form, der die App vertrauen kann.
function pruefeStand(roh) {
  const s = leererStand();
  if (!roh || typeof roh !== 'object') return s;
  if (typeof roh.seit === 'string' && !isNaN(new Date(roh.seit))) s.seit = roh.seit;
  s.eingerichtet = roh.eingerichtet === true;
  const p = roh.profil || {};
  if (ZIELE[p.ziel]) s.profil.ziel = p.ziel;
  s.profil.wochenziel = Math.round(zahl(p.wochenziel, 2, 7, 4));
  if (['morgens', 'abends', 'flexibel'].includes(p.zeit)) s.profil.zeit = p.zeit;
  if (roh.sicherheit && Array.isArray(roh.sicherheit.punkte)) {
    s.sicherheit = {
      datum: String(roh.sicherheit.datum || ''),
      punkte: roh.sicherheit.punkte.filter((x) => SICHERHEIT.some((q) => q.id === x)),
      freigegeben: roh.sicherheit.freigegeben === true,
    };
  }
  const w = roh.whm || {};
  s.whm.stufe = Math.round(zahl(w.stufe, 1, WHM_STUFEN.length, 1));
  if (typeof w.seit === 'string' && !isNaN(new Date(w.seit))) s.whm.seit = w.seit;
  if (WHM_TEMPI[w.tempo]) s.whm.tempo = w.tempo;
  const r = roh.rhythmus || {};
  if (RESONANZ_RHYTHMEN[r.resonanz]) s.rhythmus.resonanz = r.resonanz;
  if (BOX_RHYTHMEN[r.box]) s.rhythmus.box = r.box;
  if (Array.isArray(roh.logs)) {
    s.logs = roh.logs.filter((l) => l && methode(l.methode) && !isNaN(new Date(l.datum))).map((l, i) => ({
      id: Math.round(zahl(l.id, 0, 1e15, i)),
      datum: new Date(l.datum).toISOString(),
      methode: l.methode,
      stufe: l.methode === 'whm' ? Math.round(zahl(l.stufe, 1, WHM_STUFEN.length, 1)) : null,
      sek: Math.round(zahl(l.sek, 0, 4 * 3600, 0)),
      halten: Array.isArray(l.halten) ? l.halten.map((h) => Math.round(zahl(h, 0, 600, 0))).slice(0, 10) : [],
      vorher: l.vorher == null ? null : Math.round(zahl(l.vorher, 0, 10, 0)),
      nachher: l.nachher == null ? null : Math.round(zahl(l.nachher, 0, 10, 0)),
      gefuehl: ['gut', 'ok', 'schlecht'].includes(l.gefuehl) ? l.gefuehl : null,
      abgebrochen: l.abgebrochen === true,
    })).sort((a, b) => new Date(a.datum) - new Date(b.datum));
  }
  if (Array.isArray(roh.gesehen)) s.gesehen = roh.gesehen.filter((x) => MEILENSTEINE.some((m) => m.id === x));
  const t = roh.ton || {};
  for (const k of ['stimme', 'atem', 'zeichen', 'vorrang']) if (typeof t[k] === 'boolean') s.ton[k] = t[k];
  if (typeof t.stimmeName === 'string') s.ton.stimmeName = t.stimmeName;
  if (typeof roh.sicherungAm === 'string') s.sicherungAm = roh.sicherungAm;
  return s;
}

function ladeStand() {
  try {
    const roh = localStorage.getItem(SPEICHER);
    return pruefeStand(roh ? JSON.parse(roh) : null);
  } catch (e) {
    return leererStand();
  }
}

function sichereStand(state) {
  try { localStorage.setItem(SPEICHER, JSON.stringify(state)); return true; } catch (e) { return false; }
}
