// Atem – der Player: spielt eine Liste von Schritten ab
//
// Der ganze Bildschirm ist Wasser, dessen Pegel mit dem Atem steigt und fällt. Das bleibt
// auch aus dem Augenwinkel lesbar. Davor zeigt die Figur, was im Körper passiert.

const sanft = (p) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, p))) / 2;
const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

const Player = (() => {
  let P = null;

  // plan: { titel, methode, schritte, fertig({ sek, halten, abgebrochen }) }
  function start(plan) {
    if (P) return;
    const medi = plan.schritte[0].art === 'medi';
    const el = document.createElement('div');
    el.className = 'player' + (medi ? ' medi' : '');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', plan.titel);
    el.innerHTML =
      '<div class="wasser"><svg viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0,20 C50,4 150,4 200,20 S350,36 400,20 S550,4 600,20 S750,36 800,20 V40 H0 Z"/></svg></div>' +
      '<header><button class="rund" id="pZu" aria-label="Beenden">' + icon('zu') + '</button><div class="ptitel"><b>' + esc(plan.titel) + '</b><span id="pInfo"></span></div>' +
      '<button class="rund" id="pTon" aria-label="Ton an oder aus"></button></header>' +
      '<div class="bild">' + (medi ? koerperSvg() : oberkoerperSvg()) + '</div>' +
      '<div class="ansage" aria-live="off"><div class="wort" id="pWort"></div><div class="hinweis" id="pHinweis"></div></div>' +
      '<footer id="pFuss"></footer>' +
      '<div class="frage" id="pFrage" hidden><div><h2>Einheit beenden?</h2><p id="pFrageText"></p><button class="knopf" id="pWeiter">Weiter üben</button><button class="knopf still" id="pEnde">Beenden</button></div></div>';
    document.body.appendChild(el);
    document.body.classList.add('spielt');
    P = {
      plan, el, medi, i: -1, seitMs: 0, pause: false, pauseBei: 0, geuebt: 0, halten: [], cue: -1, sekZuletzt: -1, raf: 0,
      figur: medi ? koerper(el.querySelector('.figur')) : oberkoerper(el.querySelector('.figur')),
      wasser: el.querySelector('.wasser'), gesamt: dauerVon(plan.schritte), pegel: 0.3,
    };
    el.querySelector('#pZu').onclick = fragen;
    el.querySelector('#pWeiter').onclick = () => { el.querySelector('#pFrage').hidden = true; weiterlaufen(); };
    el.querySelector('#pEnde').onclick = () => beenden(true);
    el.querySelector('#pTon').onclick = () => { Ton.stumm(!Ton.stumm()); tonKnopf(); };
    tonKnopf();
    Ton.wecken(); Ton.gong(); Wach.an();
    schritt(0, performance.now());
    P.raf = requestAnimationFrame(bild);
  }

  const $p = (id) => P.el.querySelector('#' + id);
  const tonKnopf = () => { $p('pTon').innerHTML = icon(Ton.stumm() ? 'stumm' : 'ton'); };
  const jetzt = () => P.plan.schritte[P.i];
  const lauf = (ms) => ((P.pause ? P.pauseBei : ms) - P.seitMs) / 1000;

  function schritt(i, seitMs) {
    P.i = i; P.seitMs = seitMs; P.sekZuletzt = -1; P.cue = -1;
    const s = jetzt();
    if (!s) return beenden(false);
    if (!P.medi) {
      $p('pWort').textContent = s.wort;
      $p('pHinweis').textContent = s.hinweis || '';
    }
    const info = [];
    if (s.runde) info.push('Runde ' + s.runde + ' von ' + s.runden);
    $p('pInfo').textContent = info.join(' ');
    P.el.classList.toggle('leer', s.art === 'offen');
    P.el.classList.toggle('voll', s.art === 'halt' && s.von > 0.8);
    if (!P.medi) {
      P.figur.zaehler(s.zuege || (s.runde && !s.erholung && s.art !== 'offen' && s.art !== 'ruhe' ? 1 : 0), s.zug ? (s.art === 'aus' ? s.zug : s.zug - 1) : 1);
      if (!s.runde) P.figur.zaehler(0, 0);
    }
    fuss(s);
    klang(s, 0);
    if (s.sag) Ton.sag(s.sag);
    if (s.art === 'offen') Ton.halt();
    else if (s.art === 'halt' || s.erholung && s.art === 'ein') Ton.zeichen();
  }

  function klang(s, ab) {
    const rest = s.sek - ab;
    if (s.art === 'ein') Ton.atem(1, rest); else if (s.art === 'aus') Ton.atem(-1, rest); else Ton.atem(0, 0);
  }

  function fuss(s) {
    const f = $p('pFuss');
    const offen = s.art === 'offen';
    if (f.dataset.art === String(offen)) return;
    f.dataset.art = String(offen);
    f.innerHTML = offen
      ? '<button class="knopf gross" id="pAtmen">Ich atme jetzt ein</button><p class="klein">Der Atemreiz entscheidet, nicht die Uhr.</p>'
      : '<button class="rund gross" id="pPause" aria-label="Pause">' + icon('pause') + '</button><p class="klein" id="pRest"></p>';
    if (offen) $p('pAtmen').onclick = () => { Ton.wecken(); halteEnde(lauf(performance.now())); };
    else $p('pPause').onclick = () => (P.pause ? weiterlaufen() : anhalten());
  }

  function halteEnde(sek) {
    if (!P || jetzt().art !== 'offen') return;
    P.halten.push(Math.round(sek)); P.geuebt += sek;
    schritt(P.i + 1, performance.now());
  }

  function anhalten() {
    if (!P || P.pause) return;
    P.pause = true; P.pauseBei = performance.now(); Ton.ruhe();
    const k = $p('pPause'); if (k) { k.innerHTML = icon('los'); k.setAttribute('aria-label', 'Weiter'); }
    P.el.classList.add('steht');
  }
  function weiterlaufen() {
    if (!P || !P.pause) return;
    const n = performance.now();
    P.seitMs += n - P.pauseBei; P.pause = false; Ton.wecken();
    P.el.classList.remove('steht');
    const k = $p('pPause'); if (k) { k.innerHTML = icon('pause'); k.setAttribute('aria-label', 'Pause'); }
    klang(jetzt(), lauf(n));
  }

  function fragen() {
    // Beim Luftanhalten nie warten lassen: erst einatmen, dann fragen
    if (jetzt().art === 'offen') halteEnde(lauf(performance.now()));
    anhalten();
    const s = Math.round(P.geuebt + lauf(0));
    $p('pFrageText').textContent = s >= 60 ? 'Deine bisherige Zeit (' + mmss(s) + ') wird trotzdem gespeichert.' : 'Unter einer Minute wird nichts gespeichert.';
    $p('pFrage').hidden = false;
  }

  function beenden(abgebrochen) {
    if (!P) return;
    const s = jetzt();
    const sek = Math.round(P.geuebt + (abgebrochen && s ? lauf(performance.now()) : 0));
    const { plan, halten, el } = P;
    cancelAnimationFrame(P.raf); Ton.ruhe(); Wach.aus();
    if (!abgebrochen) Ton.gong();
    P = null;
    document.body.classList.remove('spielt');
    el.remove();
    plan.fertig({ sek, halten, abgebrochen });
  }

  function bild(ms) {
    if (!P) return;
    P.raf = requestAnimationFrame(bild);
    let s = jetzt(), t = lauf(ms);
    if (!P.pause) {
      while (s && s.art !== 'offen' && t >= s.sek) {
        P.geuebt += s.sek;
        schritt(P.i + 1, P.seitMs + s.sek * 1000);
        if (!P) return;
        s = jetzt(); t = lauf(ms);
      }
      if (s.art === 'offen' && t >= s.max) { halteEnde(s.max); if (!P) return; s = jetzt(); t = lauf(ms); }
    }
    t = Math.max(0, t);
    const zeit = P.pause ? P.pauseBei / 1000 : ms / 1000;
    const sek = Math.floor(t);
    const neu = sek !== P.sekZuletzt; P.sekZuletzt = sek;

    if (P.medi) {
      let c = P.cue;
      while (s.cues[c + 1] && t >= s.cues[c + 1].t) c++;
      if (c !== P.cue) {
        P.cue = c; const q = s.cues[c];
        $p('pWort').textContent = q.text; $p('pWort').classList.remove('neu'); void $p('pWort').offsetWidth; $p('pWort').classList.add('neu');
        P.figur.ort(q.ort); if (!P.pause) Ton.sag(q.text);
      }
      if (neu) $p('pRest').textContent = 'Noch ' + mmss(Math.max(0, s.sek - t));
      P.figur.zeichne(zeit); P.figur.fortschritt(t / s.sek);
      pegel(0.3 + 0.03 * Math.sin(zeit * Math.PI * 2 / 9));
      return;
    }

    let b = s.sek ? mix(s.von, s.bis, sanft(t / s.sek)) : s.von;
    if (s.art === 'ruhe') b = LOCKER + 0.12 * (0.5 - Math.cos(t * Math.PI * 2 / 5) / 2);
    const richtung = s.art === 'ein' ? 1 : s.art === 'aus' ? -1 : 0;
    P.figur.zeichne(b, P.pause ? 0 : richtung, zeit, s.art === 'offen' || (s.art === 'halt' && s.erholung));
    pegel(b);

    if (s.art === 'offen') {
      if (neu) {
        $p('pWort').textContent = mmss(sek);
        const marke = { 30: 'Dreißig Sekunden', 60: 'Eine Minute', 90: 'Anderthalb Minuten', 120: 'Zwei Minuten', 150: 'Zweieinhalb Minuten' }[sek];
        if (marke && sek < s.max) Ton.sag(marke);
      }
      P.figur.fortschritt(t / s.max);
    } else if (s.art === 'halt' && s.erholung) {
      if (neu) $p('pWort').textContent = Math.max(1, Math.ceil(s.sek - t));
      P.figur.fortschritt(t / s.sek);
    } else if (s.zug) {
      if (neu) $p('pInfo').textContent = 'Runde ' + s.runde + ' von ' + s.runden + ', Atemzug ' + s.zug + ' von ' + s.zuege;
      P.figur.fortschritt(null);
    } else if (!s.runde) {
      P.figur.fortschritt((P.geuebt + t) / P.gesamt);
    } else P.figur.fortschritt(null);
    if (neu && $p('pRest')) $p('pRest').textContent = 'Noch etwa ' + mmss(Math.max(0, restZeit(t)));
  }

  function restZeit(t) {
    if (P.restFuer !== P.i) { P.restFuer = P.i; P.restBasis = dauerVon(P.plan.schritte.slice(P.i)); }
    return P.restBasis - t;
  }

  function pegel(b) { P.wasser.style.transform = 'translate3d(0,' + (100 - (12 + b * 74)).toFixed(2) + '%,0)'; }

  // iOS friert die Seite im Hintergrund ein. Dann lieber sauber pausieren, und ein
  // laufendes Luftanhalten abbrechen, statt eine falsche Zeit zu werten.
  document.addEventListener('visibilitychange', () => {
    if (!P || document.visibilityState !== 'hidden' || P.pause) return;
    if (jetzt().art === 'offen') schritt(P.i + 1, performance.now());
    anhalten();
  });

  return { start, aktiv: () => !!P };
})();
